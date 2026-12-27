import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../../../auth/useAuth'
import { projectSkyChart } from '../../../features/skycharts/astronomy'
import {
    activateTask as activateSessionTask,
    createInitialSessionState,
    isTaskLocked,
} from '../../../features/skycharts/exercise'
import type {
    SkyChartGenerationMode,
    SkyChartSessionState,
    SkyChartTaskAnswer,
} from '../../../features/skycharts/exercise'
import {
    buildSkyChartExercise,
} from '../../../features/skycharts/exerciseGenerator'
import type {
    BoundStellariumReference,
} from '../../../features/skycharts/stellariumReference'
import type { SkyChartParameters } from '../../../features/skycharts/types'
import { replaceTaskAnswer } from './answerUpdates'
import { DEFAULT_VISIBLE_PARAMETERS, newSeed } from './chartParameters'
import { readStoredSession, writeStoredSession } from './sessionStorage'

export type TaskAnswerOfKind<TKind extends SkyChartTaskAnswer['kind']> = Extract<
    SkyChartTaskAnswer,
    { kind: TKind }
>

export function activeChartOf(session: SkyChartSessionState | null) {
    if (!session) {
        return null
    }

    return session.exercise.charts.find(
        (chart) => chart.id === session.activeChartId,
    ) ?? session.exercise.charts[0] ?? null
}

function buildSession(
    reference: BoundStellariumReference,
    parameters: SkyChartParameters,
    generationMode: SkyChartGenerationMode,
) {
    const exercise = buildSkyChartExercise({
        parameters,
        catalog: reference.catalog,
        projectedStars: projectSkyChart(reference.catalog, parameters),
        generationMode,
        seed: newSeed(),
    })

    return createInitialSessionState(exercise)
}

// Состояние упражнения: восстанавливается из localStorage и
// автоматически сохраняется после каждого изменения.
export function useSkyChartSession() {
    const { user } = useAuth()
    const [session, setSession] = useState<SkyChartSessionState | null>(
        () => readStoredSession(),
    )

    useEffect(() => {
        if (!session || typeof window === 'undefined') {
            return
        }

        writeStoredSession(session)
    }, [session])

    // Если сохранённой сессии нет, первое упражнение создаётся,
    // как только загружены каталог и эталон.
    const ensureInitialSession = useCallback(
        (reference: BoundStellariumReference) => {
            const initialSession = buildSession(
                reference,
                DEFAULT_VISIBLE_PARAMETERS,
                'manual',
            )

            setSession((currentSession) => (
                currentSession ?? initialSession
            ))
        },
        [],
    )

    function startExercise(
        reference: BoundStellariumReference,
        parameters: SkyChartParameters,
        generationMode: SkyChartGenerationMode,
    ) {
        const nextSession = buildSession(
            reference,
            parameters,
            generationMode,
        )

        setSession(nextSession)

        return nextSession.exercise.tasks.find(
            (task) => task.id === nextSession.activeTaskId,
        ) ?? null
    }

    // Все изменения ответа идут через функциональное обновление,
    // чтобы несколько быстрых событий подряд (например, проведение
    // ластиком) не затирали друг друга устаревшим ответом.
    // Заблокированные (проверенные) задания не меняются.
    function updateTaskAnswer<TKind extends SkyChartTaskAnswer['kind']>(
        taskId: string,
        kind: TKind,
        update: (
            answer: TaskAnswerOfKind<TKind>,
        ) => TaskAnswerOfKind<TKind>,
    ) {
        setSession((currentSession) => {
            if (
                !currentSession
                || isTaskLocked(currentSession, taskId)
            ) {
                return currentSession
            }

            const currentAnswer = currentSession.answersByTaskId[taskId]

            if (!currentAnswer || currentAnswer.kind !== kind) {
                return currentSession
            }

            const nextAnswer = update(
                currentAnswer as TaskAnswerOfKind<TKind>,
            )

            if (nextAnswer === currentAnswer) {
                return currentSession
            }

            return replaceTaskAnswer(currentSession, taskId, nextAnswer)
        })
    }

    // Готовый ответ целиком: отметки, отмена последнего действия.
    function replaceAnswer(taskId: string, answer: SkyChartTaskAnswer) {
        setSession((currentSession) => (
            currentSession
            && !isTaskLocked(currentSession, taskId)
            && currentSession.answersByTaskId[taskId]?.kind === answer.kind
                ? replaceTaskAnswer(currentSession, taskId, answer)
                : currentSession
        ))
    }

    function activateTask(taskId: string) {
        setSession((currentSession) => (
            currentSession
                ? activateSessionTask(currentSession, taskId)
                : currentSession
        ))
    }

    /*
     * Проверка показывает правильный ответ, поэтому задание больше
     * не меняется. Когда проверены все, сессия закончена и результат
     * сохраняется. Сам он выводится из сессии и переживает
     * перезагрузку страницы.
     */
    function checkTasks(taskIds: readonly string[]) {
        const now = new Date().toISOString()

        setSession((currentSession) => {
            if (!currentSession || currentSession.checkedAt) {
                return currentSession
            }

            const lockedTaskIds = [...new Set([
                ...(currentSession.lockedTaskIds ?? []),
                ...taskIds,
            ])]
            const isFinished = currentSession.exercise.tasks.every(
                ({ id }) => lockedTaskIds.includes(id),
            )

            return {
                ...currentSession,
                lockedTaskIds,
                updatedAt: now,
                ...(isFinished
                    ? { checkedAt: now, checkedByUserId: user?.id }
                    : {}),
            }
        })
    }

    // Пока шёл запрос, карту могли сменить, поэтому отметка
    // ставится только той сессии, результат которой сохранён.
    const markResultSaved = useCallback(
        (exerciseId: string, checkedAt: string) => {
            setSession((currentSession) => (
                currentSession?.exercise.id === exerciseId
                && currentSession.checkedAt === checkedAt
                    ? { ...currentSession, resultSaved: true }
                    : currentSession
            ))
        },
        [],
    )

    return {
        session,
        ensureInitialSession,
        startExercise,
        updateTaskAnswer,
        replaceAnswer,
        activateTask,
        checkTasks,
        markResultSaved,
    }
}
