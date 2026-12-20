import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'

import {
    loadPrakIndex,
    type PrakTask,
} from '../../data/praks'

import { useLanguage } from '../../i18n/language'
import { defineText, useText } from '../../i18n/text'
import './practice-page.css'


const text = defineText({
    ru: {
        title: 'Практический тур',
        lead: 'Решения задач прошлых практических туров в Jupyter. '
            + 'Полные условия и данные лежат на astroedu.ru, '
            + 'ссылки есть у каждой задачи.',
        loading: 'Загрузка…',
    },
    en: {
        title: 'Practical round',
        lead: 'Jupyter solutions to problems from past practical rounds. '
            + 'Full statements and data are on astroedu.ru, '
            + 'with a link on every problem page.',
        loading: 'Loading…',
    },
})


/*
 * Список решённых задач практических туров,
 * сгруппированный по турам (Q25S1 и т. д.).
 */
function PracticeListPage() {
    const t = useText(text)
    const language = useLanguage()
    // список запоминается вместе с языком, на котором загружен
    const [loaded, setLoaded] = useState<{
        language: string
        tasks: PrakTask[]
    } | null>(null)
    const [error, setError] = useState<string | null>(null)
    const tasks = loaded?.language === language
        ? loaded.tasks
        : null

    useEffect(() => {
        loadPrakIndex(language)
            .then((list) => setLoaded({ language, tasks: list }))
            .catch((reason: Error) => setError(reason.message))
    }, [language])

    const groups = useMemo(() => {
        const bySeries = new Map<string, PrakTask[]>()

        for (const task of tasks ?? []) {
            const list = bySeries.get(task.series) ?? []
            list.push(task)
            bySeries.set(task.series, list)
        }

        // свежие туры сверху
        return [...bySeries.entries()].reverse()
    }, [tasks])

    return (
        <>
            <header className="page-header">
                <h1>{t.title}</h1>

                <p className="page-lead">
                    {t.lead}
                </p>
            </header>

            {error ? (
                <p className="practice-error">{error}</p>
            ) : null}

            {tasks === null && !error ? (
                <p className="page-lead">{t.loading}</p>
            ) : null}

            <div className="practice-groups">
                {groups.map(([series, list]) => (
                    <section
                        className="practice-group"
                        key={series}
                    >
                        <h2>{series}</h2>

                        <div className="practice-task-list">
                            {list.map((task) => (
                                <Link
                                    className="practice-task-link"
                                    key={task.id}
                                    to={'/practice/' + task.id}
                                >
                                    <span className="practice-task-code">
                                        {task.task}
                                    </span>

                                    {task.title}
                                </Link>
                            ))}
                        </div>
                    </section>
                ))}
            </div>
        </>
    )
}


export default PracticeListPage
