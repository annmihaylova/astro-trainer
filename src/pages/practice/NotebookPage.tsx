import { useEffect, useRef, useState } from 'react'
import {
    CheckCheck,
    ChevronsRight,
    Download,
    Play,
    Plus,
    RotateCcw,
    Square,
    Trash2,
    Undo2,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useParams, useSearchParams } from 'react-router'

import Dialog from '../../components/Dialog'
import FullScreen from '../../components/FullScreen'
import LoadError from '../../components/LoadError'
import Glide from '../../components/Glide'
import HoldButton from '../../components/HoldButton'
import PrakAnswer from '../../components/PrakAnswer'
import { dataArchiveUrls, loadPrakIndex } from '../../data/praks'
import type { PrakTask } from '../../data/praks'
import CodeEditor from '../../features/notebook/CodeEditor'
import type { SuggestAt } from '../../features/notebook/CodeEditor'
import {
    createCodeCell,
    toJupyter,
} from '../../features/notebook/notebookFile'
import type { NotebookCell } from '../../features/notebook/notebookFile'
import CheckPanel from '../../features/notebook/CheckPanel'
import type { CellOutput } from '../../features/notebook/messages'
import { getSuggestions } from '../../features/notebook/suggestions'
import { useNotebookCode } from '../../features/notebook/useNotebookCode'
import { usePrakCheck } from '../../features/notebook/usePrakCheck'
import { usePython } from '../../features/notebook/usePython'
import type { CellRun, PythonState } from '../../features/notebook/usePython'
import Statement from '../../features/statement/Statement'
import { useLanguage } from '../../i18n/language'
import { defineText, useText } from '../../i18n/text'
import { rememberTraining } from '../../progress/lastTraining'
import { useRevealed } from './useRevealed'
import type { PrakPart } from './useRevealed'
import './practice-page.css'
import './notebook-page.css'


// сам Python и библиотеки, без данных задачи
const PYTHON_MEGABYTES = 40

const text = defineText({
    ru: {
        title: 'Ноутбук',
        notFound: 'Такой задачи нет.',
        loading: 'Загрузка…',
        view: 'Что показать',
        task: 'Задача',
        code: 'Код',
        read: 'Что читать',
        statement: 'Условие',
        answer: 'Ответ',
        solution: 'Решение',
        check: 'Проверка',
        hold: 'Держите',
        checkWork: 'Проверить',
        runAll: 'Запустить всё',
        stop: 'Остановить',
        restart: 'Забыть все переменные',
        files: 'Файлы:',
        addFile: 'Добавить файл',
        download: 'Скачать .ipynb',
        run: 'Запустить ячейку',
        remove: 'Удалить ячейку',
        undoRemove: 'Вернуть ячейку',
        addCell: 'Ячейка',
        cellCode: 'Код ячейки',
        plot: 'График',
        waiting: 'Считаю…',
        python: (megabytes: number) => `Загрузка Python, ${megabytes} МБ`,
        data: (loaded: number, total: number) => (
            `Загрузка данных, ${loaded} из ${total} МБ`
        ),
        smallData: 'Загрузка данных',
        failed: 'Python не загрузился. Запустите ещё раз',
        conflict: 'Код изменён на другом устройстве',
        here: 'Оставить этот',
        there: 'Взять с другого',
        hereTime: 'На этом устройстве',
        thereTime: 'На другом',
    },
    en: {
        title: 'Notebook',
        notFound: 'There is no such problem.',
        loading: 'Loading…',
        view: 'What to show',
        task: 'Problem',
        code: 'Code',
        read: 'What to read',
        statement: 'Statement',
        answer: 'Answer',
        solution: 'Solution',
        check: 'Check',
        hold: 'Hold',
        checkWork: 'Check',
        runAll: 'Run all',
        stop: 'Stop',
        restart: 'Forget all variables',
        files: 'Files:',
        addFile: 'Add a file',
        download: 'Download .ipynb',
        run: 'Run cell',
        remove: 'Delete cell',
        undoRemove: 'Restore the cell',
        addCell: 'Cell',
        cellCode: 'Cell code',
        plot: 'Plot',
        waiting: 'Running…',
        python: (megabytes: number) => `Loading Python, ${megabytes} MB`,
        data: (loaded: number, total: number) => (
            `Loading the data, ${loaded} of ${total} MB`
        ),
        smallData: 'Loading the data',
        failed: 'Python did not load. Run it again',
        conflict: 'The code was changed on another device',
        here: 'Keep this one',
        there: 'Take the other one',
        hereTime: 'On this device',
        thereTime: 'On the other one',
    },
})


