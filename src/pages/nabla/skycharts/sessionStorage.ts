import {
    createEmptyTaskAnswer,
} from '../../../features/skycharts/exercise'
import type {
    ChartPoint,
    SkyChartExercise,
    SkyChartExerciseChart,
    SkyChartExerciseTask,
    SkyChartSessionState,
    SkyChartTaskAnswer,
} from '../../../features/skycharts/exercise'
import {
    BOUNDARY_CROSSING_LABELS,
    REFERENCE_POINT_LABELS,
} from '../../../features/skycharts/exerciseLabels'
import type { SkyChartParameters } from '../../../features/skycharts/types'

// Сохранение сессии скайчартов в localStorage и проверка того,
// что прочитано обратно.

const SESSION_STORAGE_KEY = 'astro-trainer:skycharts:session:v2'

type UnknownRecord = Record<string, unknown>

function isRecord(value: unknown): value is UnknownRecord {
    return (
        typeof value === 'object'
        && value !== null
        && !Array.isArray(value)
    )
}

function isFiniteNumber(value: unknown): value is number {
    return typeof value === 'number' && Number.isFinite(value)
}

function isString(value: unknown): value is string {
    return typeof value === 'string'
}

function isStringArray(value: unknown): value is string[] {
    return Array.isArray(value) && value.every(isString)
}

function isNumberArray(value: unknown): value is number[] {
    return Array.isArray(value) && value.every(isFiniteNumber)
}

function isKnownKey(
    record: Readonly<Record<string, string>>,
    value: unknown,
): value is string {
    return isString(value) && Object.hasOwn(record, value)
}

function isKnownKeyArray(
    record: Readonly<Record<string, string>>,
    value: unknown,
) {
    return (
        Array.isArray(value)
        && value.every((item) => isKnownKey(record, item))
    )
}

function isValidStoredParameters(
    value: unknown,
): value is SkyChartParameters {
    if (!isRecord(value)) {
        return false
    }

    if (value.mode === 'visible-hemisphere') {
        return [
            value.latitudeDeg,
            value.siderealTimeHours,
            value.limitingMagnitude,
        ].every(isFiniteNumber)
    }

    if (value.mode === 'equatorial-field') {
        return [
            value.centerRaHours,
            value.centerDecDeg,
            value.angularDiameterDeg,
            value.rotationDeg,
            value.limitingMagnitude,
        ].every(isFiniteNumber)
    }

    return false
}

function isValidStoredChart(
    value: unknown,
): value is SkyChartExerciseChart {
    return (
        isRecord(value)
        && isString(value.id)
        && isString(value.title)
        && isValidStoredParameters(value.parameters)
    )
}

function isValidStoredTask(
    value: unknown,
    chartIds: ReadonlySet<string>,
): value is SkyChartExerciseTask {
    if (
        !isRecord(value)
        || !isString(value.id)
        || !isString(value.chartId)
        || !chartIds.has(value.chartId)
    ) {
        return false
    }

    switch (value.kind) {
        case 'reference-points':
            return isKnownKeyArray(REFERENCE_POINT_LABELS, value.pointIds)

        case 'boundary-crossings':
            return isKnownKeyArray(BOUNDARY_CROSSING_LABELS, value.crossingIds)

        case 'stars':
            return isStringArray(value.starIds)

        case 'messier':
            return isNumberArray(value.messierNumbers)

        case 'asterisms':
            return true

        case 'orientation':
            return (
                typeof value.askLatitude === 'boolean'
                && typeof value.askSiderealTime === 'boolean'
            )

        default:
            return false
    }
}

function isValidStoredPoint(value: unknown): value is ChartPoint {
    return (
        isRecord(value)
        && isFiniteNumber(value.x)
        && isFiniteNumber(value.y)
    )
}

function isValidStoredPointMarkers(
    value: unknown,
    targetLabels: Readonly<Record<string, string>>,
) {
    return (
        Array.isArray(value)
        && value.every((marker) => (
            isRecord(marker)
            && isString(marker.id)
            && isKnownKey(targetLabels, marker.targetId)
            && isValidStoredPoint(marker.point)
        ))
    )
}

function isNullableFiniteNumber(value: unknown) {
    return value === null || isFiniteNumber(value)
}

