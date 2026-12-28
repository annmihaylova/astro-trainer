import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'

import BackLink from '../../components/BackLink'
import {
    ArrowLeft,
    ArrowRight,
    Check,
    Download,
    ExternalLink,
    SquareTerminal,
} from 'lucide-react'

import LoadError from '../../components/LoadError'
import PrakAnswer from '../../components/PrakAnswer'
import Statement from '../../features/statement/Statement'
import {
    loadPrakIndex,
    prakFileUrl,
    type PrakTask,
} from '../../data/praks'
import { useAuth } from '../../auth/useAuth'
import {
    setPrakSolved,
    usePrakProgress,
} from '../../progress/prakProgress'

import { useLanguage } from '../../i18n/language'
import { usePageTransition } from '../../pageTransition'
import { defineText, useText } from '../../i18n/text'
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
        resumeNotebook: 'Продолжить в ноутбуке',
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
        resumeNotebook: 'Continue in the notebook',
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


type View = 'answer' | 'solution'


/*
 * Страница задачи: ноутбук и данные, официальное условие
 * и в конце ответ с решением. Они открываются по отдельности,
 * чтобы можно было свериться, не подглядывая в ход решения.
 */
function PracticeTask({ taskId }: { taskId: string }) {
    const t = useText(text)
    const language = useLanguage()
    const userId = useAuth().user?.id
    const { solved, started, isReady } = usePrakProgress()
    const openPage = usePageTransition()
    // список запоминается вместе с языком,
    // поэтому после переключения грузится заново
    const [loadedTasks, setLoadedTasks] = useState<{
        language: string
        tasks: PrakTask[]
    } | null>(null)
    const [view, setView] = useState<View | null>(null)
    const [showCode, setShowCode] = useState(true)
    const [error, setError] = useState<string | null>(null)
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

    const isSolved = solved.has(taskId)
    const previousTask = tasks?.[taskIndex - 1]
    const nextTask = tasks?.[taskIndex + 1]
    const views: [View, string][] = [
        ['answer', t.answer],
        ['solution', t.solution],
    ]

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
                                className="btn btn--primary"
                                onClick={(event) => openPage(
                                    event,
                                    `/practice/${task.id}/notebook`,
                                    'forward',
                                )}
                                to={`/practice/${task.id}/notebook`}
                            >
                                <SquareTerminal aria-hidden="true" size={18} />
                                {started.has(taskId)
                                    ? t.resumeNotebook
                                    : t.notebook}
                            </Link>

                            {task.dataUrl ? (
                                <a
                                    className="btn"
                                    href={task.dataUrl}
                                    title={t.data}
                                >
                                    <Download aria-hidden="true" size={16} />
                                    <span className="practice-data-label">
                                        {t.data}
                                    </span>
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
                        </div>

                    </div>

                    <div className="practice-main">
                        <Statement task={task} />

                        <div className="practice-toolbar">
                            {views.map(([value, label]) => (
                                <button
                                    aria-expanded={view === value}
                                    className="btn"
                                    key={value}
                                    onClick={() => setView(
                                        view === value ? null : value,
                                    )}
                                    type="button"
                                >
                                    {label}
                                </button>
                            ))}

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
                        </div>

                        {view ? (
                            <PrakAnswer
                                part={view}
                                showCode={showCode}
                                taskId={task.id}
                            />
                        ) : null}

                        {view === 'solution' ? (
                            <section className="practice-files">
                                <h2>{t.files}</h2>

                                <div className="practice-downloads">
                                    {task.files.map((file) => (
                                        <a
                                            className="btn"
                                            download
                                            href={prakFileUrl(
                                                task.id,
                                                file,
                                                language,
                                            )}
                                            key={file}
                                        >
                                            <Download
                                                aria-hidden="true"
                                                size={16}
                                            />
                                            {t.fileLabels[
                                                file.split('.').pop() ?? ''
                                            ] ?? file}
                                        </a>
                                    ))}
                                </div>
                            </section>
                        ) : null}

                        <div className="practice-end">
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

                            <nav
                                aria-label={t.otherTasks}
                                className="practice-neighbours"
                            >
                                {previousTask ? (
                                    <Link
                                        onClick={(event) => openPage(
                                            event,
                                            '/practice/' + previousTask.id,
                                            'back',
                                        )}
                                        to={'/practice/' + previousTask.id}
                                    >
                                        <ArrowLeft aria-hidden="true" size={16} />
                                        <span>
                                            <small>
                                                {previousTask.series}
                                                {' '}
                                                {previousTask.task}
                                            </small>
                                            <span className="practice-neighbour-title">
                                                {previousTask.title}
                                            </span>
                                        </span>
                                    </Link>
                                ) : null}

                                {nextTask ? (
                                    <Link
                                        className="practice-next"
                                        onClick={(event) => openPage(
                                            event,
                                            '/practice/' + nextTask.id,
                                            'forward',
                                        )}
                                        to={'/practice/' + nextTask.id}
                                    >
                                        <span>
                                            <small>
                                                {nextTask.series}
                                                {' '}
                                                {nextTask.task}
                                            </small>
                                            <span className="practice-neighbour-title">
                                                {nextTask.title}
                                            </span>
                                        </span>
                                        <ArrowRight aria-hidden="true" size={16} />
                                    </Link>
                                ) : null}
                            </nav>
                        </div>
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
