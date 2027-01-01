import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, ExternalLink } from 'lucide-react'
import { Link, useParams } from 'react-router'

import { useAuth } from '../../auth/useAuth'
import BackLink from '../../components/BackLink'
import HoldButton from '../../components/HoldButton'
import LoadError from '../../components/LoadError'
import MathText from '../../components/MathText'
import { loadTheorySolution } from '../../data/theoryContent'
import type { TheorySolution } from '../../data/theoryContent'
import {
    theoryNotes,
    theorySeries,
    theoryTasks,
} from '../../data/theoryTasks'
import type { TheoryTask } from '../../data/theoryTasks'
import AnswerCheck from '../../features/theory/AnswerCheck'
import RichText from '../../features/theory/RichText'
import Statement from '../../features/statement/Statement'
import { useLanguage } from '../../i18n/language'
import { defineText, useText } from '../../i18n/text'
import { usePageTransition } from '../../pageTransition'
import type { PageDirection } from '../../pageTransition'
import {
    setPrakSolved,
    usePrakProgress,
} from '../../progress/prakProgress'
import { sectionText } from '../../siteSections'
import { useRevealed } from '../practice/useRevealed'
import type { PrakPart } from '../practice/useRevealed'
import '../practice/practice-page.css'
import './theory-pages.css'


const text = defineText({
    ru: {
        notFound: 'Такой задачи нет.',
        answer: 'Ответ',
        solution: 'Решение',
        markSolved: 'Отметить решённой',
        solved: 'Решено',
        openPdf: 'Условие в PDF',
        shared: 'Общее начало условия стоит в задаче',
        notes: 'Конспекты',
        otherTasks: 'Соседние задачи',
        russianOnly: '',
        error: 'Решение не загрузилось.',
    },
    en: {
        notFound: 'There is no such problem.',
        answer: 'Answer',
        solution: 'Solution',
        markSolved: 'Mark as solved',
        solved: 'Solved',
        openPdf: 'Statement PDF',
        shared: 'The shared introduction is in problem',
        notes: 'Notes',
        otherTasks: 'Neighbouring problems',
        russianOnly: 'Solutions are available only in Russian for now.',
        error: 'The solution did not load.',
    },
})


function Answers({ solution }: { solution: TheorySolution }) {
    return (
        <dl className="theory-answers" lang="ru">
            {solution.answers.map(({ label, shown }) => (
                <div key={label}>
                    <dt><MathText text={label} /></dt>
                    <dd><MathText text={shown} /></dd>
                </div>
            ))}
        </dl>
    )
}


function NeighbourLink({ task, direction }: {
    task: TheoryTask
    direction: PageDirection
}) {
    const openPage = usePageTransition()
    const title = useText(task.title)
    const url = `/theory/${task.id}`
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
                <span className="practice-neighbour-title">{title}</span>
            </span>
            {isNext ? <ArrowRight aria-hidden="true" size={16} /> : null}
        </Link>
    )
}


function TaskNotes({ task }: { task: TheoryTask }) {
    const t = useText(text)
    const language = useLanguage()
    const openPage = usePageTransition()

    if (task.notes.length === 0) {
        return null
    }

    return (
        <nav aria-label={t.notes} className="theory-task-notes">
            <span>{t.notes}</span>

            {theoryNotes
                .filter(({ id }) => task.notes.includes(id))
                .map(({ id, title }) => {
                    const url = `/theory/notes/${id}`

                    return (
                        <Link
                            key={id}
                            onClick={(event) => openPage(
                                event,
                                url,
                                'forward',
                            )}
                            to={url}
                        >
                            {title[language]}
                        </Link>
                    )
                })}
        </nav>
    )
}


/*
 * Задача теора: слева название и кнопки, справа условие,
 * проверка по ответам и открытое решение.
 */
