import { useEffect, useLayoutEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { Check, Search } from 'lucide-react'

import LoadError from '../../components/LoadError'
import {
    getLoadedPrakIndex,
    loadPrakIndex,
    type PrakTask,
} from '../../data/praks'
import { usePrakProgress } from '../../progress/prakProgress'

import { useLanguage } from '../../i18n/language'
import { usePageTransition } from '../../pageTransition'
import { defineText, useText } from '../../i18n/text'
import NextPrak from '../sections/NextPrak'
import './practice-page.css'
import '../sections/section-page.css'
import '../sections/practice-list.css'


const text = defineText({
    ru: {
        title: 'Праки',
        search: 'Найти задачу',
        unsolved: 'Нерешённые',
        solved: 'Решено',
        started: 'Начато',
        count: (done: number, total: number) => `${done} из ${total}`,
        nothingFound: 'Ничего не нашлось.',
        allSolved: 'Нерешённых задач не осталось.',
    },
    en: {
        title: 'Practice',
        search: 'Find a problem',
        unsolved: 'Unsolved',
        solved: 'Solved',
        started: 'Started',
        count: (done: number, total: number) => `${done} of ${total}`,
        nothingFound: 'Nothing found.',
        allSolved: 'No unsolved problems left.',
    },
})


// Из задачи возвращаются к тому же списку и на то же место.
const lastView = { query: '', onlyUnsolved: false, scrollY: 0 }


function normalize(value: string): string {
    return value.toLowerCase().replaceAll('ё', 'е')
}


// Краткого описания в списке нет, но искать по нему удобно.
function searchText(task: PrakTask): string {
    const gist = new DOMParser()
        .parseFromString(task.gist, 'text/html')
        .body.textContent ?? ''

    return normalize(
        [task.series, task.task, task.title, task.originalTitle, gist]
            .join(' '),
    )
}


/*
 * Список решённых задач практических туров,
 * сгруппированный по турам (Q25S1 и т. д.).
 */
function PracticeListPage() {
    const t = useText(text)
    const openPage = usePageTransition()
    const language = useLanguage()
    const { solved, started } = usePrakProgress()
    // список запоминается вместе с языком, на котором загружен
    const [loaded, setLoaded] = useState<{
        language: string
        tasks: PrakTask[]
    } | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [query, setQuery] = useState(lastView.query)
    const [onlyUnsolved, setOnlyUnsolved] = useState(lastView.onlyUnsolved)
    const tasks = loaded?.language === language
        ? loaded.tasks
        : getLoadedPrakIndex(language) ?? null

    useEffect(() => {
        loadPrakIndex(language)
            .then((list) => {
                setLoaded({ language, tasks: list })
                setError(null)
            })
            .catch((reason: Error) => setError(reason.message))
    }, [language])

    useEffect(() => {
        lastView.query = query
        lastView.onlyUnsolved = onlyUnsolved
    }, [onlyUnsolved, query])

    const isReady = tasks !== null

    useLayoutEffect(() => {
        if (isReady && lastView.scrollY > 0) {
            window.scrollTo({ top: lastView.scrollY, behavior: 'instant' })
            lastView.scrollY = 0
        }
    }, [isReady])

    const searchTexts = useMemo(
        () => new Map(
            (tasks ?? []).map((task) => [task.id, searchText(task)]),
        ),
        [tasks],
    )

    const groups = useMemo(() => {
        const words = normalize(query).split(/\s+/).filter(Boolean)
        const bySeries = new Map<string, PrakTask[]>()

        for (const task of tasks ?? []) {
            const matches = words.every(
                (word) => searchTexts.get(task.id)?.includes(word),
            )

            if (matches && !(onlyUnsolved && solved.has(task.id))) {
                const list = bySeries.get(task.series) ?? []
                list.push(task)
                bySeries.set(task.series, list)
            }
        }

        // счёт всегда по всей серии, а не по найденному
        return [...bySeries.entries()].map(([series, list]) => {
            const all = (tasks ?? []).filter((task) => task.series === series)

            return {
                series,
                list,
                total: all.length,
                solvedCount: all.filter(({ id }) => solved.has(id)).length,
            }
        })
    }, [onlyUnsolved, query, searchTexts, solved, tasks])

    const unsolvedCount = (tasks ?? [])
        .filter((task) => !solved.has(task.id))
        .length

    return (
        <>
            <header className="section-header">
                <h1>{t.title}</h1>
            </header>

            {error ? <LoadError message={error} /> : null}

            {error ? null : <NextPrak tasks={tasks} />}

            {tasks ? (
                <div className="practice-filters">
                    <label className="search-field">
                        <Search aria-hidden="true" size={16} />

                        <input
                            aria-label={t.search}
                            onChange={(event) =>
                                setQuery(event.target.value)
                            }
                            placeholder={t.search}
                            type="search"
                            value={query}
                        />
                    </label>

                    <button
                        aria-pressed={onlyUnsolved}
                        className="chip"
                        onClick={() => setOnlyUnsolved(!onlyUnsolved)}
                        type="button"
                    >
                        {t.unsolved}
                        {' '}
                        <span>{unsolvedCount}</span>
                    </button>
                </div>
            ) : null}

            {tasks && groups.length === 0 ? (
                <p className="page-lead">
                    {query.trim() ? t.nothingFound : t.allSolved}
                </p>
            ) : null}

            <div className="practice-groups">
                {groups.map(({ series, list, solvedCount, total }) => (
                    <section
                        className="practice-group"
                        key={series}
                    >
                        <h2 className="practice-series">
                            {series}
                            <small>{t.count(solvedCount, total)}</small>
                        </h2>

                        <span aria-hidden="true" className="progress-rule">
                            <span
                                style={{
                                    width: `${solvedCount / total * 100}%`,
                                }}
                            />
                        </span>

                        <ul>
                            {list.map((task) => (
                                <li key={task.id}>
                                    <Link
                                        className="practice-row"
                                        onClick={(event) => {
                                            lastView.scrollY = window.scrollY
                                            openPage(event, '/practice/' + task.id)
                                        }}
                                        to={'/practice/' + task.id}
                                    >
                                        <span className="practice-row-code">
                                            {task.task}
                                        </span>

                                        <span className="practice-row-title">
                                            {task.title}
                                        </span>

                                        {solved.has(task.id) ? (
                                            <span
                                                className="practice-row-solved"
                                                title={t.solved}
                                            >
                                                <Check
                                                    aria-hidden="true"
                                                    size={18}
                                                />
                                                <span className="visually-hidden">
                                                    {t.solved}
                                                </span>
                                            </span>
                                        ) : started.has(task.id) ? (
                                            <span className="practice-row-started">
                                                {t.started}
                                            </span>
                                        ) : null}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </section>
                ))}
            </div>
        </>
    )
}


export default PracticeListPage
