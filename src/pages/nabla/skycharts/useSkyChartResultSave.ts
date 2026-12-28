import { useCallback, useEffect, useMemo, useState } from 'react'
import type {
    SkyChartResultWrite,
} from '../../../api/skyChartResults'
import { useAuth } from '../../../auth/useAuth'
import type {
    SkyChartSessionState,
} from '../../../features/skycharts/exercise'
import type {
    SkyChartExerciseEvaluationResult,
} from '../../../features/skycharts/exerciseEvaluation'
import { useProgressSaveQueue } from '../../../hooks/useProgressSaveQueue'
import { addPendingResult, sendPendingResults } from './pendingResults'

// Пропущенное задание не обрывает серии созвездий.
function hasDrawnLines(session: SkyChartSessionState): boolean {
    return Object.values(session.answersByTaskId).some((answer) => (
        answer.kind === 'asterisms' && answer.lines.length > 0
    ))
}

// Результат проверенной сессии, который ещё не сохранён в аккаунте.
function unsavedResult(
    session: SkyChartSessionState | null,
    evaluation: SkyChartExerciseEvaluationResult | null,
    userId: number | undefined,
): SkyChartResultWrite | null {
    const chart = session?.exercise.charts[0]

    if (
        !session?.checkedAt
        || !chart
        || !evaluation
        || session.resultSaved
        || (
            session.checkedByUserId !== undefined
            && session.checkedByUserId !== userId
        )
    ) {
        return null
    }

    return {
        exercise_id: session.exercise.id,
        session_checked_at: session.checkedAt,
        seed: session.exercise.seed,
        parameters: chart.parameters,
        earned_score: evaluation.earnedScore,
        max_score: evaluation.maxScore,
        tasks: evaluation.tasks.map((task) => ({
            kind: task.kind,
            earned: task.earnedScore,
            max: task.maxScore,
            ...(task.kind === 'asterisms' && hasDrawnLines(session)
                ? {
                    constellations: Object.fromEntries(
                        task.items.map((item) => [
                            item.key,
                            item.status === 'correct',
                        ]),
                    ),
                }
                : {}),
        })),
    }
}

// Сохраняет результат в аккаунт сразу после проверки. Неудачная
// отправка повторяется, когда страницу откроют снова, или по кнопке.
export function useSkyChartResultSave(
    session: SkyChartSessionState | null,
    evaluation: SkyChartExerciseEvaluationResult | null,
    markResultSaved: (exerciseId: string, checkedAt: string) => void,
) {
    const userId = useAuth().user?.id
    const {
        saveError,
        enqueueSave,
        waitForPendingSaves,
    } = useProgressSaveQueue()
    const [isRetrying, setIsRetrying] = useState(false)

    // Строка, а не объект: сессия меняется и при переключении заданий,
    // но отправлять тот же результат заново из-за этого не нужно.
    const resultJson = useMemo(() => {
        const result = unsavedResult(session, evaluation, userId)

        return result ? JSON.stringify(result) : null
    }, [evaluation, session, userId])

    const saveResults = useCallback(() => {
        if (userId === undefined) {
            return
        }

        const result = resultJson
            ? JSON.parse(resultJson) as SkyChartResultWrite
            : null

        if (result) {
            addPendingResult(userId, result)
        }

        enqueueSave((token) => sendPendingResults(
            token,
            userId,
            result,
            (savedResult) => markResultSaved(
                savedResult.exercise_id,
                savedResult.session_checked_at,
            ),
        ))
    }, [enqueueSave, markResultSaved, resultJson, userId])

    useEffect(() => {
        saveResults()
    }, [saveResults])

    async function retry() {
        setIsRetrying(true)
        saveResults()
        await waitForPendingSaves()
        setIsRetrying(false)
    }

    return { saveError, isRetrying, onRetry: retry }
}
