import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'

import BackLink from '../../components/BackLink'
import {
    ArrowLeft,
    ArrowRight,
    Check,
    CheckCheck,
    Download,
    ExternalLink,
    SquareTerminal,
} from 'lucide-react'

import HoldButton from '../../components/HoldButton'
import LoadError from '../../components/LoadError'
import PrakAnswer from '../../components/PrakAnswer'
import Statement from '../../features/statement/Statement'
import {
    loadPrakIndex,
    prakFileUrl,
    type PrakTask,
} from '../../data/praks'
import { useAuth } from '../../auth/useAuth'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import {
    setPrakSolved,
    usePrakProgress,
} from '../../progress/prakProgress'

import { useLanguage } from '../../i18n/language'
import { usePageTransition } from '../../pageTransition'
import type { PageDirection } from '../../pageTransition'
import { defineText, useText } from '../../i18n/text'
import { useRevealed } from './useRevealed'
import type { PrakPart } from './useRevealed'
import './practice-page.css'


const text = defineText({
    ru: {
        // подписи к файлам для скачивания по расширению
        fileLabels: {
            ipynb: 'Ноутбук .ipynb',
            py: 'Код .py',
            pdf: 'PDF',
        } as Record<string, string>,
        notFound: 'Такой задачи нет.',
        allTasks: 'Все задачи',
        notebook: 'Решать в ноутбуке',
        resumeNotebook: 'Продолжить',
        checkWork: 'Проверить',
        originalTitle: '',
        data: 'Скачать данные',
        answer: 'Ответ',
        solution: 'Решение',
        showCode: 'Код',
        files: 'Скачать решение',
        markSolved: 'Отметить решённой',
        solved: 'Решено',
        otherTasks: 'Соседние задачи',
    },
    en: {
        fileLabels: {
            ipynb: 'Notebook .ipynb',
            py: 'Code .py',
            pdf: 'PDF',
        },
        notFound: 'There is no such problem.',
        allTasks: 'All problems',
        notebook: 'Solve in a notebook',
        resumeNotebook: 'Continue',
        checkWork: 'Check',
        originalTitle: 'Official title:',
        data: 'Download the data',
        answer: 'Answer',
        solution: 'Solution',
        showCode: 'Code',
        files: 'Download the solution',
        markSolved: 'Mark as solved',
        solved: 'Solved',
        otherTasks: 'Neighbouring problems',
    },
})


// Данные задачи и страницы, на которые ссылается условие.
function TaskFiles({ task }: { task: PrakTask }) {
    const t = useText(text)

    return (
        <>
            {task.dataUrl ? (
                <a className="btn" href={task.dataUrl} title={t.data}>
                    <Download aria-hidden="true" size={16} />
                    <span className="practice-data-label">{t.data}</span>
                </a>
            ) : null}

            {task.extraLinks.map((link) => (
                <a
                    className="btn"
                    href={link.url}
                    key={link.url}
                    rel="noreferrer"
                    target="_blank"
                >
                    <ExternalLink aria-hidden="true" size={16} />
                    {link.title}
                </a>
            ))}
        </>
    )
}


function SolutionFiles({ task }: { task: PrakTask }) {
    const t = useText(text)
    const language = useLanguage()

    return (
        <section className="practice-files">
            <h2>{t.files}</h2>

            <div className="practice-downloads">
                {task.files.map((file) => (
                    <a
                        className="btn"
                        download
                        href={prakFileUrl(task.id, file, language)}
                        key={file}
                    >
                        <Download aria-hidden="true" size={16} />
                        {t.fileLabels[file.split('.').pop() ?? ''] ?? file}
                    </a>
                ))}
            </div>
        </section>
    )
}


