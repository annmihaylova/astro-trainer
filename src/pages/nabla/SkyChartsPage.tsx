import './skycharts.css'
import './skycharts-exercise.css'

import { ListChecks, MapPlus, SlidersHorizontal } from 'lucide-react'
import {
    Fragment,
    useEffect,
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
} from 'react'
import BarButton from '../../components/BarButton'
import ConfirmDialog from '../../components/ConfirmDialog'
import type { Question } from '../../components/ConfirmDialog'
import FullScreen from '../../components/FullScreen'
import { stars as starDeck } from '../../data/stars'
import SkyChartSvg from '../../features/skycharts/SkyChartSvg'
import type {
    SkyChartHandle,
    SkyChartMarker,
    SkyChartPlace,
    SkyChartPlacing,
} from '../../features/skycharts/SkyChartSvg'
import {
    buildSkyChartAnswerMarkers,
} from '../../features/skycharts/answerLayers'
import { isDesignationComplete } from '../../features/skycharts/bayer'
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
    OrientationAnswer,
    SkyChartExerciseTask,
    SkyChartTaskAnswer,
} from '../../features/skycharts/exercise'
import {
    buildNamedCatalogStarIds,
    chooseSelectableStars,
} from '../../features/skycharts/selectableStars'
import type {
    EvaluatedConstellation,
} from '../../features/skycharts/evaluateSkyChart'
import type {
    BoundStellariumReference,
} from '../../features/skycharts/stellariumReference'
import type {
    ProjectedStar,
    SkyChartLine,
    SkyChartParameters,
} from '../../features/skycharts/types'
import { useKeyboardInset } from '../../hooks/useKeyboardInset'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { useLanguage } from '../../i18n/language'
import LoadError from '../../components/LoadError'
import { defineText } from '../../i18n/text'
import { rememberTraining } from '../../progress/lastTraining'
import { describeSkyChart } from '../../progress/skyChartResults'
import {
    moveMarker,
    changeStarDesignation,
    placeTarget,
    toggleTargetAbsent,
    withoutMarker,
    withoutTarget,
} from './skycharts/answerUpdates'
import type { PointAnswer } from './skycharts/answerUpdates'
import AsterismResult from './skycharts/AsterismResult'
import BayerFields from './skycharts/BayerFields'
import ComplaintDialog from './skycharts/ComplaintDialog'
import {
    DEFAULT_VISIBLE_PARAMETERS,
    normalizeParameters,
    randomGenerationMode,
    randomParameters,
} from './skycharts/chartParameters'
import ChartTools from './skycharts/ChartTools'
import CheckBar from './skycharts/CheckBar'
import ChartLookDialog from './skycharts/ChartLookDialog'
import NewChartDialog from './skycharts/NewChartDialog'
import OrientationPanel from './skycharts/OrientationPanel'
import {
    buildPointTargets,
    isPointAnswer,
    isTargetDone,
    nextTargetId,
    targetStyle,
} from './skycharts/pointTargets'
import PrintVariantDialog from './skycharts/PrintVariantDialog'
import ResultSaveNotice from './skycharts/ResultSaveNotice'
import TargetPicker from './skycharts/TargetPicker'
import { countAnswered } from './skycharts/taskProgress'
import { useChartSky } from './skycharts/useChartSky'
import { usePrintVariant } from './skycharts/usePrintVariant'
import { useSkyChartData } from './skycharts/useSkyChartData'
import { useSkyChartResultSave } from './skycharts/useSkyChartResultSave'
import {
    activeChartOf,
    useSkyChartSession,
} from './skycharts/useSkyChartSession'

const text = defineText({
    ru: {
        title: 'Скайчарты',
        askNewChart: {
            title: 'Построить новую карту?',
            note: 'Ответы на этой карте пропадут.',
            action: 'Построить',
        },
        askCheckAll: {
            title: 'Проверить всё?',
            note: 'Есть задания без ответа.',
            action: 'Проверить',
        },
        tasks: 'Задания',
        newChart: 'Новая карта',
        settings: 'Настройки',
        started: 'начато',
        loading: 'Загрузка…',
        loadFailed: 'Карта не загрузилась.',
    },
    en: {
        title: 'Sky charts',
        askNewChart: {
            title: 'Build a new chart?',
            note: 'The answers on this one will be lost.',
            action: 'Build',
        },
        askCheckAll: {
            title: 'Check everything?',
            note: 'Some tasks have no answer.',
            action: 'Check',
        },
        tasks: 'Tasks',
        newChart: 'New chart',
        settings: 'Settings',
        started: 'started',
        loading: 'Loading…',
        loadFailed: 'The chart did not load.',
    },
})

