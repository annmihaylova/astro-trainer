import './skycharts.css'
import './skycharts-exercise.css'

import { useMemo, useState } from 'react'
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
    TaskItemCorrection,
    TaskItemMark,
} from '../../features/skycharts/TaskItemResult'
import {
    normalizeConstellationId,
    projectEvaluatedConstellationBoundaries,
} from '../../features/skycharts/constellationBoundaries'
import type {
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
    taskItemEvaluations,
} from '../../features/skycharts/exerciseEvaluation'
import type {
    SkyChartExerciseEvaluationResult,
} from '../../features/skycharts/exerciseEvaluation'
import {
    isTaskLocked,
    SKY_CHART_TASK_TITLES,
} from '../../features/skycharts/exercise'
import type {
    ChartPoint,
    OrientationAnswer,
    ReferencePointId,
    SkyChartExerciseTask,
    StarMarkerAnswer,
} from '../../features/skycharts/exercise'
import {
    BOUNDARY_CROSSING_GROUPS,
    REFERENCE_POINT_LABELS,
    REFERENCE_POINT_NAMES,
} from '../../features/skycharts/exerciseLabels'
import {
    buildNamedCatalogStarIds,
    chooseSelectableStars,
} from '../../features/skycharts/selectableStars'
import type {
    ProjectedStar,
    SkyChartLine,
    SkyChartMode,
    SkyChartParameters,
} from '../../features/skycharts/types'
import { useLanguage } from '../../i18n/language'
import { defineText } from '../../i18n/text'
import AsterismPanel from './skycharts/AsterismPanel'
import ExerciseResults from './skycharts/ExerciseResults'
import GeneratorForm from './skycharts/GeneratorForm'
import OrientationPanel from './skycharts/OrientationPanel'
import PointTargetList from './skycharts/PointTargetList'
import PrintVariantPanel from './skycharts/PrintVariantPanel'
import ResultSaveNotice from './skycharts/ResultSaveNotice'
import ToolSwitch from './skycharts/ToolSwitch'
import {
    defaultPointTargetId,
    isPointTargetValid,
    newMarkerId,
    patchStarMarker,
    toggleMessierAbsent,
    toggleReferenceAbsent,
    toggleStarAbsent,
    upsertBoundaryMarker,
    upsertMessierMarker,
    upsertReferenceMarker,
    withoutMarker,
} from './skycharts/answerUpdates'
import type { StarMarkerPatch } from './skycharts/answerUpdates'
import {
    DEFAULT_FIELD_PARAMETERS,
    DEFAULT_VISIBLE_PARAMETERS,
    normalizeParameters,
    randomGenerationMode,
    randomParameters,
} from './skycharts/chartParameters'
import { useSkyChartData } from './skycharts/useSkyChartData'
import { useSkyChartResultSave } from './skycharts/useSkyChartResultSave'
import {
    activeChartOf,
    firstChartParameters,
    useSkyChartSession,
} from './skycharts/useSkyChartSession'

const text = defineText({
    ru: {
        title: 'Скайчарты',
        mark: 'Отметка',
        referenceHint: 'Выберите точку и отметьте её на карте',
        referenceEraseHint: 'Нажмите или проведите по отметке, которую хотите стереть',
        boundaryHint: 'Выберите линию и поставьте две точки на границе карты',
        boundaryEraseHint: 'Нажмите или проведите по точке, которую хотите стереть',
        pairOrder: 'Порядок двух точек в паре не учитывается.',
        messierHint: 'Выберите объект и отметьте его положение треугольником',
        messierEraseHint: 'Нажмите или проведите по объекту, который хотите стереть',
        hideGenerator: 'Скрыть параметры генератора',
        showGenerator: 'Параметры генератора',
        exerciseLocked: 'Упражнение проверено, ответы зафиксированы.',
        taskLocked: 'Задание проверено, ответ зафиксирован.',
        tryAgain: 'Чтобы решать заново, постройте новую карту.',
        loading: 'Загружаем каталог, эталон и задания…',
        hint: 'Переключайте задания слева. Всё уже нанесённое остаётся '
            + 'на общей карте: активный слой показывается полностью, '
            + 'остальные полупрозрачно. Ластик удаляет только '
            + 'отметки текущего задания и не меняет ответ на '
            + '«нет на карте».',
    },
    en: {
        title: 'Sky charts',
        mark: 'Mark',
        referenceHint: 'Choose a point and mark it on the chart',
        referenceEraseHint: 'Click or swipe over the mark you want to erase',
        boundaryHint: 'Choose a line and place two points on the chart boundary',
        boundaryEraseHint: 'Click or swipe over the point you want to erase',
        pairOrder: 'The order of the two points in a pair does not matter.',
        messierHint: 'Choose an object and mark its position with a triangle',
        messierEraseHint: 'Click or swipe over the object you want to erase',
        hideGenerator: 'Hide generator settings',
        showGenerator: 'Generator settings',
        exerciseLocked: 'The exercise has been checked and the answers are locked.',
        taskLocked: 'The task has been checked and the answer is locked.',
        tryAgain: 'To solve it again, build a new chart.',
        loading: 'Loading the catalog, reference data and tasks…',
        hint: 'Switch between tasks on the left. Everything you have already '
            + 'drawn stays on the shared chart: the active layer is shown in '
            + 'full and the others are semi-transparent. The eraser removes '
            + 'only the marks of the current task and does not change '
            + '“Not on the chart” answers.',
    },
})

