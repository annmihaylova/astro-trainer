import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { ArrowLeft, Download, ExternalLink } from 'lucide-react'

import NotebookCells from '../../components/NotebookCells'
import NotebookHtml from '../../components/NotebookHtml'
import {
    loadPrakIndex,
    loadPrakSolution,
    prakFileUrl,
    type PrakSolution,
    type PrakTask,
} from '../../data/praks'

import { useLanguage } from '../../i18n/language'
import { currentText, defineText, useText } from '../../i18n/text'
import './practice-page.css'


const text = defineText({
    ru: {
        notFound: 'Такой задачи нет',
        allTasks: 'Все задачи',
        gist: 'Условие',
        statement: 'Полное условие',
        originalTitle: '',
        data: 'Данные (zip)',
        solution: 'Решение',
        dataNote: 'Данные положите в папку с тетрадкой',
        show: 'Показать решение',
        loading: 'Загрузка…',
    },
    en: {
        notFound: 'There is no such problem',
        allTasks: 'All problems',
        gist: 'Problem',
        statement: 'Full statement (in Russian)',
        originalTitle: 'Official title:',
        data: 'Data (zip)',
        solution: 'Solution',
        dataNote: 'Put the data in the same folder as the notebook',
        show: 'Show solution',
        loading: 'Loading…',
    },
})


// подпись файла для скачивания: .ipynb, .py или PDF
function getFileLabel(file: string): string {
    const extension = file.split('.').pop() ?? file

    return extension === 'pdf' ? 'PDF' : '.' + extension
}


/*
 * Страница задачи: суть условия своими словами,
 * ссылки на условие и данные на astroedu.ru,
 * файлы решения и само решение (по кнопке,
 * чтобы сначала можно было решить самой).
 */
function PracticeTaskPage() {
    const t = useText(text)
    const language = useLanguage()
    const { taskId = '' } = useParams()
    // задача и решение запоминаются вместе с языком,
    // поэтому после переключения грузятся заново
    const [loadedTask, setLoadedTask] = useState<{
        key: string
        task: PrakTask
    } | null>(null)
    const [loadedSolution, setLoadedSolution] = useState<{
        key: string
        solution: PrakSolution
    } | null>(null)
    const [isOpen, setIsOpen] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const loadKey = language + '/' + taskId
    const task = loadedTask?.key === loadKey
        ? loadedTask.task
        : null
    const solution = loadedSolution?.key === loadKey
        ? loadedSolution.solution
        : null

    useEffect(() => {
        loadPrakIndex(language)
            .then((tasks) => {
                const found = tasks.find((item) => item.id === taskId)

                if (!found) {
                    throw new Error(currentText(text).notFound)
                }

                setLoadedTask({ key: language + '/' + taskId, task: found })
            })
            .catch((reason: Error) => setError(reason.message))
    }, [language, taskId])

    useEffect(() => {
        if (isOpen && solution === null) {
            loadPrakSolution(taskId, language)
                .then((data) => setLoadedSolution({
                    key: language + '/' + taskId,
                    solution: data,
                }))
                .catch((reason: Error) => setError(reason.message))
        }
    }, [isOpen, language, solution, taskId])

    return (
        <main className="page practice-task-page">
            <Link
                className="practice-back"
                to="/practice"
            >
                <ArrowLeft size={16} />
                {t.allTasks}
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

                        {task.originalTitle ? (
                            <p className="practice-original-title">
                                {t.originalTitle}
                                {' '}
                                <span lang="ru">{task.originalTitle}</span>
                            </p>
                        ) : null}
                    </header>

                    <section className="practice-block">
                        <h2>{t.gist}</h2>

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
                                {t.statement}
                            </a>

                            {task.dataUrl ? (
                                <a
                                    href={task.dataUrl}
                                    rel="noreferrer"
                                    target="_blank"
                                >
                                    <ExternalLink size={14} />
                                    {t.data}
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
                        <h2>{t.solution}</h2>

                        <div className="practice-downloads">
                            {task.files.map((file) => (
                                <a
                                    className="btn"
                                    download
                                    href={prakFileUrl(task.id, file, language)}
                                    key={file}
                                >
                                    <Download size={16} />
                                    {getFileLabel(file)}
                                </a>
                            ))}
                        </div>

                        {task.dataUrl ? (
                            <p className="practice-note">
                                {t.dataNote}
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
                                {t.show}
                            </button>
                        )}

                        {isOpen && solution === null && !error ? (
                            <p className="page-lead">{t.loading}</p>
                        ) : null}

                        {solution ? (
                            <NotebookCells
                                cells={solution.cells}
                                folder={task.id}
                            />
                        ) : null}
                    </section>
                </>
            ) : null}
        </main>
    )
}


export default PracticeTaskPage
