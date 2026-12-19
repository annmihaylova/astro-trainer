import { ApiError } from '../../../api/client'
import { saveSkyChartResult } from '../../../api/skyChartResults'
import type {
    SkyChartResultWrite,
} from '../../../api/skyChartResults'

// Результаты, которые ещё не дошли до сервера. Хранятся отдельно от
// сессии: новая карта заменяет сессию, а результат прошлой карты
// не должен при этом потеряться.

const PENDING_RESULTS_KEY = 'astro-trainer:skycharts:pending-results:v1'
const MAX_PENDING_RESULTS = 20

type PendingResult = {
    userId: number
    result: SkyChartResultWrite
}

function isPendingResult(value: unknown): value is PendingResult {
    if (typeof value !== 'object' || value === null) {
        return false
    }

    const pending = value as Partial<PendingResult>

    return (
        typeof pending.userId === 'number'
        && typeof pending.result === 'object'
        && pending.result !== null
    )
}

function readPendingResults(): PendingResult[] {
    try {
        const stored: unknown = JSON.parse(
            window.localStorage.getItem(PENDING_RESULTS_KEY) ?? '[]',
        )

        return Array.isArray(stored) ? stored.filter(isPendingResult) : []
    } catch {
        return []
    }
}

function writePendingResults(pendingResults: readonly PendingResult[]) {
    try {
        if (pendingResults.length === 0) {
            window.localStorage.removeItem(PENDING_RESULTS_KEY)
            return
        }

        window.localStorage.setItem(
            PENDING_RESULTS_KEY,
            JSON.stringify(pendingResults.slice(-MAX_PENDING_RESULTS)),
        )
    } catch {
        // Хранилище недоступно: останется повтор из открытой сессии.
    }
}

function isSameResult(
    first: SkyChartResultWrite,
    second: SkyChartResultWrite,
) {
    return (
        first.exercise_id === second.exercise_id
        && first.session_checked_at === second.session_checked_at
    )
}

function removePendingResult(userId: number, result: SkyChartResultWrite) {
    writePendingResults(readPendingResults().filter((pending) => (
        pending.userId !== userId
        || !isSameResult(pending.result, result)
    )))
}

export function addPendingResult(
    userId: number,
    result: SkyChartResultWrite,
) {
    removePendingResult(userId, result)
    writePendingResults([...readPendingResults(), { userId, result }])
}

// Отправляет всё, что накопилось у пользователя, и результат текущей
// сессии (его может не быть в списке, если хранилище недоступно).
// Если что-то не сохранилось, бросает первую ошибку.
export async function sendPendingResults(
    token: string,
    userId: number,
    currentResult: SkyChartResultWrite | null,
    onSaved: (result: SkyChartResultWrite) => void,
) {
    const results = readPendingResults()
        .filter((pending) => pending.userId === userId)
        .map((pending) => pending.result)

    if (
        currentResult
        && !results.some((result) => isSameResult(result, currentResult))
    ) {
        results.push(currentResult)
    }

    const errors: unknown[] = []

    for (const result of results) {
        try {
            await saveSkyChartResult(token, result)
            removePendingResult(userId, result)
            onSaved(result)
        } catch (error) {
            errors.push(error)

            // Данные не прошли проверку сервера: повторять бесполезно.
            if (error instanceof ApiError && error.status === 422) {
                removePendingResult(userId, result)
            }
        }
    }

    if (errors.length > 0) {
        throw errors[0]
    }
}