function TheoryTaskView({ task }: { task: TheoryTask }) {
    const t = useText(text)
    const title = useText(task.title)
    const language = useLanguage()
    const userId = useAuth().user?.id
    const { solved, isReady } = usePrakProgress()
    const openPage = usePageTransition()
    const { revealed, reveal } = useRevealed(task.id)
    const [view, setView] = useState<PrakPart | null>(null)
    const [solution, setSolution] = useState<TheorySolution | null>(null)
    const [hasError, setHasError] = useState(false)
    const openedRef = useRef<HTMLElement | null>(null)
    const isSolved = solved.has(task.id)
    const index = theoryTasks.indexOf(task)
    const previousTask = theoryTasks[index - 1]
    const nextTask = theoryTasks[index + 1]
    const intros = theorySeries
        .find(({ code }) => code === task.series)?.intros
    const sharedUrl = `/theory/${task.series}_${task.sharedWith}`

    useEffect(() => {
        let isCurrent = true

        loadTheorySolution(task)
            .then((loaded) => {
                if (isCurrent) {
                    setSolution(loaded)
                }
            })
            .catch(() => {
                if (isCurrent) {
                    setHasError(true)
                }
            })

        return () => {
            isCurrent = false
        }
    }, [task])

    useEffect(() => {
        if (view) {
            openedRef.current?.scrollIntoView({
                behavior: window.matchMedia(
                    '(prefers-reduced-motion: reduce)',
                ).matches ? 'instant' : 'smooth',
                block: 'start',
            })
        }
    }, [view])

    function toggle(part: PrakPart) {
        reveal(part)
        setView(view === part ? null : part)
    }

    function markSolved(value: boolean) {
        if (userId !== undefined && value !== isSolved) {
            setPrakSolved(userId, task.id, value)
        }
    }

    return (
        <div className="practice-task">
            <div className="practice-side">
                <header className="page-header">
                    <p className="practice-task-code theory-task-code">
                        {task.series} {task.task}
                    </p>

                    <h1>{title}</h1>

                    {language === 'en' ? (
                        <p className="practice-original-title" lang="ru">
                            {task.title.ru}
                        </p>
                    ) : null}
                </header>

                <div className="practice-actions theory-actions">
                    <button
                        aria-pressed={isSolved}
                        className="btn practice-solved-button"
                        disabled={!isReady}
                        onClick={() => markSolved(!isSolved)}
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

                <TaskNotes task={task} />

                <a
                    className="theory-pdf-link"
                    href={task.statementUrl}
                    rel="noreferrer"
                    target="_blank"
                >
                    <ExternalLink aria-hidden="true" size={16} />
                    {t.openPdf}
                </a>
            </div>

            <div className="practice-main">
                {task.sharedWith ? (
                    <p className="theory-shared">
                        {t.shared}
                        {' '}
                        <Link
                            onClick={(event) => openPage(
                                event,
                                sharedUrl,
                                'back',
                            )}
                            to={sharedUrl}
                        >
                            {task.sharedWith}
                        </Link>
                    </p>
                ) : null}

                <Statement
                    intros={intros}
                    task={{
                        statementUrl: task.statementUrl,
                        task: task.task,
                        title,
                    }}
                />

                {hasError ? <LoadError message={t.error} /> : null}

                {solution ? (
                    <AnswerCheck
                        answers={solution.answers}
                        onSolved={() => markSolved(true)}
                    />
                ) : null}

                {view && solution ? (
                    <section
                        aria-label={t[view]}
                        className="practice-opened theory-opened"
                        ref={openedRef}
                    >
                        {t.russianOnly ? (
                            <p className="theory-shared">{t.russianOnly}</p>
                        ) : null}

                        <Answers solution={solution} />

                        {view === 'solution' ? (
                            <RichText source={solution.solution} />
                        ) : null}
                    </section>
                ) : null}

                <nav
                    aria-label={t.otherTasks}
                    className="practice-neighbours"
                >
                    {previousTask ? (
                        <NeighbourLink direction="back" task={previousTask} />
                    ) : null}

                    {nextTask ? (
                        <NeighbourLink direction="forward" task={nextTask} />
                    ) : null}
                </nav>
            </div>
        </div>
    )
}


// У каждой задачи своё состояние: в соседней решение снова закрыто.
function TheoryTaskPage() {
    const t = useText(text)
    const names = useText(sectionText)
    const { taskId = '' } = useParams()
    const task = theoryTasks.find(({ id }) => id === taskId)

    useEffect(() => {
        window.scrollTo(0, 0)
    }, [taskId])

    return (
        <main className="page practice-task-page">
            <BackLink title={names.sections.theory} to="/theory" />

            {task ? (
                <TheoryTaskView key={task.id} task={task} />
            ) : (
                <p className="page-lead">{t.notFound}</p>
            )}
        </main>
    )
}


export default TheoryTaskPage
