import { useEffect, useRef, useState } from 'react'

import type {
    CellOutput,
    FromPython,
    LiveAnswer,
    LiveQuestion,
    ToPython,
} from './messages'


export type PythonState =
    // off — Python ещё не загружен: это случится при первом запуске
    | { name: 'off' | 'python' | 'packages' | 'ready' }
    | { name: 'data', loaded: number, total: number }
    | { name: 'failed', message: string }

export type CellRun = {
    // ячейку могли запустить ещё раз, пока шёл прошлый запуск
    ticket: string
    // номер запуска, как In [3] в Jupyter
    count: number | null
    state: 'waiting' | 'done' | 'error'
    outputs: CellOutput[]
}

// Бесконечный print не должен занять всю память страницы.
const MAX_TEXT = 60_000
const MAX_OUTPUTS = 200

// Дольше подсказку не ждём: покажем то, что известно и без Python.
const SUGGEST_TIMEOUT = 150


function addOutput(
    outputs: readonly CellOutput[],
    output: CellOutput,
): CellOutput[] {
    const last = outputs.at(-1)

    if (output.kind === 'text' && last?.kind === 'text') {
        return last.text.length > MAX_TEXT
            ? [...outputs]
            : [
                ...outputs.slice(0, -1),
                { kind: 'text', text: `${last.text}\n${output.text}` },
            ]
    }

    return outputs.length < MAX_OUTPUTS
        ? [...outputs, output]
        : [...outputs]
}


/*
 * Python для одной тетрадки. Архив общий на серию, из него
 * берутся только taskFiles — файлы самой задачи. Остановить расчёт можно только вместе
 * с Python, поэтому после остановки переменных уже нет.
 */
export function usePython(
    archives: readonly string[],
    taskFiles: readonly string[],
) {
    const workerRef = useRef<Worker | null>(null)
    const countRef = useRef(0)
    const ticketRef = useRef(0)
    const questionRef = useRef<{
        id: number
        resolve: (answer: LiveAnswer | null) => void
    } | null>(null)
    // Файлы ученика: новый Python получает их снова.
    const ownFilesRef = useRef(new Map<string, ArrayBuffer>())
    const [state, setState] = useState<PythonState>({ name: 'off' })
    const [files, setFiles] = useState<readonly string[]>(taskFiles)
    const [runs, setRuns] = useState<Record<string, CellRun>>({})

    function change(
        ticket: string,
        patch: (run: CellRun) => CellRun,
    ) {
        setRuns((current) => Object.fromEntries(
            Object.entries(current).map(([id, run]) => (
                [id, run.ticket === ticket ? patch(run) : run]
            )),
        ))
    }

    function stop() {
        workerRef.current?.terminate()
        workerRef.current = null
        countRef.current = 0
        setState({ name: 'off' })
        setFiles([...new Set([...taskFiles, ...ownFilesRef.current.keys()])])
        setRuns((current) => Object.fromEntries(
            Object.entries(current)
                // Недосчитанная ячейка снова выглядит незапущенной.
                .filter(([, run]) => run.state !== 'waiting')
                .map(([id, run]) => [id, { ...run, count: null }]),
        ))
    }

    function getWorker(): Worker {
        if (workerRef.current) {
            return workerRef.current
        }

        const worker = new Worker(
            new URL('./python.worker.ts', import.meta.url),
            { type: 'module' },
        )

        worker.onmessage = ({ data }: MessageEvent<FromPython>) => {
            switch (data.type) {
                case 'stage':
                    setState(data.stage === 'data'
                        ? { name: 'data', loaded: 0, total: 0 }
                        : { name: data.stage })
                    break
                case 'progress':
                    setState({
                        name: 'data',
                        loaded: data.loaded,
                        total: data.total,
                    })
                    break
                case 'ready':
                    setFiles(data.files)
                    setState({ name: 'ready' })
                    break
                case 'failed':
                    worker.terminate()
                    workerRef.current = null
                    setRuns((current) => Object.fromEntries(
                        Object.entries(current).filter(
                            ([, run]) => run.state !== 'waiting',
                        ),
                    ))
                    setState({ name: 'failed', message: data.message })
                    break
                case 'files':
                    setFiles(data.files)
                    break
                case 'output':
                    change(data.id, (run) => ({
                        ...run,
                        outputs: addOutput(run.outputs, data.output),
                    }))
                    break
                case 'done':
                    countRef.current += 1
                    change(data.id, (run) => ({
                        ...run,
                        count: countRef.current,
                        state: data.isError ? 'error' : 'done',
                    }))
                    setState({ name: 'ready' })
                    break
                case 'suggested':
                    if (questionRef.current?.id === data.id) {
                        questionRef.current.resolve(data.answer)
                    }
                    break
            }
        }
        worker.onerror = (event) => {
            console.error(event.message)
        }

        const message: ToPython = {
            type: 'start',
            archives: [...archives],
            files: [...taskFiles],
        }

        worker.postMessage(message)

        for (const [name, data] of ownFilesRef.current) {
            worker.postMessage({
                type: 'addFile',
                name,
                data,
            } satisfies ToPython)
        }

        workerRef.current = worker
        setState({ name: 'python' })

        return worker
    }

    function run(id: string, code: string) {
        ticketRef.current += 1
        const ticket = `run-${ticketRef.current}`
        const message: ToPython = { type: 'run', id: ticket, code }

        setRuns((current) => ({
            ...current,
            [id]: { ticket, count: null, state: 'waiting', outputs: [] },
        }))
        getWorker().postMessage(message)
    }

    async function addFile(file: File) {
        const data = await file.arrayBuffer()
        const message: ToPython = { type: 'addFile', name: file.name, data }
        const worker = getWorker()

        ownFilesRef.current.set(file.name, data)
        worker.postMessage(message)
    }

    const isBusy = Object.values(runs).some((run) => run.state === 'waiting')

    // Спросить у Python о том, что уже посчитано. null — он занят.
    function ask(question: LiveQuestion): Promise<LiveAnswer | null> {
        const worker = workerRef.current

        questionRef.current?.resolve(null)

        if (!worker || isBusy || state.name !== 'ready') {
            return Promise.resolve(null)
        }

        return new Promise((resolve) => {
            const id = (questionRef.current?.id ?? 0) + 1

            questionRef.current = { id, resolve }
            worker.postMessage({
                type: 'suggest',
                id,
                question,
            } satisfies ToPython)
            window.setTimeout(() => resolve(null), SUGGEST_TIMEOUT)
        })
    }

    useEffect(() => () => {
        workerRef.current?.terminate()
        workerRef.current = null
    }, [])

    return {
        state,
        files,
        runs,
        isBusy,
        run,
        stop,
        ask,
        addFile,
    }
}
