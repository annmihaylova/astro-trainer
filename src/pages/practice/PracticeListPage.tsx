import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'

import {
    loadPrakIndex,
    type PrakTask,
} from '../../data/praks'

import './practice-page.css'


/*
 * Список решённых задач практических туров,
 * сгруппированный по турам (Q25S1 и т. д.).
 */
function PracticeListPage() {
    const [tasks, setTasks] = useState<PrakTask[] | null>(null)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        loadPrakIndex()
            .then(setTasks)
            .catch((reason: Error) => setError(reason.message))
    }, [])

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
        <main className="page">
            <header className="page-header">
                <h1>Практический тур</h1>

                <p className="page-lead">
                    Решения задач прошлых практических туров в Jupyter.
                    Полные условия и данные лежат на astroedu.ru,
                    ссылки есть у каждой задачи.
                </p>
            </header>

            {error ? (
                <p className="practice-error">{error}</p>
            ) : null}

            {tasks === null && !error ? (
                <p className="page-lead">Загрузка…</p>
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
        </main>
    )
}


export default PracticeListPage
