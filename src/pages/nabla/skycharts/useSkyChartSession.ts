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

export function firstChartParameters(session: SkyChartSessionState | null) {
    return session?.exercise.charts[0]?.parameters
        ?? DEFAULT_VISIBLE_PARAMETERS
}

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

    function activateTask(taskId: string) {
        setSession((currentSession) => (
            currentSession
                ? activateSessionTask(currentSession, taskId)
                : currentSession
        ))
    }

    // Проверка одного задания (астеризмов) показывает эталон,
    // поэтому задание блокируется до нового упражнения.
    function lockTask(taskId: string) {
        setSession((currentSession) => {
            if (
                !currentSession
                || isTaskLocked(currentSession, taskId)
            ) {
                return currentSession
            }

            return {
                ...currentSession,
                lockedTaskIds: [
                    ...(currentSession.lockedTaskIds ?? []),
                    taskId,
                ],
                updatedAt: new Date().toISOString(),
            }
        })
    }

    // Общая проверка фиксирует все ответы. Сам результат выводится
    // из сессии, поэтому он восстанавливается после перезагрузки.
    function markChecked() {
        const checkedAt = new Date().toISOString()

        setSession((currentSession) => (
            currentSession && !currentSession.checkedAt
                ? {
                    ...currentSession,
                    checkedAt,
                    checkedByUserId: user?.id,
                    updatedAt: checkedAt,
                }
                : currentSession
        ))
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
        activateTask,
        lockTask,
        markChecked,
        markResultSaved,
    }
}
