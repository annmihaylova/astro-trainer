import { useEffect, useEffectEvent, useState } from 'react'

import { loadPrakSolution } from '../data/praks'
import type { PrakCell, PrakSolution } from '../data/praks'
import { useLanguage } from '../i18n/language'
import { defineText, useText } from '../i18n/text'
import LoadError from './LoadError'
import NotebookCells from './NotebookCells'


const text = defineText({
    ru: { loading: 'Загрузка…' },
    en: { loading: 'Loading…' },
})


// Ответ — конец последней ячейки тетрадки,
// начиная с её последнего заголовка.
function getAnswerCells(solution: PrakSolution): PrakCell[] {
    return solution.cells.slice(-1).map((cell) => ({
        ...cell,
        html: cell.html.slice(Math.max(0, cell.html.lastIndexOf('<h2'))),
    }))
}


/*
 * Ответ или готовое решение задачи: одинаково на её странице
 * и рядом с ноутбуком.
 */
function PrakAnswer({
    taskId,
    part,
    showCode,
    onShow,
}: {
    taskId: string
    part: 'answer' | 'solution'
    showCode?: boolean
    // на странице стоит содержание или ошибка с кнопкой «Повторить»
    onShow?: () => void
}) {
    const t = useText(text)
    const language = useLanguage()
    const [attempt, setAttempt] = useState(0)
    const [error, setError] = useState('')
    // вместе с языком: после переключения грузится заново
    const [loaded, setLoaded] = useState<{
        language: string
        solution: PrakSolution
    } | null>(null)
    const solution = loaded?.language === language ? loaded.solution : null

    useEffect(() => {
        let isCurrent = true

        loadPrakSolution(taskId, language)
            .then((data) => {
                if (isCurrent) {
                    setLoaded({ language, solution: data })
                    setError('')
                }
            })
            .catch((reason: Error) => {
                if (isCurrent) {
                    setError(reason.message)
                }
            })

        return () => {
            isCurrent = false
        }
    }, [attempt, language, taskId])

    const isShown = solution !== null || error !== ''
    const handleShow = useEffectEvent(() => onShow?.())

    useEffect(() => {
        if (isShown) {
            handleShow()
        }
    }, [isShown, part])

    if (solution) {
        return (
            <NotebookCells
                cells={part === 'answer'
                    ? getAnswerCells(solution)
                    : solution.cells}
                folder={taskId}
                showCode={showCode}
            />
        )
    }

    return error ? (
        <LoadError
            message={error}
            onRetry={() => {
                setError('')
                setAttempt(attempt + 1)
            }}
        />
    ) : (
        <p className="page-lead">{t.loading}</p>
    )
}


export default PrakAnswer