const EMPTY_LINES: readonly SkyChartLine[] = []
const EMPTY_STAR_IDS: ReadonlySet<string> = new Set<string>()
// столько линий принимает сервер
const MAX_COMPLAINT_LINES = 200
const MAX_UNDO_STEPS = 100
const ACTIVE_TASK_ID = 'skychart-active-task'

// Палец закрывает место под собой: отметка идёт чуть выше.
const FINGER_LIFT_PX = 44

type AnswerHistory = {
    exerciseId: string
    // Ответы до каждого изменения, последний — в конце.
    steps: readonly {
        taskId: string
        answer: SkyChartTaskAnswer
        // пункт, который меняли: после отмены он снова текущий
        targetId: string | null
        // звезда, у которой набирали обозначение: весь набор — один шаг
        designatedStarId?: string
    }[]
}

// Баллы с половинками: 8, 2.5.
function formatScore(value: number) {
    return String(Math.round(value * 100) / 100)
}

function SkyChartsPage() {
    const language = useLanguage()
    const t = text[language]
    const {
        session,
        ensureInitialSession,
        startExercise,
        updateTaskAnswer,
        replaceAnswer,
        activateTask,
        checkTasks,
        markResultSaved,
    } = useSkyChartSession()
    const {
        boundReference,
        constellationBoundaries,
        hasFailed,
    } = useSkyChartData(ensureInitialSession)
    const [selectedStarId, setSelectedStarId] = useState<string | null>(null)
    const [eraseMode, setEraseMode] = useState(false)
    const [history, setHistory] = useState<AnswerHistory | null>(null)
    const [showReference, setShowReference] = useState(true)
    // null — пункт выбирается сам: первый, на который нет ответа.
    const [selectedTargetId, setSelectedTargetId] = (
        useState<string | null>(null)
    )
    const [openDialog, setOpenDialog] = (
        useState<'newChart' | 'look' | 'print' | null>(null)
    )
    const [question, setQuestion] = useState<
        Question & { onConfirm: () => void } | null
    >(null)
    const print = usePrintVariant(boundReference)
    // Панель заданий можно убрать, чтобы осталась одна карта.
    const [isPanelOpen, setIsPanelOpen] = useState(true)
    // На телефоне задания — строка вкладок, а не список.
    const isCompact = useMediaQuery('(max-width: 920px)')
    const keyboardInset = useKeyboardInset()
    // созвездия, о которых уже написали авторам
    const [sentComplaints, setSentComplaints] =
        useState<ReadonlySet<string>>(new Set())
    const [disputed, setDisputed] =
        useState<EvaluatedConstellation | null>(null)
    const chartRef = useRef<SkyChartHandle | null>(null)
    const scrollRef = useRef<HTMLDivElement | null>(null)
    const activeTaskButtonRef = useRef<HTMLButtonElement | null>(null)

    useEffect(() => rememberTraining('skycharts'), [])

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

    // Без этих звёзд задания не решить: на настоящем небе они
    // тускнеют, но не пропадают.
    const requiredStarIds = useMemo(
        () => new Set([...requiredAsterismStarIds, ...namedCatalogStarIds]),
        [namedCatalogStarIds, requiredAsterismStarIds],
    )
    const chartSky = useChartSky(
        session?.exercise.id,
        chartParameters,
        projectedStars,
        requiredStarIds,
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

    // Результат проверки выводится из сессии, поэтому он
    // восстанавливается и после перезагрузки страницы. Считается
    // всё сразу, а показываются только проверенные задания.
    const hasCheckedTasks = exerciseChecked
        || Boolean(session?.lockedTaskIds?.length)
    const exerciseEvaluation = useMemo<
        SkyChartExerciseEvaluationResult | null
    >(() => {
        if (!session || !hasCheckedTasks || !boundReference) {
            return null
        }

        return evaluateSkyChartExercise(
            session,
            chartCatalog,
            boundReference.constellations,
            language,
        )
    }, [boundReference, chartCatalog, hasCheckedTasks, language, session])

    // Итог проверки сохраняется в аккаунт для истории в профиле.
    const resultSave = useSkyChartResultSave(
        session,
        exerciseEvaluation,
        markResultSaved,
    )

    const activeTaskResults = useMemo(
        () => (activeTaskLocked
            ? taskItemEvaluations(exerciseEvaluation, activeTask?.id)
            : null),
        [activeTask?.id, activeTaskLocked, exerciseEvaluation],
    )

    const evaluation = asterismLocked
        ? exerciseEvaluation?.asterismEvaluation ?? null
        : null

    const pointTargets = useMemo(
        () => buildPointTargets(
            activeTask,
            activeAnswer,
            starDeckById,
            language,
        ),
        [activeAnswer, activeTask, language, starDeckById],
    )
    const selectedTarget = pointTargets.find(
        ({ id }) => id === selectedTargetId,
    )
    // После проверки сначала показываем ошибку.
    const automaticTargetId = activeTaskResults
        ? (pointTargets.find(({ id }) => (
            activeTaskResults.get(id)?.status !== 'correct'
        )) ?? pointTargets[0])?.id
        : pointTargets.find((target) => !isTargetDone(target))?.id
    const activeTarget = selectedTarget
        ?? pointTargets.find(({ id }) => id === automaticTargetId)
        ?? null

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

    function resetTaskUiState() {
        setSelectedStarId(null)
        setEraseMode(false)
        setShowReference(true)
        setSelectedTargetId(null)
    }

    function startNewExercise(
        parameters: SkyChartParameters,
        random: boolean,
    ) {
        const hasAnswers = session?.exercise.tasks.some((task) => (
            countAnswered(task, session.answersByTaskId[task.id]).done > 0
        ))

        if (!boundReference) {
            return
        }

        function build(reference: BoundStellariumReference) {
            startExercise(
                reference,
                parameters,
                random ? randomGenerationMode(parameters) : 'manual',
            )

            resetTaskUiState()
            setOpenDialog(null)
        }

        if (hasAnswers && !exerciseChecked) {
            setQuestion({
                ...t.askNewChart,
                onConfirm: () => build(boundReference),
            })
        } else {
            build(boundReference)
        }
    }

    function activateExerciseTask(task: SkyChartExerciseTask) {
        if (!session || task.id === session.activeTaskId) {
            return
        }

        activateTask(task.id)
        resetTaskUiState()
    }

    const historySteps = history?.exerciseId === session?.exercise.id
        ? history?.steps ?? []
        : []

    // Каждое изменение ответа, даже «Стереть всё», можно отменить.
    function changeAnswer(
        nextAnswer: SkyChartTaskAnswer,
        targetId: string | null = null,
        designatedStarId?: string,
    ) {
        if (
            !session
            || !activeTask
            || !activeAnswer
            || activeTaskLocked
            || nextAnswer === activeAnswer
        ) {
            return
        }

        const isSameInput = designatedStarId !== undefined
            && historySteps.at(-1)?.designatedStarId === designatedStarId

        if (!isSameInput) {
            setHistory({
                exerciseId: session.exercise.id,
                steps: [
                    ...historySteps,
                    {
                        taskId: activeTask.id,
                        answer: activeAnswer,
                        targetId,
                        designatedStarId,
                    },
                ].slice(-MAX_UNDO_STEPS),
            })
        }

        replaceAnswer(activeTask.id, nextAnswer)
    }

    // Последнее изменение открытого задания, другие не трогаем.
    const lastStepIndex = historySteps.findLastIndex(
        ({ taskId }) => taskId === activeTask?.id,
    )

    function undoLastChange() {
        const step = historySteps[lastStepIndex]

        setSelectedStarId(null)

        if (!session || !activeTask || activeTaskLocked) {
            return
        }

        if (step) {
            setHistory({
                exerciseId: session.exercise.id,
                steps: historySteps.filter((current) => current !== step),
            })
            replaceAnswer(activeTask.id, step.answer)
            setSelectedTargetId(step.targetId)
        } else if (
            activeAnswer?.kind === 'asterisms'
            && activeAnswer.lines.length > 0
        ) {
            // После перезагрузки страницы истории нет: снимаем
            // линии по одной.
            replaceAnswer(activeTask.id, {
                ...activeAnswer,
                lines: activeAnswer.lines.slice(0, -1),
            })
        }
    }

    function changeAsterismLines(nextLines: readonly SkyChartLine[]) {
        if (activeAnswer?.kind === 'asterisms') {
            changeAnswer({ ...activeAnswer, lines: nextLines })
        }
    }

    // Соединяет звёзды по порядку. Уже проведённые линии не повторяются.
    function addStarChain(starIds: readonly string[]) {
        const linesById = new Map(lines.map((line) => [line.id, line]))

        for (const [index, endStarId] of starIds.entries()) {
            const startStarId = starIds[index - 1]

            if (startStarId && startStarId !== endStarId) {
                const id = buildSkyChartLineId(startStarId, endStarId)

                if (!linesById.has(id)) {
                    linesById.set(id, { id, startStarId, endStarId })
                }
            }
        }

        if (linesById.size > lines.length) {
            changeAsterismLines([...linesById.values()])
        }
    }

    function handleStarChain(starIds: readonly string[]) {
        addStarChain(starIds)
        setSelectedStarId(null)
    }

    function handleStarSelect(star: ProjectedStar) {
        if (!selectedStarId) {
            setSelectedStarId(star.id)
            return
        }

        if (selectedStarId === star.id) {
            setSelectedStarId(null)
            return
        }

        addStarChain([selectedStarId, star.id])
        setSelectedStarId(star.id)
    }

    function handleLineErase(line: SkyChartLine) {
        changeAsterismLines(lines.filter(({ id }) => id !== line.id))
    }

    // Отвеченный пункт сменяется следующим без ответа.
    function selectNextTarget(answer: PointAnswer, fromId: string) {
        const targets = buildPointTargets(
            activeTask,
            answer,
            starDeckById,
            language,
        )
        const from = targets.find(({ id }) => id === fromId)

        setSelectedTargetId(
            from && !isTargetDone(from) ? fromId : nextTargetId(targets, fromId),
        )
    }

    function placeMark(place: SkyChartPlace, targetId = activeTarget?.id) {
        if (!targetId || !isPointAnswer(activeAnswer)) {
            return
        }

        if (activeAnswer.kind !== 'stars') {
            const nextAnswer = placeTarget(activeAnswer, targetId, place)

            changeAnswer(nextAnswer, targetId)
            selectNextTarget(nextAnswer, targetId)
            return
        }

        const owner = activeAnswer.markers.find((marker) => (
            marker.catalogStarId === place.starId && marker.selectedStarId
        ))

        // Звезда уже подписана: открываем её.
        if (owner) {
            setSelectedTargetId(owner.selectedStarId)
            return
        }

        const nextAnswer = placeTarget(activeAnswer, targetId, place)
        const isDesignated = nextAnswer.kind === 'stars'
            && nextAnswer.markers.some((marker) => (
                marker.selectedStarId === targetId
                && isDesignationComplete(marker.selectedDesignation)
            ))

        changeAnswer(nextAnswer, targetId)

        // Без обозначения звезда не готова, поэтому дальше не идём.
        if (isDesignated) {
            selectNextTarget(nextAnswer, targetId)
        } else {
            setSelectedTargetId(targetId)
        }
    }

    function handleMarkerMove(marker: SkyChartMarker, place: SkyChartPlace) {
        if (isPointAnswer(activeAnswer)) {
            changeAnswer(
                moveMarker(activeAnswer, marker.id, place),
                marker.targetId,
            )
        }
    }

    // Убранный пункт снова текущий: его можно сразу поставить заново.
    function handleMarkerRemove(marker: SkyChartMarker) {
        if (isPointAnswer(activeAnswer)) {
            changeAnswer(
                withoutMarker(activeAnswer, marker.id),
                marker.targetId,
            )
            setSelectedTargetId(marker.targetId ?? null)
        }
    }

    function removeActiveTarget() {
        if (activeTarget && isPointAnswer(activeAnswer)) {
            changeAnswer(
                withoutTarget(activeAnswer, activeTarget.id),
                activeTarget.id,
            )
            setSelectedTargetId(activeTarget.id)
        }
    }

    function toggleActiveAbsent() {
        if (!activeTarget || !isPointAnswer(activeAnswer)) {
            return
        }

        const nextAnswer = toggleTargetAbsent(activeAnswer, activeTarget.id)

        changeAnswer(nextAnswer, activeTarget.id)
        selectNextTarget(nextAnswer, activeTarget.id)
    }

    const activeStarMarker = activeAnswer?.kind === 'stars' && activeTarget
        ? activeAnswer.markers.find(
            (marker) => marker.selectedStarId === activeTarget.id,
        ) ?? null
        : null
    const activeDesignation = activeStarMarker?.selectedDesignation
        ?? (activeAnswer?.kind === 'stars' && activeTarget
            ? activeAnswer.draftDesignations?.[activeTarget.id]
            : undefined)
        ?? ''

    function changeDesignation(
        selectedDesignation: string,
        // false — букву ещё листают стрелками
        isFinal: boolean,
    ) {
        if (!activeTarget || activeAnswer?.kind !== 'stars') {
            return
        }

        const nextAnswer = changeStarDesignation(
            activeAnswer,
            activeTarget.id,
            selectedDesignation,
        )

        changeAnswer(nextAnswer, activeTarget.id, activeTarget.id)

        // Дописали обозначение — к следующей звезде, а если эта
        // ещё не отмечена, клавиатура уступает место карте.
        if (
            isFinal
            && isDesignationComplete(selectedDesignation)
            && !isDesignationComplete(activeDesignation)
        ) {
            goToNextTarget(nextAnswer)
        }
    }

    function goToNextTarget(answer = activeAnswer) {
        if (document.activeElement instanceof HTMLElement) {
            document.activeElement.blur()
        }

        if (activeTarget && isPointAnswer(answer)) {
            selectNextTarget(answer, activeTarget.id)
        }
    }

    function checkActiveTask() {
        if (activeTask && boundReference) {
            checkTasks([activeTask.id])
            resetTaskUiState()
        }
    }

    function checkAllTasks() {
        if (!session || !boundReference || session.checkedAt) {
            return
        }

        const hasUnanswered = session.exercise.tasks.some((task) => {
            const { isComplete } = countAnswered(
                task,
                session.answersByTaskId[task.id],
            )

            return !isTaskLocked(session, task.id) && !isComplete
        })

        const taskIds = session.exercise.tasks.map(({ id }) => id)

        function check() {
            checkTasks(taskIds)
            resetTaskUiState()
        }

        if (hasUnanswered) {
            setQuestion({ ...t.askCheckAll, onConfirm: check })
        } else {
            check()
        }
    }

    function openNextTask() {
        const tasks = session?.exercise.tasks ?? []
        const index = tasks.findIndex((task) => task === activeTask)
        const nextTask = [
            ...tasks.slice(index + 1),
            ...tasks.slice(0, index),
        ].find((task) => session && !isTaskLocked(session, task.id))

        if (nextTask) {
            activateExerciseTask(nextTask)
        }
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

    // Мышь не оставляет фокус на кнопке: иначе Пробел нажмёт её ещё раз
    // вместо «нет на карте».
    useEffect(() => {
        function handleClick(event: MouseEvent) {
            const button = event.target instanceof Element
                ? event.target.closest('button')
                : null

            if (event.detail > 0 && button && !button.closest('dialog')) {
                button.blur()
            }
        }

        window.addEventListener('click', handleClick)

        return () => window.removeEventListener('click', handleClick)
    }, [])

    const drawingAsterisms = (
        activeTask?.kind === 'asterisms'
        && !activeTaskLocked
    )

    const placesPoints = !activeTaskLocked && isPointAnswer(activeAnswer)

    useEffect(() => {
        if (!drawingAsterisms && !placesPoints) {
            return
        }

        function handleKeyDown(event: KeyboardEvent) {
            const target = event.target instanceof Element
                ? event.target
                : null

            // Открыто окно или меню: клавиши сейчас его.
            if (document.querySelector('dialog[open], [data-own-keys]')) {
                return
            }

            if (event.key === 'Escape') {
                setSelectedStarId(null)
            } else if (
                event.code === 'KeyZ'
                && (event.metaKey || event.ctrlKey)
                && !event.shiftKey
                // В поле ввода отменяется набранный текст, а не рисунок.
                && !target?.matches('input:not([type="checkbox"])')
            ) {
                event.preventDefault()
                undoLastChange()
            } else if (
                event.code === 'Space'
                && placesPoints
                && !event.repeat
                && activeTarget?.markerCount === 0
                && !target?.closest('button, a, input, select')
            ) {
                event.preventDefault()
                toggleActiveAbsent()
            }
        }

        window.addEventListener('keydown', handleKeyDown)

        return () => window.removeEventListener('keydown', handleKeyDown)
    })

    const exerciseId = session?.exercise.id
    const activeTaskId = session?.activeTaskId

    // Новое задание открывается с начала: на телефоне прокрутка
    // у всех заданий общая, а в списке прежнее задание сворачивается.
    useLayoutEffect(() => {
        if (isCompact) {
            scrollRef.current?.scrollTo(0, 0)
        }

        activeTaskButtonRef.current?.scrollIntoView({
            block: 'nearest',
            inline: 'center',
        })
    }, [activeTaskId, exerciseId, isCompact])

    const chartEraseMode = eraseMode && drawingAsterisms
    const pointStyle = isPointAnswer(activeAnswer)
        ? targetStyle(activeAnswer.kind)
        : null
    const placing: SkyChartPlacing | null = (
        placesPoints && pointStyle && activeTarget
            ? {
                label: activeTarget.label,
                shape: pointStyle.shape,
                labelPlacement: pointStyle.labelPlacement,
            }
            : null
    )

    const chartTools = drawingAsterisms || placesPoints ? (
        <ChartTools
            canUndo={lastStepIndex >= 0 || (
                drawingAsterisms && lines.length > 0
            )}
            drawing={drawingAsterisms ? {
                eraseMode,
                onEraseModeChange: (nextEraseMode) => {
                    setEraseMode(nextEraseMode)
                    setSelectedStarId(null)
                },
                canClear: lines.length > 0,
                onClear: () => {
                    changeAsterismLines([])
                    setSelectedStarId(null)
                },
            } : undefined}
            onUndo={undoLastChange}
        />
    ) : null

    function complaintKey(iau: string) {
        return `${session?.exercise.id}:${iau}`
    }

    // Незасчитанное созвездие, на которое нажали правой кнопкой.
    function openComplaint(constellationId: string) {
        const constellation = evaluation?.constellations.find(({ iau }) => (
            normalizeConstellationId(iau) === constellationId
        ))

        if (
            !constellation
            || constellation.isCorrect
            || sentComplaints.has(complaintKey(constellation.iau))
        ) {
            return false
        }

        setDisputed(constellation)
        return true
    }

    // Всё, что нужно, чтобы разобрать спорный рисунок по письму.
    function buildComplaint(constellation: EvaluatedConstellation) {
        function labelStar(starId: string) {
            const star = projectedStarsById.get(starId)

            return [
                star?.name,
                star?.hip ? `HIP ${star.hip}` : starId,
            ].filter(Boolean).join(', ').slice(0, 80)
        }

        function labelLines(
            source: readonly SkyChartLine[],
            ids: ReadonlySet<string>,
        ) {
            return source
                .filter(({ id }) => ids.has(id))
                .map(({ startStarId, endStarId }): [string, string] => (
                    [labelStar(startStarId), labelStar(endStarId)]
                ))
        }

        return {
            constellation: constellation.iau,
            parameters: chartParameters,
            seed: session?.exercise.seed ?? 0,
            correct_lines: labelLines(lines, constellation.correctLineIds),
            missing_lines: labelLines(
                constellation.referenceLines,
                constellation.missingLineIds,
            ),
            extra_lines: labelLines(lines, constellation.extraLineIds)
                .slice(0, MAX_COMPLAINT_LINES),
        }
    }

    function renderTaskPanel() {
        if (
            activeTask?.kind === 'orientation'
            && activeAnswer?.kind === 'orientation'
        ) {
            return (
                <OrientationPanel
                    answer={activeAnswer}
                    isLocked={activeTaskLocked}
                    results={activeTaskResults}
                    onChange={updateOrientation}
                />
            )
        }

        if (activeTask?.kind === 'asterisms') {
            return evaluation && (
                <AsterismResult
                    evaluation={evaluation}
                    showReference={showReference}
                    onShowReferenceChange={setShowReference}
                    sentComplaints={new Set(
                        evaluation.constellations
                            .map(({ iau }) => iau)
                            .filter((iau) => (
                                sentComplaints.has(complaintKey(iau))
                            )),
                    )}
                />
            )
        }

        if (!isPointAnswer(activeAnswer)) {
            return null
        }

        return (
            <TargetPicker
                activeTarget={activeTarget}
                drag={{
                    onStart: setSelectedTargetId,
                    onMove: (x, y, isTouch) => (
                        chartRef.current?.hoverAt(
                            x,
                            isTouch ? y - FINGER_LIFT_PX : y,
                        ) ?? false
                    ),
                    onEnd: (targetId, end) => {
                        const place = end && chartRef.current?.placeAt(
                            end.x,
                            end.isTouch ? end.y - FINGER_LIFT_PX : end.y,
                        )

                        chartRef.current?.clearHover()

                        if (place) {
                            placeMark(place, targetId)
                        }
                    },
                }}
                onNext={activeAnswer.kind === 'stars'
                    ? () => goToNextTarget()
                    : undefined}
                onRemove={removeActiveTarget}
                onSelect={setSelectedTargetId}
                onToggleAbsent={toggleActiveAbsent}
                results={activeTaskResults}
                targets={pointTargets}
            >
                {activeAnswer.kind === 'stars' ? (
                    <BayerFields
                        autoFocus={
                            activeStarMarker?.selectedDesignation === ''
                        }
                        designation={activeDesignation}
                        disabled={activeTaskLocked || !activeTarget}
                        isPlaced={activeStarMarker !== null}
                        onChange={changeDesignation}
                        onSubmit={() => goToNextTarget()}
                        starId={activeTarget?.id ?? null}
                    />
                ) : null}
            </TargetPicker>
        )
    }

    function renderTaskScore(task: SkyChartExerciseTask) {
        const result = session && isTaskLocked(session, task.id)
            ? exerciseEvaluation?.tasks.find(
                ({ taskId }) => taskId === task.id,
            )
            : undefined

        if (result) {
            return (
                <span className={[
                    'skychart-task-score',
                    result.scorePercent === 100
                        ? 'skychart-task-score--correct'
                        : '',
                    result.scorePercent === 0
                        ? 'skychart-task-score--incorrect'
                        : '',
                ].filter(Boolean).join(' ')}>
                    {formatScore(result.earnedScore)}
                    {' / '}
                    {formatScore(result.maxScore)}
                </span>
            )
        }

        const { done, total, isComplete } = countAnswered(
            task,
            session?.answersByTaskId[task.id],
        )

        if (total === null) {
            return done > 0 && (
                <span className="skychart-task-score">{t.started}</span>
            )
        }

        return (
            <span className={
                isComplete
                    ? 'skychart-task-score skychart-task-score--done'
                    : 'skychart-task-score'
            }>
                {done} / {total}
            </span>
        )
    }

    function buildRandomChart(
        limitingMagnitude = chartParameters.limitingMagnitude,
    ) {
        startNewExercise(
            randomParameters({
                // В сохранённой карте могли остаться значения вне пределов.
                ...normalizeParameters(chartParameters),
                limitingMagnitude,
            }),
            true,
        )
    }

    // Привычные фигуры целиком — вместо одних только пропущенных линий.
    const referenceLines = useMemo(() => {
        if (!showReference || !evaluation) {
            return null
        }

        return [...new Map(
            evaluation.constellations
                .flatMap((constellation) => constellation.referenceLines)
                .map((line) => [line.id, line]),
        ).values()]
    }, [evaluation, showReference])

    const asterismsActive = activeTask?.kind === 'asterisms'
    const hidesOrientation = session?.exercise.tasks.some((task) => (
        task.kind === 'orientation' && !isTaskLocked(session, task.id)
    ))

    function renderTaskButton(task: SkyChartExerciseTask, index: number) {
        const isActive = task.id === session?.activeTaskId

        return (
            <button
                type="button"
                ref={isActive ? activeTaskButtonRef : undefined}
                className={
                    isActive
                        ? 'skychart-task-button skychart-task-button--active'
                        : 'skychart-task-button'
                }
                aria-controls={isActive ? ACTIVE_TASK_ID : undefined}
                // На телефоне это вкладки, в списке — раскрытая строка,
                // которую нельзя свернуть.
                aria-current={isCompact && isActive ? 'true' : undefined}
                aria-expanded={isCompact ? undefined : isActive}
                aria-disabled={!isCompact && isActive ? true : undefined}
                onClick={() => activateExerciseTask(task)}
            >
                <span>{index + 1}</span>
                <span>{SKY_CHART_TASK_TITLES[language][task.kind]}</span>
                {renderTaskScore(task)}
            </button>
        )
    }

    const activeTaskContent = (
        <div className="skychart-active-task" id={ACTIVE_TASK_ID}>
            {renderTaskPanel()}
        </div>
    )

    return (
        <FullScreen
            className={isPanelOpen
                ? 'skychart skychart--with-panel'
                : 'skychart'}
            leading={session ? (
                <button
                    aria-expanded={isPanelOpen}
                    className="skychart-panel-toggle"
                    onClick={() => setIsPanelOpen(!isPanelOpen)}
                    title={t.tasks}
                    type="button"
                >
                    <ListChecks aria-hidden="true" size={18} />
                    <span>{t.tasks}</span>
                </button>
            ) : null}
            isDark={chartSky.look !== 'chart'}
            note={activeTask
                ? SKY_CHART_TASK_TITLES[language][activeTask.kind]
                : undefined}
            section="nabla"
            title={t.title}
            tools={session ? (
                <>
                    <BarButton
                        icon={MapPlus}
                        label={t.newChart}
                        isLabelled
                        onClick={() => setOpenDialog('newChart')}
                        opensDialog
                    />
                    <BarButton
                        icon={SlidersHorizontal}
                        label={t.settings}
                        isLabelled
                        onClick={() => setOpenDialog('look')}
                        opensDialog
                    />
                </>
            ) : null}
        >
            {isPanelOpen ? (
                <section
                    aria-label={t.tasks}
                    className={keyboardInset > 0
                        ? 'skychart-panel skychart-panel--typing'
                        : 'skychart-panel'}
                    style={keyboardInset > 0
                        ? { bottom: keyboardInset }
                        : undefined}
                >
                    {session && isCompact && (
                        <div className="skychart-task-strip">
                            {session.exercise.tasks.map((task, index) => (
                                <Fragment key={task.id}>
                                    {renderTaskButton(task, index)}
                                </Fragment>
                            ))}
                        </div>
                    )}

                    {session && (
                        <div className="skychart-scroll" ref={scrollRef}>
                            {isCompact ? activeTaskContent : (
                                <ol className="skychart-tasks">
                                    {session.exercise.tasks.map((task, index) => (
                                        <li key={task.id}>
                                            {renderTaskButton(task, index)}
                                            {task.id === session.activeTaskId
                                                && activeTaskContent}
                                        </li>
                                    ))}
                                </ol>
                            )}

                            {/* До проверки не показываем: это ответ
                                на задание о широте и звёздном времени. */}
                            {exerciseChecked && (
                                <p className="skychart-description">
                                    {describeSkyChart(chartParameters, language)}
                                </p>
                            )}

                            <ResultSaveNotice {...resultSave} />
                        </div>
                    )}

                    {session && (
                        <CheckBar
                            canCheckAll={Boolean(boundReference)}
                            canCheckTask={Boolean(
                                boundReference
                                && activeTask
                                && activeAnswer
                                && countAnswered(
                                    activeTask,
                                    activeAnswer,
                                ).done > 0,
                            )}
                            isFinished={exerciseChecked}
                            isTaskChecked={activeTaskLocked}
                            onCheckAll={checkAllTasks}
                            onCheckTask={checkActiveTask}
                            onNewChart={() => buildRandomChart()}
                            onNextTask={openNextTask}
                            scorePercent={
                                exerciseEvaluation?.scorePercent ?? null
                            }
                        />
                    )}
                </section>
            ) : null}

            {hasFailed ? (
                <div className="skychart-message">
                    <LoadError message={t.loadFailed} />
                </div>
            ) : (
                chartCatalog.length === 0
                || !boundReference
                || constellationBoundaries.length === 0
                || !session
                || chartSky.isLoading
            ) ? (
                <div className="skychart-message">
                    {t.loading}
                </div>
            ) : (
                <SkyChartSvg
                    key={
                        `${session.exercise.id}:`
                        + (activeChart?.id ?? '')
                    }
                    ref={chartRef}
                    stars={projectedStars}
                    selectableStars={selectableStars}
                    sky={chartSky.sky}
                    lines={lines}
                    linesActive={asterismsActive}
                    selectedStarId={selectedStarId}
                    onStarSelect={
                        drawingAsterisms ? handleStarSelect : undefined
                    }
                    onStarChain={
                        drawingAsterisms && !chartEraseMode
                            ? handleStarChain
                            : undefined
                    }
                    onEmptyTap={() => setSelectedStarId(null)}
                    onSegmentCancel={() => {
                        setSelectedStarId(null)

                        return selectedStarId !== null
                    }}
                    preferredStarIds={
                        asterismsActive
                            ? requiredAsterismStarIds
                            : undefined
                    }
                    eraseMode={chartEraseMode}
                    onLineErase={
                        drawingAsterisms ? handleLineErase : undefined
                    }
                    placing={placing}
                    snap={pointStyle?.snap}
                    onPlace={placeMark}
                    onMarkerSelect={(marker) => (
                        setSelectedTargetId(marker.targetId ?? null)
                    )}
                    onMarkerMove={placesPoints ? handleMarkerMove : undefined}
                    onMarkerRemove={
                        placesPoints ? handleMarkerRemove : undefined
                    }
                    markers={answerMarkers}
                    correctLineIds={
                        asterismsActive
                            ? evaluation?.correctLineIds
                            : undefined
                    }
                    extraLineIds={
                        asterismsActive
                            ? evaluation?.extraLineIds
                            : undefined
                    }
                    missingLines={
                        asterismsActive
                            ? referenceLines ?? evaluation?.missingLines
                            : undefined
                    }
                    constellationHighlights={
                        asterismsActive
                            ? constellationHighlights
                            : undefined
                    }
                    onConstellationMenu={
                        asterismsActive ? openComplaint : undefined
                    }
                    tools={chartTools}
                />
            )}

            {disputed ? (
                <ComplaintDialog
                    complaint={buildComplaint(disputed)}
                    name={disputed.name}
                    onClose={() => setDisputed(null)}
                    onSent={() => setSentComplaints(new Set([
                        ...sentComplaints,
                        complaintKey(disputed.iau),
                    ]))}
                />
            ) : null}

            {openDialog === 'newChart' ? (
                <NewChartDialog
                    dataFailed={hasFailed}
                    dataReady={Boolean(boundReference)}
                    onClose={() => setOpenDialog(null)}
                    onCustomChart={(parameters) => (
                        startNewExercise(parameters, false)
                    )}
                    onPrint={() => setOpenDialog('print')}
                    onRandomChart={buildRandomChart}
                    // Широта и звёздное время — ответ на задание.
                    parameters={hidesOrientation
                        ? {
                            ...DEFAULT_VISIBLE_PARAMETERS,
                            limitingMagnitude:
                                chartParameters.limitingMagnitude,
                        }
                        : chartParameters}
                />
            ) : null}

            {openDialog === 'look' ? (
                <ChartLookDialog onClose={() => setOpenDialog(null)} />
            ) : null}

            {openDialog === 'print' ? (
                <PrintVariantDialog
                    isReady={Boolean(boundReference)}
                    onClose={() => setOpenDialog(null)}
                    print={print}
                />
            ) : null}

            {question ? (
                <ConfirmDialog
                    {...question}
                    onClose={() => setQuestion(null)}
                />
            ) : null}
        </FullScreen>
    )
}

export default SkyChartsPage