const EMPTY_LINES: readonly SkyChartLine[] = []
const EMPTY_STAR_IDS: ReadonlySet<string> = new Set<string>()

function SkyChartsPage() {
    const language = useLanguage()
    const t = text[language]
    const {
        session,
        ensureInitialSession,
        startExercise,
        updateTaskAnswer,
        activateTask,
        lockTask,
        markChecked,
        markResultSaved,
    } = useSkyChartSession()
    const {
        boundReference,
        catalogError,
        stellariumError,
        constellationBoundaries,
        boundariesError,
    } = useSkyChartData(ensureInitialSession)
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

    const chartCatalog = useMemo(
        () => boundReference?.catalog ?? [],
        [boundReference],
    )
    const requiredAsterismStarIds = useMemo(
        () => boundReference?.requiredStarIds ?? EMPTY_STAR_IDS,
        [boundReference],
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
        if (!session?.checkedAt || !boundReference) {
            return null
        }

        return evaluateSkyChartExercise(
            session,
            chartCatalog,
            boundReference.constellations,
            language,
        )
    }, [boundReference, chartCatalog, language, session])

    // Итог проверки сохраняется в аккаунт для истории в профиле.
    const resultSave = useSkyChartResultSave(
        session,
        exerciseEvaluation,
        markResultSaved,
    )

    // Отметки ✓ / ½ / ✗ у строк списка активного задания.
    const activeTaskResults = useMemo(
        () => taskItemEvaluations(exerciseEvaluation, activeTask?.id),
        [activeTask?.id, exerciseEvaluation],
    )

    const evaluation = useMemo<SkyChartEvaluation | null>(() => {
        if (exerciseEvaluation) {
            return exerciseEvaluation.asterismEvaluation
        }

        if (!asterismLocked || !boundReference) {
            return null
        }

        return evaluateSkyChart(
            projectedStars,
            boundReference.constellations,
            lines,
        )
    }, [
        asterismLocked,
        boundReference,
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

    const answerMarkers = useMemo(() => (
        session && activeTask
            ? buildSkyChartAnswerMarkers({
                session,
                activeTask,
                projectedStarsById,
                starDeckById,
                language,
                markerStatuses: exerciseEvaluation?.markerStatuses,
            })
            : []
    ), [
        activeTask,
        exerciseEvaluation,
        language,
        projectedStarsById,
        session,
        starDeckById,
    ])

    function resetTaskUiState(task: SkyChartExerciseTask | null) {
        setSelectedStarId(null)
        setEraseMode(false)
        setEditingStarMarkerId(null)
        setSelectedPointTargetId(defaultPointTargetId(task))
    }

    function startNewExercise(
        parameters: SkyChartParameters,
        random: boolean,
    ) {
        if (!boundReference) {
            return
        }

        const firstTask = startExercise(
            boundReference,
            parameters,
            random ? randomGenerationMode(parameters) : 'manual',
        )

        setDraftParameters(parameters)
        resetTaskUiState(firstTask)
        setGeneratorOpen(false)
    }

    function changeMode(mode: SkyChartMode) {
        setDraftParameters(
            mode === 'visible-hemisphere'
                ? DEFAULT_VISIBLE_PARAMETERS
                : DEFAULT_FIELD_PARAMETERS,
        )
    }

    function activateExerciseTask(task: SkyChartExerciseTask) {
        if (!session || task.id === session.activeTaskId) {
            return
        }

        activateTask(task.id)
        resetTaskUiState(task)
    }

    function activateTaskById(taskId: string) {
        const task = session?.exercise.tasks.find(
            (currentTask) => currentTask.id === taskId,
        )

        if (task) {
            activateExerciseTask(task)
        }
    }

    function selectPointTarget(targetId: string) {
        setSelectedPointTargetId(targetId)
        setEraseMode(false)
    }

    function enableEraser() {
        setEraseMode(true)
        setSelectedStarId(null)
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
            const lineId = buildSkyChartLineId(startStarId, star.id)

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

    function resetDrawing() {
        updateAsterismLines(() => [])
        setSelectedStarId(null)
    }

    // Проверка астеризмов показывает эталонные линии, поэтому
    // после неё задание блокируется до нового упражнения.
    function checkDrawing() {
        if (!boundReference || !asterismTask) {
            return
        }

        lockTask(asterismTask.id)
        setSelectedStarId(null)
        setEraseMode(false)
    }

    function checkAllAnswers() {
        if (!session || !boundReference || session.checkedAt) {
            return
        }

        markChecked()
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

    function handleReferenceAbsentToggle(pointId: ReferencePointId) {
        if (activeTask?.kind !== 'reference-points') {
            return
        }

        updateTaskAnswer(activeTask.id, 'reference-points', (answer) => (
            toggleReferenceAbsent(answer, pointId)
        ))
    }

    function handleMessierAbsentToggle(messierNumber: number) {
        if (activeTask?.kind !== 'messier') {
            return
        }

        updateTaskAnswer(activeTask.id, 'messier', (answer) => (
            toggleMessierAbsent(answer, messierNumber)
        ))
    }

    function handleStarAbsentToggle(starId: string) {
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

        updateTaskAnswer(activeTask.id, 'stars', (answer) => (
            toggleStarAbsent(answer, starId)
        ))

        if (
            !isAbsent
            && markerForStar?.id === editingStarMarkerId
        ) {
            setEditingStarMarkerId(null)
            setSelectedStarId(null)
        }
    }

    function updateEditingStarMarker(patch: StarMarkerPatch) {
        if (
            activeTask?.kind !== 'stars'
            || !editingStarMarkerId
        ) {
            return
        }

        const markerId = editingStarMarkerId

        updateTaskAnswer(activeTask.id, 'stars', (answer) => (
            patchStarMarker(answer, markerId, patch)
        ))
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

    function renderPointTaskHeader(drawHint: string, eraseHint: string) {
        return (
            <>
                <strong>{eraseMode ? eraseHint : drawHint}</strong>
                <ToolSwitch
                    eraseMode={eraseMode}
                    drawLabel={t.mark}
                    onDraw={() => setEraseMode(false)}
                    onErase={enableEraser}
                />
            </>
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
                    {renderPointTaskHeader(
                        t.referenceHint,
                        t.referenceEraseHint,
                    )}
                    <PointTargetList
                        targets={activeTask.pointIds.map((pointId) => ({
                            id: pointId,
                            labels: [
                                REFERENCE_POINT_LABELS[pointId],
                                REFERENCE_POINT_NAMES[language][pointId],
                            ],
                            marked: activeAnswer.markers.some(
                                (marker) => marker.targetId === pointId,
                            ),
                            absent: activeAnswer.absentPointIds.includes(
                                pointId,
                            ),
                        }))}
                        activeTargetId={activePointTargetId}
                        results={activeTaskResults}
                        onSelect={selectPointTarget}
                        onToggleAbsent={(pointId) => (
                            handleReferenceAbsentToggle(
                                pointId as ReferencePointId,
                            )
                        )}
                    />
                </div>
            )
        }

        if (
            activeTask.kind === 'boundary-crossings'
            && activeAnswer.kind === 'boundary-crossings'
        ) {
            return (
                <div className="skychart-task-panel">
                    {renderPointTaskHeader(
                        t.boundaryHint,
                        t.boundaryEraseHint,
                    )}
                    <div className="skychart-simple-target-grid">
                        {BOUNDARY_CROSSING_GROUPS.map((group) => {
                            const markedCount = group.targetIds.filter(
                                (targetId) => activeAnswer.markers.some(
                                    (marker) => marker.targetId === targetId,
                                ),
                            ).length
                            const result = activeTaskResults?.get(group.id)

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
                                    onClick={() => selectPointTarget(group.id)}
                                >
                                    <span>{group.label}</span>
                                    <span className="skychart-target-count">
                                        {markedCount} / 2
                                        {result && (
                                            <TaskItemMark status={result.status} />
                                        )}
                                    </span>
                                    <TaskItemCorrection item={result} />
                                </button>
                            )
                        })}
                    </div>
                    <p className="skychart-task-note">
                        {t.pairOrder}
                    </p>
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
                    results={activeTaskResults}
                    onEditMarker={(marker) => {
                        setEditingStarMarkerId(marker.id)
                        setSelectedStarId(marker.catalogStarId)
                    }}
                    onToggleAbsent={handleStarAbsentToggle}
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
                    {renderPointTaskHeader(
                        t.messierHint,
                        t.messierEraseHint,
                    )}
                    <PointTargetList
                        targets={activeTask.messierNumbers.map((number) => ({
                            id: String(number),
                            labels: [`M${number}`],
                            marked: activeAnswer.markers.some(
                                (marker) => marker.messierNumber === number,
                            ),
                            absent: activeAnswer.absentMessierNumbers.includes(
                                number,
                            ),
                        }))}
                        activeTargetId={activePointTargetId}
                        results={activeTaskResults}
                        onSelect={selectPointTarget}
                        onToggleAbsent={(targetId) => (
                            handleMessierAbsentToggle(Number(targetId))
                        )}
                    />
                </div>
            )
        }

        if (
            activeTask.kind === 'asterisms'
            && activeAnswer.kind === 'asterisms'
        ) {
            return (
                <AsterismPanel
                    eraseMode={eraseMode}
                    hasSelectedStar={Boolean(selectedStarId)}
                    lineCount={lines.length}
                    continuousDrawing={continuousDrawing}
                    canCheck={Boolean(boundReference)}
                    evaluation={evaluation}
                    onDraw={() => setEraseMode(false)}
                    onErase={enableEraser}
                    onContinuousDrawingChange={setContinuousDrawing}
                    onUndo={undoLastLine}
                    onFinishChain={() => setSelectedStarId(null)}
                    onReset={resetDrawing}
                    onCheck={checkDrawing}
                />
            )
        }

        if (
            activeTask.kind === 'orientation'
            && activeAnswer.kind === 'orientation'
        ) {
            return (
                <OrientationPanel
                    answer={activeAnswer}
                    results={activeTaskResults}
                    onChange={updateOrientation}
                />
            )
        }

        return null
    }

    return (
        <section className="nabla-content-page">
            <div className="nabla-intro">
                <h2>{t.title}</h2>
            </div>

            <div className="skychart-workspace">
                <aside className="skychart-controls">
                    <button
                        type="button"
                        className="btn skychart-generator-toggle"
                        aria-expanded={generatorOpen}
                        onClick={() => setGeneratorOpen((open) => !open)}
                    >
                        {generatorOpen
                            ? t.hideGenerator
                            : t.showGenerator}
                    </button>

                    {generatorOpen && (
                        <GeneratorForm
                            parameters={draftParameters}
                            onParametersChange={setDraftParameters}
                            onModeChange={changeMode}
                            onGenerate={() => startNewExercise(
                                normalizeParameters(draftParameters),
                                false,
                            )}
                            onGenerateRandom={() => startNewExercise(
                                randomParameters(draftParameters),
                                true,
                            )}
                            dataReady={Boolean(boundReference)}
                            dataFailed={Boolean(catalogError || stellariumError)}
                        />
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
                                            {SKY_CHART_TASK_TITLES[language][task.kind]}
                                        </span>
                                    </button>
                                ))}
                            </div>

                            {activeTaskLocked && (
                                <p className="skychart-lock-note">
                                    {exerciseChecked
                                        ? t.exerciseLocked
                                        : t.taskLocked}
                                    {' '}
                                    {t.tryAgain}
                                </p>
                            )}

                            <fieldset
                                className="skychart-task-fieldset"
                                disabled={activeTaskLocked}
                            >
                                {renderTaskPanel()}
                            </fieldset>

                            <ExerciseResults
                                checked={exerciseChecked}
                                canCheck={Boolean(boundReference)}
                                generatorOpen={generatorOpen}
                                evaluation={exerciseEvaluation}
                                activeTaskId={session.activeTaskId}
                                onCheckAll={checkAllAnswers}
                                onOpenGenerator={() => setGeneratorOpen(true)}
                                onSelectTask={activateTaskById}
                            />
                            <ResultSaveNotice {...resultSave} />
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
                        || !boundReference
                        || constellationBoundaries.length === 0
                        || !session
                    ) ? (
                        <div className="skychart-message">
                            {t.loading}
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
                                        : undefined
                                }
                                constellationHighlights={
                                    activeTask?.kind === 'asterisms'
                                        ? constellationHighlights
                                        : undefined
                                }
                            />
                            <p className="skychart-hint">
                                {t.hint}
                            </p>
                        </>
                    )}

                    <PrintVariantPanel reference={boundReference} />
                </div>
            </div>
        </section>
    )
}

export default SkyChartsPage
