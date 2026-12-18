import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { ArrowLeft, Download, ExternalLink } from 'lucide-react'

import NotebookHtml from '../../components/NotebookHtml'
import {
    loadPrakIndex,
    loadPrakSolution,
    prakFileUrl,
    type PrakSolution,
    type PrakTask,
} from '../../data/praks'

import './practice-page.css'


// подписи к файлам для скачивания по расширению
const fileLabels: Record<string, string> = {
    ipynb: 'Тетрадка .ipynb',
    py: 'Код .py',
    pdf: 'PDF',
}


function SolutionView({
    taskId,
    solution,
}: {
    taskId: string
    solution: PrakSolution
}) {
    return (
        <div className="notebook">
            {solution.cells.map((cell, index) =>
                cell.kind === 'markdown' ? (
                    <NotebookHtml
                        className="nb-markdown"
                        html={cell.html}
                        key={index}
                    />
                ) : (
                    <div
                        className="nb-code-cell"
                        key={index}
                    >
                        <pre
                            className="nb-code"
                            dangerouslySetInnerHTML={{
                                __html: cell.html,
                            }}
                        />

                        {cell.outputs.map((output, outIndex) => {
                            if (output.kind === 'text') {
                                return (
                                    <pre
                                        className="nb-output"
                                        key={outIndex}
                                    >
                                        {output.text}
                                    </pre>
                                )
                            }

                            if (output.kind === 'html') {
                                return (
                                    <div
                                        className="nb-output nb-output-html"
                                        dangerouslySetInnerHTML={{
                                            __html: output.html,
                                        }}
                                        key={outIndex}
                                    />
                                )
                            }

                            return (
                                <img
                                    alt="График"
                                    className="nb-image"
                                    key={outIndex}
                                    loading="lazy"
                                    src={prakFileUrl(taskId, output.src)}
                                    style={
                                        output.width
                                            ? { width: output.width }
                                            : undefined
                                    }
                                />
                            )
                        })}
                    </div>
                ),
            )}
        </div>
    )
}


/*
 * Страница задачи: суть условия своими словами,
 * ссылки на условие и данные на astroedu.ru,
 * файлы решения и само решение (по кнопке,
 * чтобы сначала можно было решить самой).
 */
function PracticeTaskPage() {
    const { taskId = '' } = useParams()
    const [task, setTask] = useState<PrakTask | null>(null)
    const [solution, setSolution] = useState<PrakSolution | null>(null)
    const [isOpen, setIsOpen] = useState(false)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        loadPrakIndex()
            .then((tasks) => {
                const found = tasks.find((item) => item.id === taskId)

                if (!found) {
                    throw new Error('Такой задачи нет')
                }

                setTask(found)
            })
            .catch((reason: Error) => setError(reason.message))
    }, [taskId])

    useEffect(() => {
        if (isOpen && solution === null) {
            loadPrakSolution(taskId)
                .then(setSolution)
                .catch((reason: Error) => setError(reason.message))
        }
    }, [isOpen, solution, taskId])

    return (
        <main className="page practice-task-page">
            <Link
                className="practice-back"
                to="/practice"
            >
                <ArrowLeft size={16} />
                Все задачи
            </Link>

            {error ? (
                <p className="practice-error">{error}</p>
            ) : null}

            {task ? (
                <>
                    <header className="page-header">
                        <p className="practice-task-series">
                            {task.series} · {task.task}
                        </p>

                        <h1>{task.title}</h1>
                    </header>

                    <section className="practice-block">
                        <h2>Условие коротко</h2>

                        <NotebookHtml
                            className="nb-markdown"
                            html={task.gist}
                        />

                        <div className="practice-links">
                            <a
                                href={task.statementUrl}
                                rel="noreferrer"
                                target="_blank"
                            >
                                <ExternalLink size={14} />
                                Полное условие (astroedu.ru)
                            </a>

                            {task.dataUrl ? (
                                <a
                                    href={task.dataUrl}
                                    rel="noreferrer"
                                    target="_blank"
                                >
                                    <ExternalLink size={14} />
                                    Данные (astroedu.ru, zip)
                                </a>
                            ) : null}

                            {task.extraLinks.map((link) => (
                                <a
                                    href={link.url}
                                    key={link.url}
                                    rel="noreferrer"
                                    target="_blank"
                                >
                                    <ExternalLink size={14} />
                                    {link.title}
                                </a>
                            ))}
                        </div>
                    </section>

                    <section className="practice-block">
                        <h2>Решение</h2>

                        <div className="practice-downloads">
                            {task.files.map((file) => (
                                <a
                                    className="btn"
                                    download
                                    href={prakFileUrl(task.id, file)}
                                    key={file}
                                >
                                    <Download size={16} />
                                    {fileLabels[file.split('.').pop() ?? '']
                                        ?? file}
                                </a>
                            ))}
                        </div>

                        {task.dataUrl ? (
                            <p className="practice-note">
                                Чтобы запустить тетрадку, положи файлы
                                из архива с данными в ту же папку.
                            </p>
                        ) : (
                            <div className="practice-note" />
                        )}

                        {isOpen ? null : (
                            <button
                                className="btn btn--primary"
                                onClick={() => setIsOpen(true)}
                                type="button"
                            >
                                Показать решение
                            </button>
                        )}

                        {isOpen && solution === null && !error ? (
                            <p className="page-lead">Загрузка…</p>
                        ) : null}

                        {solution ? (
                            <SolutionView
                                solution={solution}
                                taskId={task.id}
                            />
                        ) : null}
                    </section>
                </>
            ) : null}
        </main>
    )
}


export default PracticeTaskPage
