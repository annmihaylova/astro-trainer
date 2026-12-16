import './skycharts.css'
import './skycharts-exercise.css'

import {
    useEffect,
    useMemo,
    useState,
} from 'react'
import type { ChangeEvent } from 'react'
import { stars as starDeck } from '../../data/stars'
import SkyChartSvg from '../../features/skycharts/SkyChartSvg'
import type {
    SkyChartMarker,
} from '../../features/skycharts/SkyChartSvg'
import {
    buildSkyChartAnswerMarkers,
} from '../../features/skycharts/answerLayers'
import SkyChartStarTaskPanel from '../../features/skycharts/SkyChartStarTaskPanel'
import {
    loadConstellationBoundaries,
    normalizeConstellationId,
    projectEvaluatedConstellationBoundaries,
} from '../../features/skycharts/constellationBoundaries'
import type {
    ConstellationBoundary,
    ConstellationEvaluationStatus,
} from '../../features/skycharts/constellationBoundaries'
import { projectSkyChart } from '../../features/skycharts/astronomy'
import {
    buildSkyChartLineId,
    evaluateSkyChart,
} from '../../features/skycharts/evaluateSkyChart'
import type {
    SkyChartEvaluation,
} from '../../features/skycharts/evaluateSkyChart'
import {
    evaluateSkyChartExercise,
    finalizeSkyChartSessionAnswers,
} from '../../features/skycharts/exerciseEvaluation'
import type {
    SkyChartExerciseEvaluationResult,
} from '../../features/skycharts/exerciseEvaluation'
import {
    activateTask,
    createEmptyTaskAnswer,
    createInitialSessionState,
    isTaskLocked,
    SKY_CHART_TASK_TITLES,
} from '../../features/skycharts/exercise'
import type {
    BoundaryCrossingId,
    BoundaryCrossingsAnswer,
    ChartPoint,
    MessierAnswer,
    MessierMarkerAnswer,
    OrientationAnswer,
    ReferencePointId,
    ReferencePointsAnswer,
    SkyChartExercise,
    SkyChartExerciseChart,
    SkyChartExerciseTask,
    SkyChartGenerationMode,
    SkyChartSessionState,
    SkyChartTaskAnswer,
    SkyChartTaskEvaluation,
    StarMarkerAnswer,
} from '../../features/skycharts/exercise'
import {
    BOUNDARY_CROSSING_GROUPS,
    BOUNDARY_CROSSING_LABELS,
    REFERENCE_POINT_LABELS,
    REFERENCE_POINT_NAMES,
} from '../../features/skycharts/exerciseLabels'
import {
    buildSkyChartExercise,
} from '../../features/skycharts/exerciseGenerator'
import {
    buildNamedCatalogStarIds,
    chooseSelectableStars,
} from '../../features/skycharts/selectableStars'
import {
    bindStellariumReferenceToCatalog,
    loadStellariumWesternReference,
} from '../../features/skycharts/stellariumReference'
import type {
    BoundStellariumReference,
} from '../../features/skycharts/stellariumReference'
import type {
    CatalogStar,
    EquatorialFieldParameters,
    ProjectedStar,
    SkyChartLine,
    SkyChartMode,
    SkyChartParameters,
    VisibleHemisphereParameters,
} from '../../features/skycharts/types'

const SESSION_STORAGE_KEY = 'astro-trainer:skycharts:session:v2'

const DEFAULT_VISIBLE_PARAMETERS: VisibleHemisphereParameters = {
    mode: 'visible-hemisphere',
    latitudeDeg: 55.75,
    siderealTimeHours: 12,
    limitingMagnitude: 6.5,
}

const DEFAULT_FIELD_PARAMETERS: EquatorialFieldParameters = {
    mode: 'equatorial-field',
    centerRaHours: 12,
    centerDecDeg: 20,
    angularDiameterDeg: 70,
    rotationDeg: 0,
    limitingMagnitude: 6.5,
}

function clamp(value: number, minimum: number, maximum: number) {
    return Math.min(maximum, Math.max(minimum, value))
}

function finiteOr(value: number, fallback: number) {
    return Number.isFinite(value) ? value : fallback
}

function normalizeHours(value: number) {
    return ((value % 24) + 24) % 24
}

function normalizeRotation(value: number) {
    return ((value % 360) + 540) % 360 - 180
}

function normalizeParameters(
    parameters: SkyChartParameters,
): SkyChartParameters {
    if (parameters.mode === 'visible-hemisphere') {
        return {
            mode: 'visible-hemisphere',
            latitudeDeg: clamp(
                finiteOr(parameters.latitudeDeg, 0),
                -90,
                90,
            ),
            siderealTimeHours: normalizeHours(
                finiteOr(parameters.siderealTimeHours, 0),
            ),
            limitingMagnitude: clamp(
                finiteOr(parameters.limitingMagnitude, 6.5),
                -2,
                8,
            ),
        }
    }

    return {
        mode: 'equatorial-field',
        centerRaHours: normalizeHours(
            finiteOr(parameters.centerRaHours, 0),
        ),
        centerDecDeg: clamp(
            finiteOr(parameters.centerDecDeg, 0),
            -90,
            90,
        ),
        angularDiameterDeg: clamp(
            finiteOr(parameters.angularDiameterDeg, 70),
            2,
            180,
        ),
        rotationDeg: normalizeRotation(
            finiteOr(parameters.rotationDeg, 0),
        ),
        limitingMagnitude: clamp(
            finiteOr(parameters.limitingMagnitude, 6.5),
            -2,
            8,
        ),
    }
}

function randomParameters(
    currentParameters: SkyChartParameters,
): SkyChartParameters {
    if (currentParameters.mode === 'visible-hemisphere') {
        return {
            mode: 'visible-hemisphere',
            latitudeDeg: Math.round(
                (Math.random() * 140 - 70) * 10,
            ) / 10,
            siderealTimeHours: Math.floor(
                Math.random() * 240,
            ) / 10,
            limitingMagnitude: currentParameters.limitingMagnitude,
        }
    }

    const randomDeclination = (
        Math.asin(Math.random() * 2 - 1)
        * 180
        / Math.PI
    )

    return {
        mode: 'equatorial-field',
        centerRaHours: Math.floor(Math.random() * 240) / 10,
        centerDecDeg: Math.round(randomDeclination * 10) / 10,
        angularDiameterDeg: currentParameters.angularDiameterDeg,
        rotationDeg: Math.round(Math.random() * 360 - 180),
        limitingMagnitude: currentParameters.limitingMagnitude,
    }
}

function inputNumber(event: ChangeEvent<HTMLInputElement>) {
    return Number(event.target.value)
}

function newSeed() {
    return Math.floor(Math.random() * 0xFFFFFFFF)
}

