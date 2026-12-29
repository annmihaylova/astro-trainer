import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'

import NotebookHtml from '../../components/NotebookHtml'
import type { PrakTask } from '../../data/praks'
import { defineText, useText } from '../../i18n/text'
import { usePageTransition } from '../../pageTransition'
import { getLastTraining } from '../../progress/lastTraining'
import { usePrakProgress } from '../../progress/prakProgress'


const text = defineText({
    ru: {
        start: 'Решать в ноутбуке',
        resume: 'Продолжить в ноутбуке',
        allSolved: 'Все задачи решены.',
    },
    en: {
        start: 'Solve in a notebook',
        resume: 'Continue in the notebook',
        allSolved: 'All problems are solved.',
    },
})


function getLastTaskId(): string | null {
    const last = getLastTraining()

    return last !== null && typeof last !== 'string' ? last.taskId : null
}


/*
 * Что решать дальше: последняя открытая задача, если она ещё
 * не решена, иначе начатая, иначе первая нерешённая. Пока список
 * и отметки не пришли, место уже занято.
 */
function NextPrak({ tasks }: { tasks: readonly PrakTask[] | null }) {
    const t = useText(text)
    const openPage = usePageTransition()
    const { solved, started, isReady } = usePrakProgress()
    const [lastTaskId] = useState(getLastTaskId)
    const unsolved = tasks?.filter(({ id }) => !solved.has(id))

    if (!unsolved || (!isReady && unsolved.length > 0)) {
        return <div aria-hidden="true" className="next-prak" />
    }

    const task = unsolved.find(({ id }) => id === lastTaskId)
        ?? unsolved.find(({ id }) => started.has(id))
        ?? unsolved[0]

    if (!task) {
        return <p className="next-prak">{t.allSolved}</p>
    }

    const taskPath = `/practice/${task.id}`
    const notebookPath = `${taskPath}/notebook`

    return (
        <section className="next-prak">
            <div className="next-prak-task">
                <h2>
                    <Link
                        onClick={(event) => (
                            openPage(event, taskPath, 'forward')
                        )}
                        to={taskPath}
                    >
                        <span>{task.series} {task.task}</span>
                        {' '}
                        {task.title}
                    </Link>
                </h2>

                <NotebookHtml
                    className="next-prak-gist"
                    html={task.gist}
                    key={task.id}
                />
            </div>

            <Link
                className="btn btn--primary"
                onClick={(event) => openPage(event, notebookPath, 'forward')}
                to={notebookPath}
            >
                {started.has(task.id) ? t.resume : t.start}
                <ArrowRight aria-hidden="true" size={18} />
            </Link>
        </section>
    )
}


export default NextPrak
