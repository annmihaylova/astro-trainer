import { useEffect, useState } from 'react'

import { useAuth } from '../../auth/useAuth'
import { loadPrakCheck } from '../../data/prakChecks'
import type { PrakCheck } from '../../data/prakChecks'
import { setPrakSolved, usePrakProgress } from '../../progress/prakProgress'
import type { CheckRequest, WorkCheck } from './messages'
import type { NotebookCell } from './notebookFile'


function readAnswers(key: string): Record<string, string> {
    try {
        return JSON.parse(localStorage.getItem(key) ?? '{}')
    } catch {
        return {}
    }
}

function saveAnswers(key: string, answers: Record<string, string>) {
    try {
        localStorage.setItem(key, JSON.stringify(answers))
    } catch {
        // Ответы останутся до закрытия страницы.
    }
}


/*
 * Проверка одной задачи. Ответы берутся из кода, а answers — только
 * то, что вписали сами. Запустить её можно и от кода, и из панели.
 */
export function usePrakCheck(
    taskId: string,
    cells: readonly NotebookCell[] | null,
    onCheck: (request: CheckRequest) => Promise<WorkCheck | null>,
) {
    const userId = useAuth().user?.id
    const { solved } = usePrakProgress()
    const storageKey = `astro-trainer:prak-answers:v1:${userId}:${taskId}`
    const [spec, setSpec] = useState<PrakCheck | null>(null)
    const [error, setError] = useState('')
    const [attempt, setAttempt] = useState(0)
    const [answers, setAnswers] = useState(() => readAnswers(storageKey))
    const [isChecking, setIsChecking] = useState(false)
    const [isBroken, setIsBroken] = useState(false)
    // вместе с ответами, которые проверяли: изменённое поле без отметки
    const [checked, setChecked] = useState<{
        number: number
        result: WorkCheck
        answers: Record<string, string>
    } | null>(null)

    useEffect(() => {
        let isCurrent = true

        loadPrakCheck(taskId).then(
            (loaded) => {
                if (isCurrent) {
                    setSpec(loaded)
                    setError('')
                }
            },
            (reason: Error) => {
                if (isCurrent) {
                    setError(reason.message)
                }
            },
        )

        return () => {
            isCurrent = false
        }
    }, [taskId, attempt])

    function changeAnswer(id: string, value: string) {
        const next = { ...answers, [id]: value }

        setAnswers(next)
        saveAnswers(storageKey, next)
    }

    async function check() {
        if (!spec || !cells || isChecking) {
            return
        }

        setIsChecking(true)
        setIsBroken(false)

        const result = await onCheck({
            spec: spec.source,
            answers,
            cells: cells.map(({ id, source }) => ({ id, source })),
        })

        setIsChecking(false)

        if (!result) {
            setIsBroken(true)
            return
        }

        setChecked((last) => ({
            number: (last?.number ?? 0) + 1,
            result,
            answers,
        }))

        if (
            result.score === 100
            && userId !== undefined
            && !solved.has(taskId)
        ) {
            setPrakSolved(userId, taskId, true)
        }
    }

    return {
        spec,
        error,
        retry: () => setAttempt(attempt + 1),
        answers,
        changeAnswer,
        check,
        isChecking,
        isBroken,
        checked,
    }
}