function Output({ output }: { output: CellOutput }) {
    const t = useText(text)

    if (output.kind === 'image') {
        return (
            <div className="nb-figure">
                <img
                    alt={t.plot}
                    src={output.src}
                    style={{ width: output.width }}
                />
            </div>
        )
    }

    if (output.kind === 'html') {
        return (
            <div
                className="nb-output nb-output-html"
                // таблица pandas или astropy из кода самого ученика
                dangerouslySetInnerHTML={{ __html: output.html }}
            />
        )
    }

    return (
        <pre
            className={output.kind === 'error'
                ? 'nb-output nb-output--error'
                : 'nb-output'}
        >
            {output.text}
        </pre>
    )
}


function CodeCell({
    cell,
    run,
    onChange,
    onRun,
    onRemove,
    suggest,
}: {
    cell: NotebookCell
    run: CellRun | undefined
    onChange: (source: string) => void
    onRun: (goNext: boolean) => void
    onRemove?: () => void
    suggest: SuggestAt
}) {
    const t = useText(text)

    return (
        <div
            className="nb-code-cell notebook-cell"
            data-cell={cell.id}
        >
            <div className="notebook-cell-code">
                <button
                    aria-label={t.run}
                    className="notebook-run"
                    disabled={run?.state === 'waiting'}
                    onClick={() => onRun(false)}
                    title={`${t.run} (Shift + Enter)`}
                    type="button"
                >
                    <Play aria-hidden="true" size={16} />
                    <span>{run?.count ?? ''}</span>
                </button>

                <CodeEditor
                    label={t.cellCode}
                    onChange={onChange}
                    onRun={onRun}
                    suggest={suggest}
                    value={cell.source}
                />

                {onRemove ? (
                    <button
                        aria-label={t.remove}
                        className="notebook-remove"
                        onClick={onRemove}
                        title={t.remove}
                        type="button"
                    >
                        <Trash2 aria-hidden="true" size={16} />
                    </button>
                ) : null}
            </div>

            <div aria-live="polite">
                {run?.outputs.map((output, index) => (
                    <Output key={index} output={output} />
                ))}

                {run?.state === 'waiting' ? (
                    <p className="nb-output">{t.waiting}</p>
                ) : null}
            </div>
        </div>
    )
}


function ToolButton({
    label,
    icon: Icon,
    isDisabled = false,
    onClick,
}: {
    label: string
    icon: LucideIcon
    isDisabled?: boolean
    onClick: () => void
}) {
    return (
        <button
            aria-label={label}
            disabled={isDisabled}
            onClick={onClick}
            title={label}
            type="button"
        >
            <Icon aria-hidden="true" size={18} />
        </button>
    )
}


function getPythonStatus(
    state: PythonState,
    t: (typeof text)['ru'],
): string {
    switch (state.name) {
        case 'python':
            return t.python(PYTHON_MEGABYTES)
        case 'data':
            return state.total > 2 ** 20
                ? t.data(
                    Math.round(state.loaded / 2 ** 20),
                    Math.round(state.total / 2 ** 20),
                )
                : t.smallData
        case 'failed':
            return t.failed
        default:
            return ''
    }
}


