import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router'

import BackLink from '../../components/BackLink'
import LoadError from '../../components/LoadError'
import MathText from '../../components/MathText'
import SectionJump from '../../components/SectionJump'
import '../../components/TheoryTopicList.css'
import { loadTheoryNote } from '../../data/theoryContent'
import { theoryNotes, theoryTasks } from '../../data/theoryTasks'
import type { TheoryNote } from '../../data/theoryTasks'
import RichText from '../../features/theory/RichText'
import { findHeadings } from '../../features/theory/richBlocks'
import { useSectionScroll } from '../../hooks/useSectionScroll'
import { useLanguage } from '../../i18n/language'
import { defineText, useText } from '../../i18n/text'
import { usePageTransition } from '../../pageTransition'
import { sectionText } from '../../siteSections'
import './theory-pages.css'


const text = defineText({
    ru: {
        notFound: 'Такого конспекта нет.',
        loading: 'Загрузка…',
        error: 'Конспект не загрузился.',
        contents: 'Разделы конспекта',
        tasks: 'Задачи по теме',
        russianOnly: '',
    },
    en: {
        notFound: 'There is no such note.',
        loading: 'Loading…',
        error: 'The note did not load.',
        contents: 'Sections of the note',
        tasks: 'Problems on this topic',
        russianOnly: 'The notes are available only in Russian for now.',
    },
})


function NoteTasks({ note }: { note: TheoryNote }) {
    const t = useText(text)
    const language = useLanguage()
    const openPage = usePageTransition()
    const tasks = theoryTasks.filter(({ notes }) => notes.includes(note.id))

    if (tasks.length === 0) {
        return null
    }

    return (
        <section className="theory-note-tasks">
            <h2>{t.tasks}</h2>

            <ul>
                {tasks.map((task) => (
                    <li key={task.id}>
                        <Link
                            onClick={(event) => openPage(
                                event,
                                `/theory/${task.id}`,
                                'forward',
                            )}
                            to={`/theory/${task.id}`}
                        >
                            <span>{task.series} {task.task}</span>
                            {task.title[language]}
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    )
}


function NoteText({ note, source }: { note: TheoryNote, source: string }) {
    const t = useText(text)
    const sections = useMemo(() => findHeadings(source), [source])
    const { activeId, scrollTo } = useSectionScroll(
        sections.map(({ id }) => id),
    )

    return (
        <div className="theory-topics">
            <nav aria-label={t.contents} className="theory-contents" lang="ru">
                {sections.map(({ id, title }) => (
                    <a
                        aria-current={activeId === id ? 'location' : undefined}
                        href={`#${id}`}
                        key={id}
                        onClick={(event) => {
                            event.preventDefault()
                            scrollTo(id)
                        }}
                    >
                        <MathText text={title} />
                    </a>
                ))}
            </nav>

            <SectionJump
                activeId={activeId}
                label={t.contents}
                onJump={scrollTo}
                sections={sections}
            />

            <div>
                {t.russianOnly ? (
                    <p className="theory-shared">{t.russianOnly}</p>
                ) : null}

                <RichText source={source} />
                <NoteTasks note={note} />
            </div>
        </div>
    )
}


function NoteView({ note }: { note: TheoryNote }) {
    const t = useText(text)
    const [source, setSource] = useState<string | null>(null)
    const [hasError, setHasError] = useState(false)

    useEffect(() => {
        let isCurrent = true

        loadTheoryNote(note.id)
            .then((loaded) => {
                if (isCurrent) {
                    setSource(loaded)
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
    }, [note])

    if (source !== null) {
        return <NoteText note={note} source={source} />
    }

    return hasError
        ? <LoadError message={t.error} />
        : <p className="page-lead">{t.loading}</p>
}


/*
 * Конспект теора: вывод формул сложной темы и задачи, где она нужна.
 */
function TheoryNotePage() {
    const t = useText(text)
    const names = useText(sectionText)
    const language = useLanguage()
    const { noteId = '' } = useParams()
    const note = theoryNotes.find(({ id }) => id === noteId)

    return (
        <main className="page">
            <BackLink title={names.sections.theory} to="/theory" />

            {note ? (
                <>
                    <header className="page-header">
                        <h1>{note.title[language]}</h1>
                    </header>

                    <NoteView key={note.id} note={note} />
                </>
            ) : (
                <p className="page-lead">{t.notFound}</p>
            )}
        </main>
    )
}


export default TheoryNotePage