function newMarkerId(prefix: string) {
    if (
        typeof crypto !== 'undefined'
        && typeof crypto.randomUUID === 'function'
    ) {
        return `${prefix}-${crypto.randomUUID()}`
    }

    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2)}`
}

type UnknownRecord = Record<string, unknown>

type TaskAnswerOfKind<TKind extends SkyChartTaskAnswer['kind']> = Extract<
    SkyChartTaskAnswer,
    { kind: TKind }
>

const EMPTY_LINES: readonly SkyChartLine[] = []
const EMPTY_STAR_IDS: ReadonlySet<string> = new Set<string>()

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
            return isValidStoredPointMarkers(
                value.markers,
                BOUNDARY_CROSSING_LABELS,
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

    const exercise = value.exercise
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
    const storedEvaluations = isRecord(value.evaluationsByTaskId)
        ? value.evaluationsByTaskId
        : {}
    const evaluationsByTaskId: Record<string, SkyChartTaskEvaluation> = {}

    for (const [taskId, taskEvaluation] of Object.entries(storedEvaluations)) {
        if (
            isRecord(taskEvaluation)
            && isFiniteNumber(taskEvaluation.scorePercent)
            && typeof taskEvaluation.checked === 'boolean'
        ) {
            evaluationsByTaskId[taskId] = {
                scorePercent: taskEvaluation.scorePercent,
                checked: taskEvaluation.checked,
            }
        }
    }

    const taskIds = new Set(exercise.tasks.map((task) => task.id))

    return {
        exercise,
        activeTaskId: activeTask.id,
        activeChartId: activeTask.chartId,
        answersByTaskId,
        evaluationsByTaskId,
        checkedAt: isString(value.checkedAt)
            ? value.checkedAt
            : undefined,
        lockedTaskIds: isStringArray(value.lockedTaskIds)
            ? value.lockedTaskIds.filter((taskId) => taskIds.has(taskId))
            : [],
        updatedAt: isString(value.updatedAt)
            ? value.updatedAt
            : new Date().toISOString(),
    }
}

function readStoredSession() {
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

function writeStoredSession(session: SkyChartSessionState) {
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

function firstChartParameters(session: SkyChartSessionState | null) {
    return session?.exercise.charts[0]?.parameters
        ?? DEFAULT_VISIBLE_PARAMETERS
}

function activeChartOf(session: SkyChartSessionState | null) {
    if (!session) {
        return null
    }

    return session.exercise.charts.find(
        (chart) => chart.id === session.activeChartId,
    ) ?? session.exercise.charts[0] ?? null
}

function defaultPointTargetId(task: SkyChartExerciseTask | null) {
    if (task?.kind === 'reference-points') {
        return task.pointIds[0] ?? null
    }

    if (task?.kind === 'boundary-crossings') {
        return BOUNDARY_CROSSING_GROUPS[0]?.id ?? null
    }

    if (task?.kind === 'messier') {
        return task.messierNumbers[0] !== undefined
            ? String(task.messierNumbers[0])
            : null
    }

    return null
}

function isPointTargetValid(
    task: SkyChartExerciseTask | null,
    targetId: string | null,
) {
    if (!task || targetId === null) {
        return false
    }

    if (task.kind === 'reference-points') {
        return task.pointIds.some((pointId) => pointId === targetId)
    }

    if (task.kind === 'boundary-crossings') {
        return BOUNDARY_CROSSING_GROUPS.some(
            (group) => group.id === targetId,
        )
    }

    if (task.kind === 'messier') {
        return task.messierNumbers.some(
            (number) => String(number) === targetId,
        )
    }

    return false
}

function withoutMarker<
    TAnswer extends { markers: readonly { id: string }[] },
>(
    answer: TAnswer,
    markerId: string,
): TAnswer {
    if (!answer.markers.some((marker) => marker.id === markerId)) {
        return answer
    }

    return {
        ...answer,
        markers: answer.markers.filter(
            (marker) => marker.id !== markerId,
        ),
    }
}

async function fetchStarCatalog(signal: AbortSignal) {
    const response = await fetch(
        '/skycharts/stars.json',
        { signal },
    )

    if (!response.ok) {
        throw new Error(
            `Каталог не загрузился: ${response.status}`,
        )
    }

    return (await response.json()) as CatalogStar[]
}

function isAbortError(error: unknown) {
    return (
        error instanceof DOMException
        && error.name === 'AbortError'
    )
}

function replaceTaskAnswer(
    session: SkyChartSessionState,
    taskId: string,
    answer: SkyChartTaskAnswer,
): SkyChartSessionState {
    return {
        ...session,
        answersByTaskId: {
            ...session.answersByTaskId,
            [taskId]: answer,
        },
        evaluationsByTaskId: {},
        updatedAt: new Date().toISOString(),
    }
}

function upsertReferenceMarker(
    answer: ReferencePointsAnswer,
    targetId: ReferencePointId,
    point: ChartPoint,
): ReferencePointsAnswer {
    const nextMarker = {
        id: `reference-${targetId}`,
        targetId,
        point,
    }

    return {
        ...answer,
        markers: [
            ...answer.markers.filter(
                (marker) => marker.targetId !== targetId,
            ),
            nextMarker,
        ],
        absentPointIds: answer.absentPointIds.filter(
            (pointId) => pointId !== targetId,
        ),
    }
}

function upsertBoundaryMarker(
    answer: BoundaryCrossingsAnswer,
    targetId: BoundaryCrossingId,
    point: ChartPoint,
): BoundaryCrossingsAnswer {
    return {
        ...answer,
        markers: [
            ...answer.markers.filter(
                (marker) => marker.targetId !== targetId,
            ),
            {
                id: `boundary-${targetId}`,
                targetId,
                point,
            },
        ],
    }
}

function upsertMessierMarker(
    answer: MessierAnswer,
    messierNumber: number,
    point: ChartPoint,
): MessierAnswer {
    const nextMarker: MessierMarkerAnswer = {
        id: `messier-${messierNumber}`,
        messierNumber,
        point,
    }

    return {
        ...answer,
        markers: [
            ...answer.markers.filter(
                (marker) => marker.messierNumber !== messierNumber,
            ),
            nextMarker,
        ],
        absentMessierNumbers: answer.absentMessierNumbers.filter(
            (number) => number !== messierNumber,
        ),
    }
}

function SkyChartsPage() {
    const [session, setSession] = useState<SkyChartSessionState | null>(
        () => readStoredSession(),
    )
    const [catalogError, setCatalogError] = useState<string | null>(null)
    const [boundStellariumReference, setBoundStellariumReference] = (
        useState<BoundStellariumReference | null>(null)
    )
    const [stellariumError, setStellariumError] = useState<string | null>(null)
    const [constellationBoundaries, setConstellationBoundaries] = (
        useState<readonly ConstellationBoundary[]>([])
    )
    const [boundariesError, setBoundariesError] = useState<string | null>(null)
    const [draftParameters, setDraftParameters] = (
        useState<SkyChartParameters>(() => firstChartParameters(session))
    )
    const [selectedStarId, setSelectedStarId] = useState<string | null>(null)
    const [eraseMode, setEraseMode] = useState(false)
    const [continuousDrawing, setContinuousDrawing] = useState(true)
    const [selectedPointTargetId, setSelectedPointTargetId] = (
        useState<string | null>(null)
    )
    const [editingStarMarkerId, setEditingStarMarkerId] = (
        useState<string | null>(null)
    )
    const [generatorOpen, setGeneratorOpen] = useState(session === null)

    useEffect(() => {
        const abortController = new AbortController()

        // Каталог и эталон Stellarium загружаются вместе: упражнение
        // можно построить только когда есть оба. Если сохранённой
        // сессии нет, первое упражнение создаётся прямо здесь.
        async function loadChartData() {
            const [catalogResult, referenceResult] = await Promise.allSettled([
                fetchStarCatalog(abortController.signal),
                loadStellariumWesternReference(abortController.signal),
            ])

            if (abortController.signal.aborted) {
                return
            }

            if (catalogResult.status === 'rejected') {
                if (!isAbortError(catalogResult.reason)) {
                    setCatalogError(
                        catalogResult.reason instanceof Error
                            ? catalogResult.reason.message
                            : 'Не удалось загрузить каталог звёзд.',
                    )
                }
            } else {
                setCatalogError(null)
            }

            if (referenceResult.status === 'rejected') {
                if (!isAbortError(referenceResult.reason)) {
                    setStellariumError(
                        referenceResult.reason instanceof Error
                            ? referenceResult.reason.message
                            : 'Не удалось загрузить линии созвездий Stellarium.',
                    )
                }
            } else {
                setStellariumError(null)
            }

            if (
                catalogResult.status !== 'fulfilled'
                || referenceResult.status !== 'fulfilled'
            ) {
                return
            }

            const boundReference = bindStellariumReferenceToCatalog(
                catalogResult.value,
                referenceResult.value,
            )

            setBoundStellariumReference(boundReference)

            if (boundReference.catalog.length === 0) {
                return
            }

            const initialExercise = buildSkyChartExercise({
                parameters: DEFAULT_VISIBLE_PARAMETERS,
                catalog: boundReference.catalog,
                projectedStars: projectSkyChart(
                    boundReference.catalog,
                    DEFAULT_VISIBLE_PARAMETERS,
                ),
                generationMode: 'manual',
                seed: newSeed(),
            })
            const initialSession = createInitialSessionState(initialExercise)

            setSession((currentSession) => (
                currentSession ?? initialSession
            ))
        }

        void loadChartData()

        return () => abortController.abort()
    }, [])

    useEffect(() => {
        const abortController = new AbortController()

        async function loadBoundaries() {
            try {
                const loadedBoundaries = await loadConstellationBoundaries(
                    abortController.signal,
                )

                setConstellationBoundaries(loadedBoundaries)
                setBoundariesError(null)
            } catch (error) {
                if (isAbortError(error)) {
                    return
                }

                setBoundariesError(
                    error instanceof Error
                        ? error.message
                        : 'Не удалось загрузить границы созвездий IAU.',
                )
            }
        }

        void loadBoundaries()

        return () => abortController.abort()
    }, [])

    useEffect(() => {
        if (!session || typeof window === 'undefined') {
            return
        }

        writeStoredSession(session)
    }, [session])

    const chartCatalog = useMemo(
        () => boundStellariumReference?.catalog ?? [],
        [boundStellariumReference],
    )
    const requiredAsterismStarIds = useMemo(
        () => boundStellariumReference?.requiredStarIds ?? EMPTY_STAR_IDS,
        [boundStellariumReference],
    )

    // Параметры показываемой карты всегда берутся из текущего
    // упражнения, поэтому карта и задания не могут разойтись.
    const activeChart = activeChartOf(session)
    const chartParameters = (
        activeChart?.parameters
        ?? DEFAULT_VISIBLE_PARAMETERS
    )

    const projectedStars = useMemo(
        () => projectSkyChart(chartCatalog, chartParameters),
        [chartCatalog, chartParameters],
    )

    const projectedStarsById = useMemo(
        () => new Map(projectedStars.map((star) => [star.id, star])),
        [projectedStars],
    )

    const starDeckById = useMemo(
        () => new Map(starDeck.map((star) => [star.id, star])),
        [],
    )

    const namedCatalogStarIds = useMemo(
        () => buildNamedCatalogStarIds(chartCatalog),
        [chartCatalog],
    )

    const selectableStars = useMemo(
        () => chooseSelectableStars(projectedStars, {
            namedStarIds: namedCatalogStarIds,
            requiredAsterismStarIds,
        }),
        [
            namedCatalogStarIds,
            projectedStars,
            requiredAsterismStarIds,
        ],
    )

    const activeTask = useMemo(() => (
        session?.exercise.tasks.find(
            (task) => task.id === session.activeTaskId,
        ) ?? null
    ), [session])

    const activeAnswer = (
        activeTask && session
            ? session.answersByTaskId[activeTask.id] ?? null
            : null
    )

    const exerciseChecked = Boolean(session?.checkedAt)
    const activeTaskLocked = (
        session && activeTask
            ? isTaskLocked(session, activeTask.id)
            : false
    )

    // Выбранная цель (точка, линия, объект Мессье) должна относиться
    // к активному заданию. Если нет — берём первую цель задания.
    const activePointTargetId = isPointTargetValid(
        activeTask,
        selectedPointTargetId,
    )
        ? selectedPointTargetId
        : defaultPointTargetId(activeTask)

    const asterismTask = useMemo(() => (
        session?.exercise.tasks.find((task) => task.kind === 'asterisms')
        ?? null
    ), [session])
    const asterismAnswer = (
        asterismTask && session
            ? session.answersByTaskId[asterismTask.id]
            : null
    )
    const lines = (
        asterismAnswer?.kind === 'asterisms'
            ? asterismAnswer.lines
            : EMPTY_LINES
    )
    const asterismLocked = (
        session && asterismTask
            ? isTaskLocked(session, asterismTask.id)
            : false
    )

    // Результат общей проверки выводится из зафиксированной сессии,
    // поэтому он восстанавливается и после перезагрузки страницы.
    const exerciseEvaluation = useMemo<
        SkyChartExerciseEvaluationResult | null
    >(() => {
        if (!session?.checkedAt || !boundStellariumReference) {
            return null
        }

        return evaluateSkyChartExercise(
            finalizeSkyChartSessionAnswers(session),
            chartCatalog,
            boundStellariumReference.constellations,
        )
    }, [boundStellariumReference, chartCatalog, session])

    const evaluation = useMemo<SkyChartEvaluation | null>(() => {
        if (exerciseEvaluation) {
            return exerciseEvaluation.asterismEvaluation
        }

        if (!asterismLocked || !boundStellariumReference) {
            return null
        }

        return evaluateSkyChart(
            projectedStars,
            boundStellariumReference.constellations,
            lines,
        )
    }, [
        asterismLocked,
        boundStellariumReference,
        exerciseEvaluation,
        lines,
        projectedStars,
    ])

    const constellationStatuses = useMemo<
        ReadonlyMap<string, ConstellationEvaluationStatus>
    >(() => {
        const statuses = new Map<
            string,
            ConstellationEvaluationStatus
        >()

        if (activeTask?.kind !== 'asterisms') {
            return statuses
        }

        for (const constellation of evaluation?.constellations ?? []) {
            statuses.set(
                normalizeConstellationId(constellation.iau),
                constellation.isCorrect ? 'correct' : 'incorrect',
            )
        }

        return statuses
    }, [activeTask?.kind, evaluation])

    const constellationHighlights = useMemo(
        () => projectEvaluatedConstellationBoundaries(
            constellationBoundaries,
            constellationStatuses,
            chartParameters,
        ),
        [
            chartParameters,
            constellationBoundaries,
            constellationStatuses,
        ],
    )

    function resetTaskUiState(task: SkyChartExerciseTask | null) {
        setSelectedStarId(null)
        setEraseMode(false)
        setEditingStarMarkerId(null)
        setSelectedPointTargetId(defaultPointTargetId(task))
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

    function startExercise(
        parameters: SkyChartParameters,
        generationMode: SkyChartGenerationMode,
    ) {
        if (!boundStellariumReference) {
            return false
        }

        const exerciseCatalog = boundStellariumReference.catalog
        const starsForExercise = projectSkyChart(
            exerciseCatalog,
            parameters,
        )
        const exercise = buildSkyChartExercise({
            parameters,
            catalog: exerciseCatalog,
            projectedStars: starsForExercise,
            generationMode,
            seed: newSeed(),
        })
        const nextSession = createInitialSessionState(exercise)
        const firstTask = nextSession.exercise.tasks.find(
            (task) => task.id === nextSession.activeTaskId,
        ) ?? null

        setDraftParameters(parameters)
        setSession(nextSession)
        resetTaskUiState(firstTask)

        return true
    }

    function changeMode(mode: SkyChartMode) {
        const nextParameters = mode === 'visible-hemisphere'
            ? DEFAULT_VISIBLE_PARAMETERS
            : DEFAULT_FIELD_PARAMETERS

        setDraftParameters(nextParameters)
    }

    function generateFromCurrentParameters() {
        const normalized = normalizeParameters(draftParameters)

        if (startExercise(normalized, 'manual')) {
            setGeneratorOpen(false)
        }
    }

    function generateRandomChart() {
        const generatedParameters = randomParameters(draftParameters)
        const generationMode: SkyChartGenerationMode = (
            generatedParameters.mode === 'visible-hemisphere'
                ? 'random-hemisphere'
                : generatedParameters.centerDecDeg >= 0
                    ? 'random-north-field'
                    : 'random-south-field'
        )

        if (startExercise(generatedParameters, generationMode)) {
            setGeneratorOpen(false)
        }
    }

    function updateLimitingMagnitude(value: number) {
        setDraftParameters((currentParameters) => ({
            ...currentParameters,
            limitingMagnitude: value,
        }))
    }

    function activateExerciseTask(task: SkyChartExerciseTask) {
        if (!session || task.id === session.activeTaskId) {
            return
        }

        setSession((currentSession) => (
            currentSession
                ? activateTask(currentSession, task.id)
                : currentSession
        ))
        resetTaskUiState(task)
    }

    function updateAsterismLines(
        update: (
            currentLines: readonly SkyChartLine[],
        ) => readonly SkyChartLine[],
    ) {
        if (!asterismTask) {
            return
        }

        updateTaskAnswer(asterismTask.id, 'asterisms', (answer) => {
            const nextLines = update(answer.lines)

            return nextLines === answer.lines
                ? answer
                : {
                    ...answer,
                    lines: nextLines,
                }
        })
    }

    function handleStarSelect(star: ProjectedStar) {
        if (!activeTask || !activeAnswer || activeTaskLocked) {
            return
        }

        if (activeTask.kind === 'asterisms') {
            if (!selectedStarId) {
                setSelectedStarId(star.id)
                return
            }

            if (selectedStarId === star.id) {
                setSelectedStarId(null)
                return
            }

            const startStarId = selectedStarId
            const lineId = buildSkyChartLineId(
                startStarId,
                star.id,
            )

            updateAsterismLines((currentLines) => (
                currentLines.some((line) => line.id === lineId)
                    ? currentLines
                    : [
                        ...currentLines,
                        {
                            id: lineId,
                            startStarId,
                            endStarId: star.id,
                        },
                    ]
            ))

            setSelectedStarId(continuousDrawing ? star.id : null)
            return
        }

        if (
            activeTask.kind !== 'stars'
            || activeAnswer.kind !== 'stars'
        ) {
            return
        }

        const existingMarker = activeAnswer.markers.find(
            (marker) => marker.catalogStarId === star.id,
        )

        if (existingMarker) {
            setEditingStarMarkerId(existingMarker.id)
            setSelectedStarId(star.id)
            return
        }

        const marker: StarMarkerAnswer = {
            id: newMarkerId('star'),
            catalogStarId: star.id,
            selectedStarId: '',
            selectedDesignation: '',
        }

        updateTaskAnswer(activeTask.id, 'stars', (answer) => (
            answer.markers.some(
                (currentMarker) => currentMarker.catalogStarId === star.id,
            )
                ? answer
                : {
                    ...answer,
                    markers: [...answer.markers, marker],
                }
        ))
        setEditingStarMarkerId(marker.id)
        setSelectedStarId(star.id)
    }

    function handleLineErase(line: SkyChartLine) {
        updateAsterismLines((currentLines) => (
            currentLines.some((currentLine) => currentLine.id === line.id)
                ? currentLines.filter(
                    (currentLine) => currentLine.id !== line.id,
                )
                : currentLines
        ))
    }

    function undoLastLine() {
        updateAsterismLines((currentLines) => currentLines.slice(0, -1))
        setSelectedStarId(null)
    }

    function finishCurrentChain() {
        setSelectedStarId(null)
    }

    function resetDrawing() {
        updateAsterismLines(() => [])
        setSelectedStarId(null)
    }

    // Проверка астеризмов показывает эталонные линии, поэтому
    // после неё задание блокируется до нового упражнения.
    function checkDrawing() {
        if (!boundStellariumReference || !asterismTask) {
            return
        }

        const taskId = asterismTask.id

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
        setSelectedStarId(null)
        setEraseMode(false)
    }

    function checkAllAnswers() {
        if (!session || !boundStellariumReference || session.checkedAt) {
            return
        }

        const finalizedSession = finalizeSkyChartSessionAnswers(session)
        const nextEvaluation = evaluateSkyChartExercise(
            finalizedSession,
            chartCatalog,
            boundStellariumReference.constellations,
        )
        const evaluationsByTaskId = Object.fromEntries(
            nextEvaluation.tasks.map((taskEvaluation) => [
                taskEvaluation.taskId,
                {
                    scorePercent: taskEvaluation.scorePercent,
                    checked: true,
                },
            ]),
        )
        const checkedAt = new Date().toISOString()

        setSession({
            ...finalizedSession,
            evaluationsByTaskId,
            checkedAt,
            updatedAt: checkedAt,
        })
        setSelectedStarId(null)
        setEditingStarMarkerId(null)
        setEraseMode(false)
    }

    function handleChartPointSelect(point: ChartPoint) {
        if (
            !activeTask
            || !activePointTargetId
            || activeTaskLocked
        ) {
            return
        }

        const targetId = activePointTargetId

        if (activeTask.kind === 'reference-points') {
            updateTaskAnswer(activeTask.id, 'reference-points', (answer) => (
                upsertReferenceMarker(
                    answer,
                    targetId as ReferencePointId,
                    point,
                )
            ))
            return
        }

        if (activeTask.kind === 'boundary-crossings') {
            const group = BOUNDARY_CROSSING_GROUPS.find(
                (currentGroup) => currentGroup.id === targetId,
            )

            if (!group) {
                return
            }

            updateTaskAnswer(activeTask.id, 'boundary-crossings', (answer) => {
                const freeTargetId = group.targetIds.find(
                    (currentTargetId) => (
                        !answer.markers.some(
                            (marker) => marker.targetId === currentTargetId,
                        )
                    ),
                )

                return freeTargetId
                    ? upsertBoundaryMarker(answer, freeTargetId, point)
                    : answer
            })
            return
        }

        if (activeTask.kind === 'messier') {
            const messierNumber = Number(targetId)

            if (Number.isFinite(messierNumber)) {
                updateTaskAnswer(activeTask.id, 'messier', (answer) => (
                    upsertMessierMarker(answer, messierNumber, point)
                ))
            }
        }
    }

    function handleMarkerErase(marker: SkyChartMarker) {
        if (!activeTask || activeTaskLocked) {
            return
        }

        const kind = activeTask.kind

        if (
            kind === 'reference-points'
            || kind === 'boundary-crossings'
            || kind === 'messier'
        ) {
            updateTaskAnswer(activeTask.id, kind, (answer) => (
                withoutMarker(answer, marker.id)
            ))
        }
    }

    function toggleReferenceAbsent(pointId: ReferencePointId) {
        if (activeTask?.kind !== 'reference-points') {
            return
        }

        updateTaskAnswer(activeTask.id, 'reference-points', (answer) => {
            const isAbsent = answer.absentPointIds.includes(pointId)

            return {
                ...answer,
                markers: isAbsent
                    ? answer.markers
                    : answer.markers.filter(
                        (marker) => marker.targetId !== pointId,
                    ),
                absentPointIds: isAbsent
                    ? answer.absentPointIds.filter(
                        (currentId) => currentId !== pointId,
                    )
                    : [...answer.absentPointIds, pointId],
            }
        })
    }

    function toggleStarAbsent(starId: string) {
        if (
            activeTask?.kind !== 'stars'
            || activeAnswer?.kind !== 'stars'
            || activeTaskLocked
        ) {
            return
        }

        const isAbsent = activeAnswer.absentStarIds.includes(starId)
        const markerForStar = activeAnswer.markers.find(
            (marker) => marker.selectedStarId === starId,
        )

        updateTaskAnswer(activeTask.id, 'stars', (answer) => {
            const currentlyAbsent = answer.absentStarIds.includes(starId)

            return {
                ...answer,
                markers: currentlyAbsent
                    ? answer.markers
                    : answer.markers.filter(
                        (marker) => marker.selectedStarId !== starId,
                    ),
                absentStarIds: currentlyAbsent
                    ? answer.absentStarIds.filter(
                        (currentId) => currentId !== starId,
                    )
                    : [...answer.absentStarIds, starId],
            }
        })

        if (
            !isAbsent
            && markerForStar?.id === editingStarMarkerId
        ) {
            setEditingStarMarkerId(null)
            setSelectedStarId(null)
        }
    }

    function toggleMessierAbsent(messierNumber: number) {
        if (activeTask?.kind !== 'messier') {
            return
        }

        updateTaskAnswer(activeTask.id, 'messier', (answer) => {
            const isAbsent = answer.absentMessierNumbers.includes(
                messierNumber,
            )

            return {
                ...answer,
                markers: isAbsent
                    ? answer.markers
                    : answer.markers.filter(
                        (marker) => marker.messierNumber !== messierNumber,
                    ),
                absentMessierNumbers: isAbsent
                    ? answer.absentMessierNumbers.filter(
                        (number) => number !== messierNumber,
                    )
                    : [...answer.absentMessierNumbers, messierNumber],
            }
        })
    }

    function updateEditingStarMarker(
        patch: Partial<Pick<
            StarMarkerAnswer,
            'selectedStarId' | 'selectedDesignation'
        >>,
    ) {
        if (
            activeTask?.kind !== 'stars'
            || !editingStarMarkerId
        ) {
            return
        }

        const markerId = editingStarMarkerId

        updateTaskAnswer(activeTask.id, 'stars', (answer) => {
            if (
                patch.selectedStarId
                && answer.markers.some((marker) => (
                    marker.id !== markerId
                    && marker.selectedStarId === patch.selectedStarId
                ))
            ) {
                return answer
            }

            return {
                ...answer,
                markers: answer.markers.map((marker) => (
                    marker.id === markerId
                        ? { ...marker, ...patch }
                        : marker
                )),
                absentStarIds: patch.selectedStarId
                    ? answer.absentStarIds.filter(
                        (starId) => starId !== patch.selectedStarId,
                    )
                    : answer.absentStarIds,
            }
        })
    }

    function deleteEditingStarMarker() {
        if (
            activeTask?.kind !== 'stars'
            || !editingStarMarkerId
            || activeTaskLocked
        ) {
            return
        }

        const markerId = editingStarMarkerId

        updateTaskAnswer(activeTask.id, 'stars', (answer) => (
            withoutMarker(answer, markerId)
        ))
        setEditingStarMarkerId(null)
        setSelectedStarId(null)
    }

    function finishEditingStarMarker() {
        setEditingStarMarkerId(null)
        setSelectedStarId(null)
    }

    function updateOrientation(
        patch: Partial<Omit<OrientationAnswer, 'kind'>>,
    ) {
        if (activeTask?.kind !== 'orientation') {
            return
        }

        updateTaskAnswer(activeTask.id, 'orientation', (answer) => ({
            ...answer,
            ...patch,
        }))
    }

    const answerMarkers = useMemo(() => (
        session && activeTask
            ? buildSkyChartAnswerMarkers({
                session,
                activeTask,
                projectedStarsById,
                starDeckById,
                markerStatuses: exerciseEvaluation?.markerStatuses,
            })
            : []
    ), [
        activeTask,
        exerciseEvaluation,
        projectedStarsById,
        session,
        starDeckById,
    ])

    const chartEraseMode = eraseMode && !activeTaskLocked
    const pointSelectionEnabled = !chartEraseMode && !activeTaskLocked && (
        activeTask?.kind === 'reference-points'
        || activeTask?.kind === 'boundary-crossings'
        || activeTask?.kind === 'messier'
    )
    const starSelectionEnabled = !chartEraseMode && !activeTaskLocked && (
        activeTask?.kind === 'asterisms'
        || activeTask?.kind === 'stars'
    )
    const markerEraseEnabled = chartEraseMode && (
        activeTask?.kind === 'reference-points'
        || activeTask?.kind === 'boundary-crossings'
        || activeTask?.kind === 'messier'
    )

    function renderPointToolSwitch() {
        return (
            <div className="skychart-tool-switch">
                <button
                    type="button"
                    className={
                        eraseMode
                            ? 'skychart-tool-button'
                            : (
                                'skychart-tool-button '
                                + 'skychart-tool-button--active'
                            )
                    }
                    onClick={() => setEraseMode(false)}
                >
                    Отметка
                </button>
                <button
                    type="button"
                    className={
                        eraseMode
                            ? (
                                'skychart-tool-button '
                                + 'skychart-tool-button--active'
                            )
                            : 'skychart-tool-button'
                    }
                    onClick={() => {
                        setEraseMode(true)
                        setSelectedStarId(null)
                    }}
                >
                    Ластик
                </button>
            </div>
        )
    }

    function renderTaskPanel() {
        if (!activeTask || !activeAnswer) {
            return null
        }

        if (
            activeTask.kind === 'reference-points'
            && activeAnswer.kind === 'reference-points'
        ) {
            return (
                <div className="skychart-task-panel">
                    <strong>
                        {eraseMode
                            ? 'Нажмите или проведите по отметке, которую хотите стереть'
                            : 'Выберите точку и отметьте её на карте'}
                    </strong>
                    {renderPointToolSwitch()}
                    <div className="skychart-target-list">
                        {activeTask.pointIds.map((pointId) => {
                            const marked = activeAnswer.markers.some(
                                (marker) => marker.targetId === pointId,
                            )
                            const absent = activeAnswer.absentPointIds.includes(
                                pointId,
                            )

                            return (
                                <div
                                    className="skychart-target-row"
                                    key={pointId}
                                >
                                    <button
                                        type="button"
                                        className={[
                                            'skychart-target-button',
                                            activePointTargetId === pointId
                                                ? 'skychart-target-button--active'
                                                : '',
                                        ].filter(Boolean).join(' ')}
                                        onClick={() => {
                                            setSelectedPointTargetId(pointId)
                                            setEraseMode(false)
                                        }}
                                    >
                                        <span>
                                            {REFERENCE_POINT_LABELS[pointId]}
                                        </span>
                                        <span>
                                            {REFERENCE_POINT_NAMES[pointId]}
                                        </span>
                                        <span>
                                            {marked ? '✓' : absent ? 'нет' : ''}
                                        </span>
                                    </button>
                                    <button
                                        type="button"
                                        className={
                                            absent
                                                ? 'skychart-absent-button skychart-absent-button--active'
                                                : 'skychart-absent-button'
                                        }
                                        onClick={() => toggleReferenceAbsent(
                                            pointId,
                                        )}
                                    >
                                        Нет на карте
                                    </button>
                                </div>
                            )
                        })}
                    </div>
                </div>
            )
        }

        if (
            activeTask.kind === 'boundary-crossings'
            && activeAnswer.kind === 'boundary-crossings'
        ) {
            return (
                <div className="skychart-task-panel">
                    <strong>
                        {eraseMode
                            ? 'Нажмите или проведите по точке, которую хотите стереть'
                            : 'Выберите линию и поставьте две точки на границе карты'}
                    </strong>
                    {renderPointToolSwitch()}
                    <div className="skychart-simple-target-grid">
                        {BOUNDARY_CROSSING_GROUPS.map((group) => {
                            const markedCount = group.targetIds.filter(
                                (targetId) => activeAnswer.markers.some(
                                    (marker) => marker.targetId === targetId,
                                ),
                            ).length

                            return (
                                <button
                                    type="button"
                                    key={group.id}
                                    className={[
                                        'skychart-target-button',
                                        activePointTargetId === group.id
                                            ? 'skychart-target-button--active'
                                            : '',
                                    ].filter(Boolean).join(' ')}
                                    onClick={() => {
                                        setSelectedPointTargetId(group.id)
                                        setEraseMode(false)
                                    }}
                                >
                                    <span>{group.label}</span>
                                    <span>{markedCount} / 2</span>
                                </button>
                            )
                        })}
                    </div>
                </div>
            )
        }

        if (
            activeTask.kind === 'stars'
            && activeAnswer.kind === 'stars'
        ) {
            return (
                <SkyChartStarTaskPanel
                    task={activeTask}
                    answer={activeAnswer}
                    starDeckById={starDeckById}
                    editingMarkerId={editingStarMarkerId}
                    onEditMarker={(marker) => {
                        setEditingStarMarkerId(marker.id)
                        setSelectedStarId(marker.catalogStarId)
                    }}
                    onToggleAbsent={toggleStarAbsent}
                    onUpdateMarker={updateEditingStarMarker}
                    onDeleteMarker={deleteEditingStarMarker}
                    onFinishEditing={finishEditingStarMarker}
                />
            )
        }

        if (
            activeTask.kind === 'messier'
            && activeAnswer.kind === 'messier'
        ) {
            return (
                <div className="skychart-task-panel">
                    <strong>
                        {eraseMode
                            ? 'Нажмите или проведите по объекту, который хотите стереть'
                            : 'Выберите объект и отметьте его положение треугольником'}
                    </strong>
                    {renderPointToolSwitch()}
                    <div className="skychart-target-list">
                        {activeTask.messierNumbers.map((number) => {
                            const marked = activeAnswer.markers.some(
                                (marker) => marker.messierNumber === number,
                            )
                            const absent = activeAnswer.absentMessierNumbers.includes(
                                number,
                            )

                            return (
                                <div
                                    className="skychart-target-row"
                                    key={number}
                                >
                                    <button
                                        type="button"
                                        className={[
                                            'skychart-target-button',
                                            activePointTargetId === String(number)
                                                ? 'skychart-target-button--active'
                                                : '',
                                        ].filter(Boolean).join(' ')}
                                        onClick={() => {
                                            setSelectedPointTargetId(
                                                String(number),
                                            )
                                            setEraseMode(false)
                                        }}
                                    >
                                        <span>M{number}</span>
                                        <span>
                                            {marked ? '✓' : absent ? 'нет' : ''}
                                        </span>
                                    </button>
                                    <button
                                        type="button"
                                        className={
                                            absent
                                                ? 'skychart-absent-button skychart-absent-button--active'
                                                : 'skychart-absent-button'
                                        }
                                        onClick={() => toggleMessierAbsent(number)}
                                    >
                                        Нет на карте
                                    </button>
                                </div>
                            )
                        })}
                    </div>
                </div>
            )
        }

        if (
            activeTask.kind === 'asterisms'
            && activeAnswer.kind === 'asterisms'
        ) {
            return (
                <div className="skychart-drawing-panel">
                    <div>
                        <span className="skychart-drawing-label">
                            Линии созвездий
                        </span>
                        <strong>
                            {eraseMode
                                ? 'Нажмите на линию, чтобы стереть её'
                                : selectedStarId
                                    ? 'Выберите следующую звезду'
                                    : 'Выберите первую звезду'}
                        </strong>
                    </div>

                    <div className="skychart-tool-switch">
                        <button
                            type="button"
                            className={
                                eraseMode
                                    ? 'skychart-tool-button'
                                    : 'skychart-tool-button skychart-tool-button--active'
                            }
                            onClick={() => setEraseMode(false)}
                        >
                            Рисование
                        </button>
                        <button
                            type="button"
                            className={
                                eraseMode
                                    ? 'skychart-tool-button skychart-tool-button--active'
                                    : 'skychart-tool-button'
                            }
                            onClick={() => {
                                setEraseMode(true)
                                setSelectedStarId(null)
                            }}
                        >
                            Ластик
                        </button>
                    </div>

                    <label className="skychart-chain-toggle">
                        <input
                            type="checkbox"
                            checked={continuousDrawing}
                            onChange={(event) => setContinuousDrawing(
                                event.target.checked,
                            )}
                        />
                        <span>Непрерывная линия</span>
                    </label>

                    <div className="skychart-drawing-actions">
                        <button
                            type="button"
                            onClick={undoLastLine}
                            disabled={lines.length === 0}
                        >
                            Отменить
                        </button>
                        <button
                            type="button"
                            onClick={finishCurrentChain}
                            disabled={!selectedStarId}
                        >
                            Завершить линию
                        </button>
                        <button
                            type="button"
                            onClick={resetDrawing}
                            disabled={
                                lines.length === 0
                                && !selectedStarId
                            }
                        >
                            Очистить всё
                        </button>
                        <button
                            type="button"
                            className="skychart-check-button"
                            onClick={checkDrawing}
                            disabled={!boundStellariumReference}
                            title="После проверки линии нельзя будет изменить"
                        >
                            Проверить
                        </button>
                    </div>

                    {evaluation && (
                        <div className={[
                            'skychart-evaluation',
                            evaluation.isPerfect
                                ? 'skychart-evaluation--perfect'
                                : '',
                        ].filter(Boolean).join(' ')}>
                            <strong>
                                {evaluation.isPerfect
                                    ? 'Все видимые созвездия распознаны'
                                    : `Оценка: ${evaluation.scorePercent}%`}
                            </strong>
                            <span>
                                Правильных созвездий: {' '}
                                {evaluation.correctConstellationCount}
                                {' / '}
                                {evaluation.checkedConstellationCount}
                            </span>
                            <span>
                                Неправильных: {evaluation.incorrectConstellationCount}
                            </span>
                            <span>
                                Лишних линий: {evaluation.extraLineCount}
                            </span>
                            <span>
                                Не дорисовано: {evaluation.missingLineCount}
                            </span>
                        </div>
                    )}
                </div>
            )
        }

        if (
            activeTask.kind === 'orientation'
            && activeAnswer.kind === 'orientation'
        ) {
            return (
                <div className="skychart-task-panel">
                    <strong>Определите параметры карты</strong>
                    <label className="skychart-field">
                        <span>Широта, °</span>
                        <input
                            type="number"
                            min="-90"
                            max="90"
                            step="0.1"
                            value={activeAnswer.latitudeDeg ?? ''}
                            onChange={(event) => updateOrientation({
                                latitudeDeg: event.target.value === ''
                                    ? null
                                    : Number(event.target.value),
                            })}
                        />
                    </label>
                    <label className="skychart-field">
                        <span>Звёздное время, ч</span>
                        <input
                            type="number"
                            min="0"
                            max="24"
                            step="0.1"
                            value={activeAnswer.siderealTimeHours ?? ''}
                            onChange={(event) => updateOrientation({
                                siderealTimeHours: event.target.value === ''
                                    ? null
                                    : Number(event.target.value),
                            })}
                        />
                    </label>
                </div>
            )
        }

        return null
    }

    return (
        <section className="nabla-content-page">
            <div className="nabla-intro">
                <h2>Скайчарты</h2>
            </div>

            <div className="skychart-workspace">
                <aside className="skychart-controls">
                    <button
                        type="button"
                        className="skychart-generator-toggle"
                        onClick={() => setGeneratorOpen((open) => !open)}
                    >
                        {generatorOpen
                            ? 'Скрыть параметры генератора'
                            : 'Параметры генератора'}
                    </button>

                    {generatorOpen && (
                        <div className="skychart-generator-settings">
                            <h3>Параметры карты</h3>

                            <div className="skychart-mode-switch">
                                <button
                                    type="button"
                                    className={
                                        draftParameters.mode === 'visible-hemisphere'
                                            ? 'skychart-mode-button skychart-mode-button--active'
                                            : 'skychart-mode-button'
                                    }
                                    onClick={() => changeMode('visible-hemisphere')}
                                >
                                    Полушарие
                                </button>
                                <button
                                    type="button"
                                    className={
                                        draftParameters.mode === 'equatorial-field'
                                            ? 'skychart-mode-button skychart-mode-button--active'
                                            : 'skychart-mode-button'
                                    }
                                    onClick={() => changeMode('equatorial-field')}
                                >
                                    Участок неба
                                </button>
                            </div>

                            {draftParameters.mode === 'visible-hemisphere' ? (
                                <>
                                    <label className="skychart-field">
                                        <span>Широта, °</span>
                                        <input
                                            type="number"
                                            min="-90"
                                            max="90"
                                            step="0.1"
                                            value={draftParameters.latitudeDeg}
                                            onChange={(event) => setDraftParameters({
                                                ...draftParameters,
                                                latitudeDeg: inputNumber(event),
                                            })}
                                        />
                                    </label>
                                    <label className="skychart-field">
                                        <span>Звёздное время, ч</span>
                                        <input
                                            type="number"
                                            min="0"
                                            max="24"
                                            step="0.1"
                                            value={draftParameters.siderealTimeHours}
                                            onChange={(event) => setDraftParameters({
                                                ...draftParameters,
                                                siderealTimeHours: inputNumber(event),
                                            })}
                                        />
                                    </label>
                                </>
                            ) : (
                                <>
                                    <label className="skychart-field">
                                        <span>Прямое восхождение центра, ч</span>
                                        <input
                                            type="number"
                                            min="0"
                                            max="24"
                                            step="0.1"
                                            value={draftParameters.centerRaHours}
                                            onChange={(event) => setDraftParameters({
                                                ...draftParameters,
                                                centerRaHours: inputNumber(event),
                                            })}
                                        />
                                    </label>
                                    <label className="skychart-field">
                                        <span>Склонение центра, °</span>
                                        <input
                                            type="number"
                                            min="-90"
                                            max="90"
                                            step="0.1"
                                            value={draftParameters.centerDecDeg}
                                            onChange={(event) => setDraftParameters({
                                                ...draftParameters,
                                                centerDecDeg: inputNumber(event),
                                            })}
                                        />
                                    </label>
                                    <label className="skychart-field">
                                        <span>Угловой диаметр карты, °</span>
                                        <input
                                            type="number"
                                            min="2"
                                            max="180"
                                            step="1"
                                            value={draftParameters.angularDiameterDeg}
                                            onChange={(event) => setDraftParameters({
                                                ...draftParameters,
                                                angularDiameterDeg: inputNumber(event),
                                            })}
                                        />
                                    </label>
                                    <label className="skychart-field">
                                        <span>Поворот карты, °</span>
                                        <input
                                            type="number"
                                            min="-180"
                                            max="180"
                                            step="1"
                                            value={draftParameters.rotationDeg}
                                            onChange={(event) => setDraftParameters({
                                                ...draftParameters,
                                                rotationDeg: inputNumber(event),
                                            })}
                                        />
                                    </label>
                                </>
                            )}

                            <label className="skychart-field">
                                <span>Предельная звёздная величина</span>
                                <input
                                    type="number"
                                    min="-2"
                                    max="8"
                                    step="0.1"
                                    value={draftParameters.limitingMagnitude}
                                    onChange={(event) => updateLimitingMagnitude(
                                        inputNumber(event),
                                    )}
                                />
                            </label>

                            <div className="skychart-control-actions">
                                <button
                                    className="button button-primary"
                                    type="button"
                                    onClick={generateFromCurrentParameters}
                                    disabled={!boundStellariumReference}
                                >
                                    Построить карту и задания
                                </button>
                                <button
                                    className="button button-secondary"
                                    type="button"
                                    onClick={generateRandomChart}
                                    disabled={!boundStellariumReference}
                                >
                                    Случайная карта и задания
                                </button>
                            </div>

                            {!boundStellariumReference && (
                                <p className="skychart-lock-note">
                                    {catalogError || stellariumError
                                        ? 'Данные для карты не загрузились.'
                                        : 'Загружаем каталог и эталон…'}
                                </p>
                            )}
                        </div>
                    )}

                    {session && (
                        <>
                            <div className="skychart-task-switcher">
                                {session.exercise.tasks.map((task, index) => (
                                    <button
                                        type="button"
                                        key={task.id}
                                        className={
                                            task.id === session.activeTaskId
                                                ? 'skychart-task-button skychart-task-button--active'
                                                : 'skychart-task-button'
                                        }
                                        onClick={() => activateExerciseTask(task)}
                                    >
                                        <span>{index + 1}</span>
                                        <span>
                                            {SKY_CHART_TASK_TITLES[task.kind]}
                                        </span>
                                    </button>
                                ))}
                            </div>

                            {activeTaskLocked && (
                                <p className="skychart-lock-note">
                                    {exerciseChecked
                                        ? 'Упражнение проверено, ответы зафиксированы.'
                                        : 'Задание проверено, ответ зафиксирован.'}
                                    {' '}
                                    Чтобы решать заново, постройте новую карту.
                                </p>
                            )}

                            <fieldset
                                className="skychart-task-fieldset"
                                disabled={activeTaskLocked}
                            >
                                {renderTaskPanel()}
                            </fieldset>

                            <div className="skychart-global-check">
                                {exerciseChecked ? (
                                    <button
                                        type="button"
                                        className="button button-secondary"
                                        onClick={() => setGeneratorOpen(true)}
                                        disabled={generatorOpen}
                                    >
                                        Новая карта и задания
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        className="button button-primary"
                                        onClick={checkAllAnswers}
                                        disabled={!boundStellariumReference}
                                        title="После проверки ответы нельзя будет изменить"
                                    >
                                        Проверить все ответы
                                    </button>
                                )}

                                {exerciseEvaluation && (
                                    <div className="skychart-global-result">
                                        <strong>
                                            Общий результат: {' '}
                                            {exerciseEvaluation.scorePercent}%
                                        </strong>

                                        {exerciseEvaluation.tasks.map(
                                            (taskEvaluation) => (
                                                <div
                                                    className="skychart-global-result-row"
                                                    key={taskEvaluation.taskId}
                                                >
                                                    <div>
                                                        <span>
                                                            {taskEvaluation.title}
                                                        </span>
                                                        <small>
                                                            {taskEvaluation.details.join(' · ')}
                                                        </small>
                                                    </div>
                                                    <strong>
                                                        {taskEvaluation.scorePercent}%
                                                    </strong>
                                                </div>
                                            ),
                                        )}
                                    </div>
                                )}
                            </div>

                            <div className="skychart-current-values">
                                <span>
                                    Seed
                                    <strong>{session.exercise.seed}</strong>
                                </span>
                                <span>
                                    Звёзд на карте
                                    <strong>{projectedStars.length}</strong>
                                </span>
                                <span>
                                    Кликабельных звёзд
                                    <strong>{selectableStars.length}</strong>
                                </span>
                                <span>
                                    Сохранение
                                    <strong>автоматически</strong>
                                </span>
                            </div>
                        </>
                    )}
                </aside>

                <div className="skychart-preview">
                    {catalogError || stellariumError || boundariesError ? (
                        <div className="skychart-message skychart-message--error">
                            {catalogError ?? stellariumError ?? boundariesError}
                        </div>
                    ) : (
                        chartCatalog.length === 0
                        || !boundStellariumReference
                        || constellationBoundaries.length === 0
                        || !session
                    ) ? (
                        <div className="skychart-message">
                            Загружаем каталог, эталон и задания…
                        </div>
                    ) : (
                        <>
                            <SkyChartSvg
                                key={
                                    `${session.exercise.id}:`
                                    + (activeChart?.id ?? '')
                                }
                                stars={projectedStars}
                                selectableStars={selectableStars}
                                lines={lines}
                                linesActive={
                                    activeTask?.kind === 'asterisms'
                                }
                                selectedStarId={selectedStarId}
                                onStarSelect={handleStarSelect}
                                starSelectionEnabled={starSelectionEnabled}
                                preferredStarIds={
                                    activeTask?.kind === 'asterisms'
                                        ? requiredAsterismStarIds
                                        : undefined
                                }
                                pointSelectionEnabled={pointSelectionEnabled}
                                onChartPointSelect={handleChartPointSelect}
                                markers={answerMarkers}
                                eraseMode={chartEraseMode}
                                markerEraseEnabled={markerEraseEnabled}
                                onMarkerErase={handleMarkerErase}
                                onLineErase={handleLineErase}
                                correctLineIds={
                                    activeTask?.kind === 'asterisms'
                                        ? evaluation?.correctLineIds
                                        : undefined
                                }
                                extraLineIds={
                                    activeTask?.kind === 'asterisms'
                                        ? evaluation?.extraLineIds
                                        : undefined
                                }
                                missingLines={
                                    activeTask?.kind === 'asterisms'
                                        ? evaluation?.missingLines
                                        : []
                                }
                                constellationHighlights={
                                    activeTask?.kind === 'asterisms'
                                        ? constellationHighlights
                                        : []
                                }
                            />
                            <p className="skychart-hint">
                                Переключайте задания слева. Всё уже нанесённое остаётся
                                на общей карте: активный слой показывается полностью,
                                остальные — полупрозрачно. Ластик удаляет только
                                отметки текущего задания и не меняет ответ на
                                «нет на карте».
                            </p>
                        </>
                    )}
                </div>
            </div>
        </section>
    )
}

export default SkyChartsPage