function isValidStoredAnswer(
    task: SkyChartExerciseTask,
    value: unknown,
): value is SkyChartTaskAnswer {
    if (!isRecord(value) || value.kind !== task.kind) {
        return false
    }

    switch (task.kind) {
        case 'reference-points':
            return (
                isValidStoredPointMarkers(
                    value.markers,
                    REFERENCE_POINT_LABELS,
                )
                && isKnownKeyArray(
                    REFERENCE_POINT_LABELS,
                    value.absentPointIds,
                )
            )

        case 'boundary-crossings':
            return (
                isValidStoredPointMarkers(
                    value.markers,
                    BOUNDARY_CROSSING_LABELS,
                )
                && (
                    value.absentGroupIds === undefined
                    || isStringArray(value.absentGroupIds)
                )
            )

        case 'stars':
            return (
                Array.isArray(value.markers)
                && value.markers.every((marker) => (
                    isRecord(marker)
                    && isString(marker.id)
                    && isString(marker.catalogStarId)
                    && isString(marker.selectedStarId)
                    && isString(marker.selectedDesignation)
                ))
                && isStringArray(value.absentStarIds)
                && (
                    value.draftDesignations === undefined
                    || (
                        isRecord(value.draftDesignations)
                        && Object.values(value.draftDesignations)
                            .every(isString)
                    )
                )
            )

        case 'messier':
            return (
                Array.isArray(value.markers)
                && value.markers.every((marker) => (
                    isRecord(marker)
                    && isString(marker.id)
                    && isFiniteNumber(marker.messierNumber)
                    && isValidStoredPoint(marker.point)
                ))
                && isNumberArray(value.absentMessierNumbers)
            )

        case 'asterisms':
            return (
                Array.isArray(value.lines)
                && value.lines.every((line) => (
                    isRecord(line)
                    && isString(line.id)
                    && isString(line.startStarId)
                    && isString(line.endStarId)
                ))
            )

        case 'orientation':
            return (
                isNullableFiniteNumber(value.latitudeDeg)
                && isNullableFiniteNumber(value.siderealTimeHours)
            )
    }
}

function isValidStoredExercise(
    value: unknown,
): value is SkyChartExercise {
    if (
        !isRecord(value)
        || !isString(value.id)
        || !isFiniteNumber(value.seed)
        || !isString(value.generationMode)
        || !Array.isArray(value.charts)
        || !Array.isArray(value.tasks)
        || value.charts.length === 0
        || value.tasks.length === 0
        || !value.charts.every(isValidStoredChart)
    ) {
        return false
    }

    const chartIds = new Set(
        value.charts.map((chart) => chart.id),
    )

    return value.tasks.every(
        (task) => isValidStoredTask(task, chartIds),
    )
}

// Сохранённая сессия могла остаться от старой версии приложения
// или быть повреждена. Всё, что не проходит проверку, заменяется
// пустыми значениями, а при сломанном упражнении сессия отбрасывается.
function parseStoredSession(value: unknown): SkyChartSessionState | null {
    if (!isRecord(value) || !isValidStoredExercise(value.exercise)) {
        return null
    }

    // В старых сессиях астеризмы стояли пятыми, теперь они первые.
    const exercise = {
        ...value.exercise,
        tasks: [...value.exercise.tasks].sort((first, second) => (
            Number(second.kind === 'asterisms')
            - Number(first.kind === 'asterisms')
        )),
    }
    const storedAnswers = isRecord(value.answersByTaskId)
        ? value.answersByTaskId
        : {}
    const answersByTaskId: Record<string, SkyChartTaskAnswer> = {}

    for (const task of exercise.tasks) {
        const storedAnswer = storedAnswers[task.id]

        answersByTaskId[task.id] = isValidStoredAnswer(task, storedAnswer)
            ? storedAnswer
            : createEmptyTaskAnswer(task)
    }

    const activeTask = exercise.tasks.find(
        (task) => task.id === value.activeTaskId,
    ) ?? exercise.tasks[0]
    const taskIds = new Set(exercise.tasks.map((task) => task.id))

    return {
        exercise,
        activeTaskId: activeTask.id,
        activeChartId: activeTask.chartId,
        answersByTaskId,
        checkedAt: isString(value.checkedAt)
            ? value.checkedAt
            : undefined,
        checkedByUserId: isFiniteNumber(value.checkedByUserId)
            ? value.checkedByUserId
            : undefined,
        resultSaved: value.resultSaved === true,
        lockedTaskIds: isStringArray(value.lockedTaskIds)
            ? value.lockedTaskIds.filter((taskId) => taskIds.has(taskId))
            : [],
        updatedAt: isString(value.updatedAt)
            ? value.updatedAt
            : new Date().toISOString(),
    }
}

export function readStoredSession() {
    if (typeof window === 'undefined') {
        return null
    }

    try {
        const raw = window.localStorage.getItem(SESSION_STORAGE_KEY)

        if (!raw) {
            return null
        }

        return parseStoredSession(JSON.parse(raw))
    } catch {
        return null
    }
}

export function writeStoredSession(session: SkyChartSessionState) {
    try {
        window.localStorage.setItem(
            SESSION_STORAGE_KEY,
            JSON.stringify(session),
        )
    } catch {
        // Хранилище может быть переполнено или недоступно
        // (приватный режим). Сессия просто не сохранится.
    }
}