function NeighbourLink({ task, direction }: {
    task: PrakTask
    direction: PageDirection
}) {
    const openPage = usePageTransition()
    const url = `/practice/${task.id}`
    const isNext = direction === 'forward'

    return (
        <Link
            className={isNext ? 'practice-next' : undefined}
            onClick={(event) => openPage(event, url, direction)}
            to={url}
        >
            {isNext ? null : <ArrowLeft aria-hidden="true" size={16} />}
            <span>
                <small>{task.series} {task.task}</small>
                <span className="practice-neighbour-title">{task.title}</span>
            </span>
            {isNext ? <ArrowRight aria-hidden="true" size={16} /> : null}
        </Link>
    )
}


function isScrolledTo(top: number | null): boolean {
    return top !== null && Math.abs(window.scrollY - top) < 2
}


/*
 * Страница задачи. На широком экране все кнопки стоят слева,
 * а условие и открытый ответ — справа. На узком отметка,
 * ответ и решение идут после условия.
 */
function PracticeTask({ taskId }: { taskId: string }) {
    const t = useText(text)
    const language = useLanguage()
    const userId = useAuth().user?.id
    const { solved, started, isReady } = usePrakProgress()
    const openPage = usePageTransition()
    const isWide = useMediaQuery('(min-width: 1100px)')
    // список запоминается вместе с языком,
    // поэтому после переключения грузится заново
    const [loadedTasks, setLoadedTasks] = useState<{
        language: string
        tasks: PrakTask[]
    } | null>(null)
    const [view, setView] = useState<PrakPart | null>(null)
    const { revealed, reveal } = useRevealed(taskId)
    const [showCode, setShowCode] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const openedRef = useRef<HTMLElement | null>(null)
    const isStatementReadyRef = useRef(false)
    /*
     * Где стояла страница, когда открыли ответ и когда его показали
     * раньше условия. Если читатель с тех пор листал, не двигаем её.
     */
    const openedAtRef = useRef<number | null>(null)
    const keptScrollRef = useRef<number | null>(null)
    const tasks = loadedTasks?.language === language
        ? loadedTasks.tasks
        : null
    const taskIndex = tasks?.findIndex(({ id }) => id === taskId) ?? -1
    const task = tasks?.[taskIndex]

    useEffect(() => {
        loadPrakIndex(language)
            .then((list) => {
                setLoadedTasks({ language, tasks: list })
                setError(null)
            })
            .catch((reason: Error) => setError(reason.message))
    }, [language])

    function toggle(part: PrakPart) {
        keptScrollRef.current = null
        openedAtRef.current = view === part ? null : window.scrollY

        if (view === part) {
            setView(null)
            return
        }

        reveal(part)
        setView(part)
    }

    function scrollToOpened() {
        const openedAt = openedAtRef.current

        openedAtRef.current = null

        if (!isScrolledTo(openedAt)) {
            return
        }

        const isReduced = window.matchMedia(
            '(prefers-reduced-motion: reduce)',
        ).matches

        openedRef.current?.scrollIntoView({
            behavior: isStatementReadyRef.current && !isReduced
                ? 'smooth'
                : 'instant',
            block: 'start',
        })

        if (!isStatementReadyRef.current) {
            keptScrollRef.current = window.scrollY
        }
    }

    function handleStatementReady() {
        isStatementReadyRef.current = true

        if (isScrolledTo(keptScrollRef.current)) {
            openedRef.current?.scrollIntoView({
                behavior: 'instant',
                block: 'start',
            })
        }

        keptScrollRef.current = null
    }

    const isSolved = solved.has(taskId)
    const isStarted = started.has(taskId)
    const notebookUrl = `/practice/${taskId}/notebook`
    const previousTask = tasks?.[taskIndex - 1]
    const nextTask = tasks?.[taskIndex + 1]

    const actions = (
        <div className="practice-actions">
            <button
                aria-pressed={isSolved}
                className="btn practice-solved-button"
                disabled={!isReady}
                onClick={() => {
                    if (userId !== undefined) {
                        setPrakSolved(userId, taskId, !isSolved)
                    }
                }}
                type="button"
            >
                <Check aria-hidden="true" size={16} />
                {isSolved ? t.solved : t.markSolved}
            </button>

            <div className="practice-reveal">
                {(['answer', 'solution'] as const).map((part) => (
                    <HoldButton
                        aria-expanded={view === part}
                        className="btn"
                        key={part}
                        label={t[part]}
                        needsHold={!revealed.includes(part)}
                        onPress={() => toggle(part)}
                    />
                ))}
            </div>
        </div>
    )

    return (
        <main className="page practice-task-page">
            <BackLink title={t.allTasks} to="/practice" />

            {error ? <LoadError message={error} /> : null}

            {tasks && !task ? (
                <p className="page-lead">{t.notFound}</p>
            ) : null}

            {task ? (
                <div className="practice-task">
                    <div className="practice-side">
                        <header className="page-header">
                            <p className="practice-task-code">
                                {task.series} {task.task}
                            </p>

                            <h1>{task.title}</h1>

                            {task.originalTitle ? (
                                <p className="practice-original-title">
                                    {t.originalTitle}
                                    {' '}
                                    <span lang="ru">{task.originalTitle}</span>
                                </p>
                            ) : null}
                        </header>

                        <div className="practice-links">
                            <Link
                                className="btn btn--primary practice-work"
                                onClick={(event) => openPage(
                                    event,
                                    notebookUrl,
                                    'forward',
                                )}
                                to={notebookUrl}
                            >
                                <SquareTerminal aria-hidden="true" size={18} />
                                {isStarted ? t.resumeNotebook : t.notebook}
                            </Link>

                            {isStarted ? (
                                <Link
                                    className="btn practice-work"
                                    onClick={(event) => openPage(
                                        event,
                                        `${notebookUrl}?check`,
                                        'forward',
                                    )}
                                    to={`${notebookUrl}?check`}
                                >
                                    <CheckCheck aria-hidden="true" size={18} />
                                    {t.checkWork}
                                </Link>
                            ) : null}

                            {isWide ? null : <TaskFiles task={task} />}
                        </div>

                        {isWide ? (
                            <>
                                {actions}
                                <div className="practice-side-files">
                                    <TaskFiles task={task} />
                                </div>
                            </>
                        ) : null}
                    </div>

                    <div className="practice-main">
                        <Statement
                            onReady={handleStatementReady}
                            task={task}
                        />

                        {isWide ? null : actions}

                        {view ? (
                            <section
                                aria-label={t[view]}
                                className="practice-opened"
                                ref={openedRef}
                            >
                                {view === 'solution' ? (
                                    <label className="practice-code-toggle">
                                        <input
                                            checked={showCode}
                                            onChange={(event) =>
                                                setShowCode(event.target.checked)
                                            }
                                            type="checkbox"
                                        />
                                        {t.showCode}
                                    </label>
                                ) : null}

                                <PrakAnswer
                                    onShow={scrollToOpened}
                                    part={view}
                                    showCode={showCode}
                                    taskId={task.id}
                                />
                            </section>
                        ) : null}

                        {view === 'solution' ? (
                            <SolutionFiles task={task} />
                        ) : null}

                        <nav
                            aria-label={t.otherTasks}
                            className="practice-neighbours"
                        >
                            {previousTask ? (
                                <NeighbourLink
                                    direction="back"
                                    task={previousTask}
                                />
                            ) : null}

                            {nextTask ? (
                                <NeighbourLink
                                    direction="forward"
                                    task={nextTask}
                                />
                            ) : null}
                        </nav>
                    </div>
                </div>
            ) : null}
        </main>
    )
}


// У каждой задачи своё состояние: в соседней решение снова закрыто.
function PracticeTaskPage() {
    const { taskId = '' } = useParams()

    useEffect(() => {
        window.scrollTo(0, 0)
    }, [taskId])

    return <PracticeTask key={taskId} taskId={taskId} />
}


export default PracticeTaskPage
