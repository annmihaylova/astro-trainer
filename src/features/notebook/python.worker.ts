import setup from './setup.py?raw'
import type {
    CellOutput,
    FromPython,
    LiveAnswer,
    LiveQuestion,
    ToPython,
} from './messages'


/*
 * Python в браузере: Pyodide приходит с jsDelivr при первом запуске
 * ячейки. Библиотеки догружаются по мере того, как их импортируют.
 */
const PYODIDE_URL = 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/'

type Pyodide = {
    globals: { get: (name: string) => (...values: unknown[]) => unknown }
    runPython: (code: string) => unknown
    loadPackage: (
        names: string[],
        options: { messageCallback: (text: string) => void },
    ) => Promise<unknown>
    loadPackagesFromImports: (
        code: string,
        options: { messageCallback: (text: string) => void },
    ) => Promise<unknown>
    pyimport: (name: string) => {
        install: (name: string) => Promise<void>
    }
    registerJsModule: (name: string, module: object) => void
    setStdout: (options: { batched: (text: string) => void }) => void
    setStderr: (options: { batched: (text: string) => void }) => void
}

const page = self as unknown as {
    postMessage: (message: FromPython) => void
    onmessage: ((event: MessageEvent<ToPython>) => void) | null
}

let python: Pyodide | null = null
let runningId = ''
let hasExcel = false

// Список загруженных библиотек в выводе ячейки не нужен.
const QUIET = { messageCallback: () => undefined }


function emit(output: CellOutput) {
    page.postMessage({ type: 'output', id: runningId, output })
}

function listFiles(): string[] {
    const files = python?.globals.get('list_files')() as string

    return files ? files.split('\n') : []
}


async function download(url: string): Promise<ArrayBuffer> {
    const response = await fetch(url)

    if (!response.ok || !response.body) {
        throw new Error(`${url}: ${response.status}`)
    }

    const total = Number(response.headers.get('content-length')) || 0
    const reader = response.body.getReader()
    const parts: Uint8Array<ArrayBuffer>[] = []
    let loaded = 0

    for (;;) {
        const { done, value } = await reader.read()

        if (done) {
            break
        }

        parts.push(value)
        loaded += value.length
        page.postMessage({ type: 'progress', loaded, total })
    }

    return new Blob(parts).arrayBuffer()
}


async function start(archives: string[], files: string[]) {
    page.postMessage({ type: 'stage', stage: 'python' })
    const { loadPyodide } = await import(
        /* @vite-ignore */ `${PYODIDE_URL}pyodide.mjs`
    ) as {
        loadPyodide: (options: { indexURL: string }) => Promise<Pyodide>
    }

    python = await loadPyodide({ indexURL: PYODIDE_URL })
    python.setStdout({ batched: (text) => emit({ kind: 'text', text }) })
    python.setStderr({ batched: (text) => emit({ kind: 'text', text }) })
    python.registerJsModule('notebook_page', {
        emit: (kind: string, value: string, width: number) => {
            if (kind === 'image') {
                emit({
                    kind,
                    src: `data:image/png;base64,${value}`,
                    width,
                })
            } else if (kind === 'html') {
                emit({ kind, html: value })
            } else {
                emit({ kind: kind === 'error' ? kind : 'text', text: value })
            }
        },
    })
    python.runPython(setup)

    for (const url of archives) {
        page.postMessage({ type: 'stage', stage: 'data' })
        python.globals.get('unpack')(
            await download(url),
            files.join('\n'),
        )
    }

    page.postMessage({ type: 'ready', files: listFiles() })
}


// Команды Jupyter вроде %config питон не поймёт, их пропускаем.
function withoutMagics(code: string): string {
    return code.replace(/^(\s*)[%!].*$/gm, '$1pass')
}

async function run(id: string, source: string) {
    if (!python) {
        return
    }

    runningId = id
    const code = withoutMagics(source)
    let isError = true

    try {
        page.postMessage({ type: 'stage', stage: 'packages' })
        await python.loadPackagesFromImports(code, QUIET)

        // astropy просит pandas, но сам его не импортирует
        if (/\bto_pandas\b/.test(code)) {
            await python.loadPackage(['pandas'], QUIET)
        }

        // pandas читает xlsx через библиотеку, которой нет в Pyodide
        if (!hasExcel && /\b(read_excel|to_excel)\b/.test(code)) {
            await python.loadPackage(['micropip'], QUIET)
            await python.pyimport('micropip').install('openpyxl')
            hasExcel = true
        }

        isError = await python.globals.get('run_cell')(code) as boolean
    } catch (error) {
        emit({ kind: 'error', text: String(error) })
    }

    page.postMessage({ type: 'files', files: listFiles() })
    page.postMessage({ type: 'done', id, isError })
}


function suggest({ kind, path }: LiveQuestion): LiveAnswer | null {
    try {
        const answer = python?.globals.get('suggest')(kind, path) as string

        return JSON.parse(answer) as LiveAnswer
    } catch {
        // имени ещё нет или до него не дойти без вычислений
        return null
    }
}


// Сообщения выполняются по очереди, как ячейки в Jupyter.
let queue = Promise.resolve()

page.onmessage = ({ data: message }) => {
    queue = queue.then(async () => {
        if (message.type === 'start') {
            try {
                await start(message.archives, message.files)
            } catch (error) {
                page.postMessage({
                    type: 'failed',
                    message: String(error),
                })
            }
        } else if (message.type === 'run') {
            await run(message.id, message.code)
        } else if (message.type === 'suggest') {
            page.postMessage({
                type: 'suggested',
                id: message.id,
                answer: suggest(message.question),
            })
        } else if (python) {
            python.globals.get('add_file')(message.name, message.data)
            page.postMessage({ type: 'files', files: listFiles() })
        }
    })
}