/*
 * Код ученика. Пишется сам на сервер; о связи и о Python говорим,
 * только когда есть что сказать.
 */
function NotebookWork({ task, python, notebook, isChecking, onCheck }: {
    task: PrakTask
    isChecking: boolean
    onCheck: () => void
    python: ReturnType<typeof usePython>
    notebook: ReturnType<typeof useNotebookCode>
}) {
    const t = useText(text)
    const language = useLanguage()
    const workRef = useRef<HTMLDivElement | null>(null)
    const fileRef = useRef<HTMLInputElement | null>(null)
    const [removed, setRemoved] = useState<{
        cell: NotebookCell
        index: number
    } | null>(null)
    const { cells, conflict } = notebook

    function focusCell(id: string) {
        // ячейка появится после перерисовки
        requestAnimationFrame(() => {
            workRef.current
                ?.querySelector<HTMLElement>(`[data-cell="${id}"] textarea`)
                ?.focus()
        })
    }

    if (!cells) {
        return (
            <div className="notebook-work">
                <p className="page-lead">{t.loading}</p>
            </div>
        )
    }

    function insertCell(cell: NotebookCell, index: number) {
        notebook.change((cells ?? []).toSpliced(index, 0, cell))
        focusCell(cell.id)
    }

    function removeCell(cell: NotebookCell) {
        const index = (cells ?? []).indexOf(cell)

        notebook.change((cells ?? []).toSpliced(index, 1))
        setRemoved(cell.source.trim() ? { cell, index } : null)
    }

    function runCell(cell: NotebookCell, goNext: boolean) {
        python.run(cell.id, cell.source)

        if (!goNext || !cells) {
            return
        }

        const next = cells[cells.indexOf(cell) + 1]

        if (next) {
            focusCell(next.id)
        } else {
            insertCell(createCodeCell(), cells.length)
        }
    }

    function suggest(
        cell: NotebookCell,
        ...[before, after, isAsked]: Parameters<SuggestAt>
    ) {
        const sources = (cells ?? []).map(({ source }) => source)
        const index = (cells ?? []).findIndex(({ id }) => id === cell.id)

        return getSuggestions({
            before,
            after,
            above: sources.slice(0, index).join('\n'),
            code: sources
                .with(index, before.replace(/\w*$/, '') + after)
                .join('\n'),
            files: python.files,
            isAsked,
            ask: python.ask,
        })
    }

    function download() {
        const url = URL.createObjectURL(
            new Blob([toJupyter(cells ?? [])], { type: 'application/json' }),
        )
        const link = document.createElement('a')

        link.href = url
        link.download = `${task.id}.ipynb`
        link.click()
        setTimeout(() => URL.revokeObjectURL(url), 1000)
    }

    const formatTime = (time: string) => new Date(time).toLocaleString(
        language,
        { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' },
    )
    const isBad = Boolean(notebook.problem) || python.state.name === 'failed'
    const checkButton = (
        <button
            className="btn btn--primary"
            disabled={isChecking}
            onClick={onCheck}
            type="button"
        >
            <CheckCheck aria-hidden="true" size={18} />
            <span>{t.checkWork}</span>
        </button>
    )

    return (
        <div className="notebook-work" ref={workRef}>
            <div className="notebook-tools">
                <button
                    className="btn"
                    onClick={() => (
                        python.isBusy
                            ? python.stop()
                            : cells.forEach(({ id, source }) => (
                                python.run(id, source)
                            ))
                    )}
                    type="button"
                >
                    {python.isBusy
                        ? <Square aria-hidden="true" size={16} />
                        : <ChevronsRight aria-hidden="true" size={18} />}
                    <span>{python.isBusy ? t.stop : t.runAll}</span>
                </button>

                {checkButton}

                <p
                    className="notebook-status"
                    data-bad={isBad || undefined}
                    role="status"
                >
                    {notebook.problem || getPythonStatus(python.state, t)}
                </p>

                <span className="notebook-tools-end">
                    <ToolButton
                        icon={RotateCcw}
                        isDisabled={python.state.name === 'off'}
                        label={t.restart}
                        onClick={python.stop}
                    />
                    <ToolButton
                        icon={Download}
                        label={t.download}
                        onClick={download}
                    />
                </span>
            </div>

            <div className="notebook-files">
                {python.files.length > 0 ? (
                    <p>
                        {t.files}
                        {' '}
                        <span>{python.files.join(', ')}</span>
                    </p>
                ) : null}

                <button
                    onClick={() => fileRef.current?.click()}
                    type="button"
                >
                    <Plus aria-hidden="true" size={16} />
                    {t.addFile}
                </button>

                <input
                    hidden
                    multiple
                    onChange={(event) => {
                        for (const file of event.target.files ?? []) {
                            void python.addFile(file)
                        }

                        event.target.value = ''
                    }}
                    ref={fileRef}
                    type="file"
                />
            </div>

            <div className="notebook">
                {cells.map((cell) => (
                    <CodeCell
                        cell={cell}
                        key={cell.id}
                        onChange={(source) => notebook.change(
                            cells.map((item) => (
                                item === cell ? { ...item, source } : item
                            )),
                        )}
                        onRemove={cells.length > 1
                            ? () => removeCell(cell)
                            : undefined}
                        onRun={(goNext) => runCell(cell, goNext)}
                        run={python.runs[cell.id]}
                        suggest={(before, after, isAsked) => suggest(
                            cell,
                            before,
                            after,
                            isAsked,
                        )}
                    />
                ))}
            </div>

            <div className="notebook-add">
                <button
                    className="btn"
                    onClick={() => insertCell(createCodeCell(), cells.length)}
                    type="button"
                >
                    <Plus aria-hidden="true" size={18} />
                    {t.addCell}
                </button>

                {checkButton}

                {removed ? (
                    <button
                        className="btn"
                        onClick={() => {
                            insertCell(removed.cell, removed.index)
                            setRemoved(null)
                        }}
                        type="button"
                    >
                        <Undo2 aria-hidden="true" size={18} />
                        {t.undoRemove}
                    </button>
                ) : null}
            </div>

            {conflict ? (
                <Dialog
                    footer={(
                        <>
                            <button
                                className="btn"
                                onClick={() => notebook.resolve('here')}
                                type="button"
                            >
                                {t.here}
                            </button>

                            <button
                                className="btn"
                                onClick={() => notebook.resolve('server')}
                                type="button"
                            >
                                {t.there}
                            </button>
                        </>
                    )}
                    onClose={() => notebook.resolve('later')}
                    size="small"
                    title={t.conflict}
                >
                    <dl className="notebook-versions">
                        {([
                            [t.hereTime, conflict.changedAt],
                            [t.thereTime, conflict.saved_at],
                        ] as const).map(([label, time]) => (
                            time ? (
                                <div key={label}>
                                    <dt>{label}</dt>
                                    <dd>{formatTime(time)}</dd>
                                </div>
                            ) : null
                        ))}
                    </dl>
                </Dialog>
            ) : null}
        </div>
    )
}


type Reading = 'statement' | 'check' | PrakPart


/*
 * Слева задача: условие, проверка, ответ и решение. Справа свой код.
 * На узком экране они открываются по очереди. С ?check сразу
 * открыта проверка.
 */
function Notebook({ task }: { task: PrakTask }) {
    const t = useText(text)
    const [searchParams] = useSearchParams()
    const startsWithCheck = searchParams.has('check')
    const taskRef = useRef<HTMLDivElement | null>(null)
    const python = usePython(dataArchiveUrls(task), task.dataFiles)
    const notebook = useNotebookCode(task.id)
    const [view, setView] = useState<'task' | 'code'>(
        startsWithCheck ? 'task' : 'code',
    )
    const [reading, setReading] = useState<Reading>(
        startsWithCheck ? 'check' : 'statement',
    )
    const { revealed, reveal } = useRevealed(task.id)
    const check = usePrakCheck(task.id, notebook.cells, python.check)

    function read(next: Reading) {
        setReading(next)
        taskRef.current?.scrollTo(0, 0)
    }

    function checkWork() {
        setView('task')
        read('check')
        void check.check()
    }

    function showCell(id: string) {
        setView('code')
        // на узком экране код появится после перерисовки
        requestAnimationFrame(() => {
            document
                .querySelector(`[data-cell="${id}"]`)
                ?.scrollIntoView({ block: 'start' })
        })
    }

    return (
        <FullScreen
            tools={(
                <Glide
                    aria-label={t.view}
                    className="segmented notebook-view"
                    role="group"
                >
                    {(['task', 'code'] as const).map((value) => (
                        <button
                            aria-pressed={view === value}
                            key={value}
                            onClick={() => setView(value)}
                            type="button"
                        >
                            {t[value]}
                        </button>
                    ))}
                </Glide>
            )}
            className="notebook-screen"
            closeTo={`/practice/${task.id}`}
            note={task.title}
            section="practice"
            title={`${task.series} ${task.task}`}
        >
            <div className="notebook-page" data-view={view}>
                <div className="notebook-task" ref={taskRef}>
                    <Glide
                        aria-label={t.read}
                        className="segmented"
                        role="group"
                    >
                        {(['statement', 'check'] as const).map((value) => (
                            <button
                                aria-pressed={reading === value}
                                key={value}
                                onClick={() => read(value)}
                                type="button"
                            >
                                {t[value]}
                            </button>
                        ))}

                        {(['answer', 'solution'] as const).map((part) => (
                            <HoldButton
                                aria-pressed={reading === part}
                                hint={t.hold}
                                key={part}
                                label={t[part]}
                                needsHold={!revealed.includes(part)}
                                onPress={() => {
                                    reveal(part)
                                    read(part)
                                }}
                            />
                        ))}
                    </Glide>

                    <div hidden={reading !== 'statement'}>
                        <Statement task={task} />
                    </div>

                    {reading === 'answer' || reading === 'solution' ? (
                        <PrakAnswer part={reading} taskId={task.id} />
                    ) : null}

                    <div hidden={reading !== 'check'}>
                        <CheckPanel
                            canCheck={notebook.cells !== null}
                            check={check}
                            failed={(notebook.cells ?? [])
                                .filter(({ id }) => (
                                    python.runs[id]?.state === 'error'
                                ))
                                .map(({ id }) => id)}
                            onShowCell={showCell}
                            runs={python.runs}
                            status={getPythonStatus(python.state, t)}
                        />
                    </div>
                </div>

                <NotebookWork
                    isChecking={check.isChecking || !check.spec}
                    notebook={notebook}
                    onCheck={checkWork}
                    python={python}
                    task={task}
                />
            </div>
        </FullScreen>
    )
}


function NotebookPage() {
    const t = useText(text)
    const language = useLanguage()
    const { taskId = '' } = useParams()
    const [tasks, setTasks] = useState<PrakTask[] | null>(null)
    const [error, setError] = useState<string | null>(null)
    const task = tasks?.find(({ id }) => id === taskId)

    useEffect(() => {
        loadPrakIndex(language)
            .then(setTasks)
            .catch((reason: Error) => setError(reason.message))
    }, [language])

    const openTaskId = task?.id

    useEffect(() => {
        if (openTaskId) {
            rememberTraining({ taskId: openTaskId })
        }
    }, [openTaskId])

    if (task) {
        return <Notebook key={task.id} task={task} />
    }

    return (
        <FullScreen section="practice" title={t.title}>
            <div className="notebook-message">
                {error
                    ? <LoadError message={error} />
                    : tasks ? t.notFound : t.loading}
            </div>
        </FullScreen>
    )
}


export default NotebookPage
