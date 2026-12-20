import { stars as starDeck } from '../../data/stars'
import type { Language } from '../../i18n/language'
import { defineText, plural } from '../../i18n/text'
import {
    projectSkyChart,
} from './astronomy'
import {
    parseSimpleBayerDesignation,
} from './bayer'
import {
    BOUNDARY_CROSSING_GROUPS,
} from './exerciseLabels'
import type {
    BoundaryCrossingsAnswer,
    ChartPoint,
    MessierAnswer,
    ReferencePointsAnswer,
    SkyChartExerciseTask,
    SkyChartSessionState,
    SkyChartTaskAnswer,
    SkyChartTaskKind,
    StarsAnswer,
} from './exercise'
import {
    SKY_CHART_TASK_TITLES,
} from './exercise'
import {
    BOUNDARY_TOLERANCE,
    LATITUDE_TOLERANCE_DEG,
    MESSIER_TOLERANCE,
    POINT_TOLERANCE,
    SIDEREAL_TIME_TOLERANCE_HOURS,
    projectBoundaryGroup,
    projectMessier,
    projectReferencePoint,
} from './correctAnswerGeometry'
import {
    evaluateSkyChart,
} from './evaluateSkyChart'
import { clamp } from './math'
import type {
    SkyChartEvaluation,
} from './evaluateSkyChart'
import {
    buildDeckStarCatalogIdMap,
} from './selectableStars'
import type {
    BoundStellariumConstellation,
} from './stellariumReference'
import type {
    CatalogStar,
    SkyChartParameters,
} from './types'


const text = defineText({
    ru: {
        onChart: 'на карте',
        onChartMisplaced: 'на карте, но в другом месте',
        notOnChart: 'нет на карте',
        noCrossings: 'нет пересечений',
        points: (count: number) => `${count} ${plural('ru', count, {
            one: 'точка',
            few: 'точки',
            many: 'точек',
        })}`,
        misplaced: (countText: string) => `${countText}, но в другом месте`,
        oneMisplaced: (countText: string) => `${countText}, одна не на месте`,
        starOnChart: (designation: string) => `${designation}, на карте`,
        otherStar: (designation: string) => (
            `${designation}, другая звезда на карте`
        ),
        hours: 'ч',
    },
    en: {
        onChart: 'on the chart',
        onChartMisplaced: 'on the chart, but elsewhere',
        notOnChart: 'not on the chart',
        noCrossings: 'no crossings',
        points: (count: number) => `${count} ${plural('en', count, {
            one: 'point',
            many: 'points',
        })}`,
        misplaced: (countText: string) => `${countText}, but elsewhere`,
        oneMisplaced: (countText: string) => `${countText}, one misplaced`,
        starOnChart: (designation: string) => `${designation}, on the chart`,
        otherStar: (designation: string) => (
            `${designation}, a different star on the chart`
        ),
        hours: 'h',
    },
})


export type SkyChartMarkerEvaluationStatus = (
    | 'correct'
    | 'partial'
    | 'incorrect'
)


// Итог по одной строке списка в панели задания. key совпадает
// с id строки: id опорной точки, id группы пересечений (E / Γ / ε),
// id звезды колоды, номер Мессье строкой, IAU-код созвездия,
// 'latitude' / 'sidereal-time' для ориентации.
export type SkyChartTaskItemEvaluation = {
    key: string
    status: SkyChartMarkerEvaluationStatus
    // Правильный ответ коротко; есть только у неверных строк.
    correctText?: string
}


export type SkyChartTaskEvaluationResult = {
    taskId: string
    kind: SkyChartTaskKind
    title: string
    earnedScore: number
    maxScore: number
    scorePercent: number
    items: readonly SkyChartTaskItemEvaluation[]
}


export type SkyChartExerciseEvaluationResult = {
    earnedScore: number
    maxScore: number
    scorePercent: number
    tasks: readonly SkyChartTaskEvaluationResult[]
    markerStatuses: Readonly<Record<
        string,
        SkyChartMarkerEvaluationStatus
    >>
    asterismEvaluation: SkyChartEvaluation | null
}


function roundPercent(value: number) {
    return Math.round(clamp(value, 0, 100))
}


function roundedScore(value: number) {
    return Math.round(value * 100) / 100
}


function itemResult(
    key: string,
    status: SkyChartMarkerEvaluationStatus,
    correctText: string,
): SkyChartTaskItemEvaluation {
    return status === 'correct'
        ? { key, status }
        : { key, status, correctText }
}


function taskResult(
    task: SkyChartExerciseTask,
    earnedScore: number,
    maxScore: number,
    items: readonly SkyChartTaskItemEvaluation[],
    language: Language,
): SkyChartTaskEvaluationResult {
    return {
        taskId: task.id,
        kind: task.kind,
        title: SKY_CHART_TASK_TITLES[language][
            task.kind
        ],
        earnedScore: roundedScore(earnedScore),
        maxScore: roundedScore(maxScore),
        scorePercent: maxScore > 0
            ? roundPercent(
                earnedScore
                / maxScore
                * 100,
            )
            : 100,
        items,
    }
}


function pointDistance(
    first: ChartPoint,
    second: ChartPoint,
) {
    return Math.hypot(
        first.x - second.x,
        first.y - second.y,
    )
}


function normalizedBayer(value: string) {
    const parsed = parseSimpleBayerDesignation(
        value,
    )

    return {
        greekLetter: parsed.greekLetter,
        constellation: (
            parsed.constellation.toLowerCase()
        ),
    }
}


// У Эльната и Альфераца два обозначения через дефис
// («β Tau - γ Aur»): подходит любое.
function bayerMatches(
    answer: string,
    expected: string,
) {
    const normalizedAnswer = normalizedBayer(
        answer,
    )

    if (
        !normalizedAnswer.greekLetter
        || !normalizedAnswer.constellation
    ) {
        return false
    }

    return expected.split(' - ').some((designation) => {
        const normalizedExpected = normalizedBayer(
            designation,
        )

        return (
            normalizedAnswer.greekLetter
            === normalizedExpected.greekLetter
            && normalizedAnswer.constellation
            === normalizedExpected.constellation
        )
    })
}


// Объект есть на карте. Если отметка стоит, но не там,
// одного «на карте» мало: непонятно, в чём ошибка.
function onChartText(isMarked: boolean, language: Language) {
    return isMarked
        ? text[language].onChartMisplaced
        : text[language].onChart
}


function boundaryText(
    expectedCount: number,
    markerCount: number,
    correctCount: number,
    language: Language,
) {
    const t = text[language]

    if (expectedCount === 0) {
        return t.noCrossings
    }

    const countText = t.points(expectedCount)

    if (markerCount < expectedCount) {
        return countText
    }

    if (correctCount === 0) {
        return t.misplaced(countText)
    }

    return correctCount < expectedCount
        ? t.oneMisplaced(countText)
        : countText
}


function circularHourDifference(
    first: number,
    second: number,
) {
    const raw = (
        Math.abs(first - second) % 24
    )

    return Math.min(raw, 24 - raw)
}


function evaluateReferencePoints(
    task: Extract<
        SkyChartExerciseTask,
        { kind: 'reference-points' }
    >,
    answer: ReferencePointsAnswer,
    parameters: SkyChartParameters,
    markerStatuses: Record<
        string,
        SkyChartMarkerEvaluationStatus
    >,
    language: Language,
) {
    let earned = 0
    let maximum = 0
    const items: SkyChartTaskItemEvaluation[] = []

    for (const pointId of task.pointIds) {
        const expected = projectReferencePoint(
            pointId,
            parameters,
        )
        const marker = answer.markers.find(
            (currentMarker) => (
                currentMarker.targetId
                === pointId
            ),
        )
        const absent = (
            answer.absentPointIds.includes(
                pointId,
            )
        )

        if (expected) {
            maximum += 1

            const correct = Boolean(
                marker
                && pointDistance(
                    marker.point,
                    expected,
                )
                <= POINT_TOLERANCE,
            )

            if (marker) {
                markerStatuses[marker.id] = (
                    correct
                        ? 'correct'
                        : 'incorrect'
                )
            }

            if (correct) {
                earned += 1
            }

            items.push(itemResult(
                pointId,
                correct ? 'correct' : 'incorrect',
                onChartText(marker !== undefined, language),
            ))

            continue
        }

        maximum += 0.5

        const correct = !marker && absent

        if (correct) {
            earned += 0.5
        } else if (marker) {
            markerStatuses[marker.id] = (
                'incorrect'
            )
        }

        items.push(itemResult(
            pointId,
            correct ? 'correct' : 'incorrect',
            text[language].notOnChart,
        ))
    }

    return taskResult(
        task,
        earned,
        maximum,
        items,
        language,
    )
}


function bestBoundaryAssignment(
    markers: BoundaryCrossingsAnswer[
        'markers'
    ],
    expected: readonly ChartPoint[],
) {
    if (
        markers.length === 0
        || expected.length === 0
    ) {
        return [] as readonly {
            markerIndex: number
            expectedIndex: number
            distance: number
        }[]
    }

    if (markers.length === 1) {
        let bestExpectedIndex = 0
        let bestDistance = (
            Number.POSITIVE_INFINITY
        )

        expected.forEach((
            expectedPoint,
            expectedIndex,
        ) => {
            const distance = pointDistance(
                markers[0].point,
                expectedPoint,
            )

            if (distance < bestDistance) {
                bestDistance = distance
                bestExpectedIndex = (
                    expectedIndex
                )
            }
        })

        return [{
            markerIndex: 0,
            expectedIndex: bestExpectedIndex,
            distance: bestDistance,
        }]
    }

    if (expected.length === 1) {
        const firstDistance = pointDistance(
            markers[0].point,
            expected[0],
        )
        const secondDistance = pointDistance(
            markers[1].point,
            expected[0],
        )
        const markerIndex = (
            firstDistance <= secondDistance
                ? 0
                : 1
        )

        return [{
            markerIndex,
            expectedIndex: 0,
            distance: Math.min(
                firstDistance,
                secondDistance,
            ),
        }]
    }

    const direct = [
        pointDistance(
            markers[0].point,
            expected[0],
        ),
        pointDistance(
            markers[1].point,
            expected[1],
        ),
    ]

    const swapped = [
        pointDistance(
            markers[0].point,
            expected[1],
        ),
        pointDistance(
            markers[1].point,
            expected[0],
        ),
    ]

    if (
        direct[0] + direct[1]
        <= swapped[0] + swapped[1]
    ) {
        return [
            {
                markerIndex: 0,
                expectedIndex: 0,
                distance: direct[0],
            },
            {
                markerIndex: 1,
                expectedIndex: 1,
                distance: direct[1],
            },
        ]
    }

    return [
        {
            markerIndex: 0,
            expectedIndex: 1,
            distance: swapped[0],
        },
        {
            markerIndex: 1,
            expectedIndex: 0,
            distance: swapped[1],
        },
    ]
}


function evaluateBoundaryCrossings(
    task: Extract<
        SkyChartExerciseTask,
        { kind: 'boundary-crossings' }
    >,
    answer: BoundaryCrossingsAnswer,
    parameters: SkyChartParameters,
    markerStatuses: Record<
        string,
        SkyChartMarkerEvaluationStatus
    >,
    language: Language,
) {
    let earned = 0
    let maximum = 0
    const items: SkyChartTaskItemEvaluation[] = []

    for (
        const group
        of BOUNDARY_CROSSING_GROUPS
    ) {
        if (
            !group.targetIds.some(
                (targetId) => (
                    task.crossingIds.includes(
                        targetId,
                    )
                ),
            )
        ) {
            continue
        }

        const expected = projectBoundaryGroup(
            group.id,
            parameters,
        )

        const markers = group.targetIds
            .map((targetId) => (
                answer.markers.find(
                    (marker) => (
                        marker.targetId
                        === targetId
                    ),
                )
            ))
            .filter((
                marker,
            ): marker is BoundaryCrossingsAnswer[
                'markers'
            ][number] => (
                marker !== undefined
            ))

        maximum += expected.length

        if (expected.length === 0) {
            markers.forEach((marker) => {
                markerStatuses[marker.id] = (
                    'incorrect'
                )
            })
            items.push(itemResult(
                group.id,
                markers.length === 0
                    ? 'correct'
                    : 'incorrect',
                boundaryText(0, markers.length, 0, language),
            ))
            continue
        }

        let groupEarned = 0

        const assignments = (
            bestBoundaryAssignment(
                markers,
                expected,
            )
        )
        const assignedMarkerIndexes = (
            new Set<number>()
        )

        for (const assignment of assignments) {
            assignedMarkerIndexes.add(
                assignment.markerIndex,
            )

            const marker = markers[
                assignment.markerIndex
            ]
            const correct = (
                assignment.distance
                <= BOUNDARY_TOLERANCE
            )

            markerStatuses[marker.id] = (
                correct
                    ? 'correct'
                    : 'incorrect'
            )

            if (correct) {
                earned += 1
                groupEarned += 1
            }
        }

        markers.forEach((
            marker,
            markerIndex,
        ) => {
            if (
                !assignedMarkerIndexes.has(
                    markerIndex,
                )
            ) {
                markerStatuses[marker.id] = (
                    'incorrect'
                )
            }
        })

        // Лишняя точка не отнимает баллы, но строка
        // тогда не считается полностью верной.
        items.push(itemResult(
            group.id,
            (
                groupEarned === expected.length
                && markers.length === expected.length
            )
                ? 'correct'
                : groupEarned > 0
                    ? 'partial'
                    : 'incorrect',
            boundaryText(
                expected.length,
                markers.length,
                groupEarned,
                language,
            ),
        ))
    }

    return taskResult(
        task,
        earned,
        maximum,
        items,
        language,
    )
}


function evaluateStars(
    task: Extract<
        SkyChartExerciseTask,
        { kind: 'stars' }
    >,
    answer: StarsAnswer,
    catalog: readonly CatalogStar[],
    parameters: SkyChartParameters,
    markerStatuses: Record<
        string,
        SkyChartMarkerEvaluationStatus
    >,
    language: Language,
) {
    const catalogIdByDeckStarId = (
        buildDeckStarCatalogIdMap(catalog)
    )
    const projected = projectSkyChart(
        catalog,
        parameters,
    )
    const visibleCatalogIds = new Set(
        projected.map((star) => star.id),
    )
    const deckById = new Map(
        starDeck.map((star) => [
            star.id,
            star,
        ]),
    )

    let earned = 0
    let maximum = 0
    const items: SkyChartTaskItemEvaluation[] = []

    for (const starId of task.starIds) {
        const trueCatalogId = (
            catalogIdByDeckStarId.get(starId)
        )
        const deckStar = deckById.get(starId)

        if (!trueCatalogId || !deckStar) {
            continue
        }

        const visible = (
            visibleCatalogIds.has(
                trueCatalogId,
            )
        )
        const marker = answer.markers.find(
            (currentMarker) => (
                currentMarker.selectedStarId
                === starId
            ),
        )
        const absent = (
            answer.absentStarIds.includes(
                starId,
            )
        )

        if (!visible) {
            maximum += 0.5

            const correct = !marker && absent

            if (correct) {
                earned += 0.5
            } else if (marker) {
                markerStatuses[marker.id] = (
                    'incorrect'
                )
            }

            items.push(itemResult(
                starId,
                correct ? 'correct' : 'incorrect',
                text[language].notOnChart,
            ))

            continue
        }

        maximum += 1

        const visibleText = (
            text[language].starOnChart(deckStar.designation)
        )

        if (!marker) {
            items.push(itemResult(
                starId,
                'incorrect',
                visibleText,
            ))
            continue
        }

        const nameCorrect = (
            marker.catalogStarId
            === trueCatalogId
        )
        const designationCorrect = (
            bayerMatches(
                marker.selectedDesignation,
                deckStar.designation,
            )
        )

        if (nameCorrect) {
            earned += 0.5
        }

        if (designationCorrect) {
            earned += 0.5
        }

        const status: SkyChartMarkerEvaluationStatus = (
            nameCorrect && designationCorrect
                ? 'correct'
                : (
                    nameCorrect
                    || designationCorrect
                )
                    ? 'partial'
                    : 'incorrect'
        )

        markerStatuses[marker.id] = status
        items.push(itemResult(
            starId,
            status,
            nameCorrect
                ? visibleText
                : text[language].otherStar(deckStar.designation),
        ))
    }

    answer.markers
        .filter(
            (marker) => (
                !marker.selectedStarId
            ),
        )
        .forEach((marker) => {
            markerStatuses[marker.id] = (
                'incorrect'
            )
        })

    return taskResult(
        task,
        earned,
        maximum,
        items,
        language,
    )
}


function evaluateMessier(
    task: Extract<
        SkyChartExerciseTask,
        { kind: 'messier' }
    >,
    answer: MessierAnswer,
    parameters: SkyChartParameters,
    markerStatuses: Record<
        string,
        SkyChartMarkerEvaluationStatus
    >,
    language: Language,
) {
    let earned = 0
    let maximum = 0
    const items: SkyChartTaskItemEvaluation[] = []

    for (
        const number
        of task.messierNumbers
    ) {
        const expected = projectMessier(
            number,
            parameters,
        )
        const marker = answer.markers.find(
            (currentMarker) => (
                currentMarker.messierNumber
                === number
            ),
        )
        const absent = (
            answer.absentMessierNumbers.includes(
                number,
            )
        )

        const key = String(number)

        if (!expected) {
            maximum += 0.5

            const correct = !marker && absent

            if (correct) {
                earned += 0.5
            } else if (marker) {
                markerStatuses[marker.id] = (
                    'incorrect'
                )
            }

            items.push(itemResult(
                key,
                correct ? 'correct' : 'incorrect',
                text[language].notOnChart,
            ))

            continue
        }

        maximum += 1

        const correct = Boolean(
            marker
            && pointDistance(
                marker.point,
                expected,
            )
            <= MESSIER_TOLERANCE,
        )

        if (marker) {
            markerStatuses[marker.id] = (
                correct
                    ? 'correct'
                    : 'incorrect'
            )
        }

        if (correct) {
            earned += 1
        }

        items.push(itemResult(
            key,
            correct ? 'correct' : 'incorrect',
            onChartText(marker !== undefined, language),
        ))
    }

    return taskResult(
        task,
        earned,
        maximum,
        items,
        language,
    )
}


function evaluateOrientation(
    task: Extract<
        SkyChartExerciseTask,
        { kind: 'orientation' }
    >,
    answer: Extract<
        SkyChartTaskAnswer,
        { kind: 'orientation' }
    >,
    parameters: SkyChartParameters,
    language: Language,
) {
    if (
        parameters.mode
        !== 'visible-hemisphere'
    ) {
        return taskResult(
            task,
            0,
            0,
            [],
            language,
        )
    }

    let earned = 0
    let maximum = 0
    const items: SkyChartTaskItemEvaluation[] = []

    if (task.askLatitude) {
        maximum += 1

        const correct = (
            answer.latitudeDeg !== null
            && Math.abs(
                answer.latitudeDeg
                - parameters.latitudeDeg,
            ) <= LATITUDE_TOLERANCE_DEG
        )

        if (correct) {
            earned += 1
        }

        items.push(itemResult(
            'latitude',
            correct ? 'correct' : 'incorrect',
            (
                `${parameters.latitudeDeg.toFixed(1)}°`
                + ` (±${LATITUDE_TOLERANCE_DEG}°)`
            ),
        ))
    }

    if (task.askSiderealTime) {
        maximum += 1

        const correct = (
            answer.siderealTimeHours !== null
            && circularHourDifference(
                answer.siderealTimeHours,
                parameters.siderealTimeHours,
            )
            <= SIDEREAL_TIME_TOLERANCE_HOURS
        )

        if (correct) {
            earned += 1
        }

        items.push(itemResult(
            'sidereal-time',
            correct ? 'correct' : 'incorrect',
            (
                `${parameters.siderealTimeHours.toFixed(1)} ${text[language].hours}`
                + ` (±${SIDEREAL_TIME_TOLERANCE_HOURS} ${text[language].hours})`
            ),
        ))
    }

    return taskResult(
        task,
        earned,
        maximum,
        items,
        language,
    )
}


export function evaluateSkyChartExercise(
    session: SkyChartSessionState,
    catalog: readonly CatalogStar[],
    constellations: readonly BoundStellariumConstellation[],
    language: Language,
): SkyChartExerciseEvaluationResult {
    const markerStatuses: Record<
        string,
        SkyChartMarkerEvaluationStatus
    > = {}
    const results: SkyChartTaskEvaluationResult[] = []

    let asterismEvaluation: (
        SkyChartEvaluation | null
    ) = null

    for (
        const task
        of session.exercise.tasks
    ) {
        const answer = (
            session.answersByTaskId[task.id]
        )
        const chart = session.exercise.charts.find(
            (currentChart) => (
                currentChart.id === task.chartId
            ),
        )

        if (!answer || !chart) {
            continue
        }

        if (
            task.kind === 'reference-points'
            && answer.kind === 'reference-points'
        ) {
            results.push(
                evaluateReferencePoints(
                    task,
                    answer,
                    chart.parameters,
                    markerStatuses,
                    language,
                ),
            )
            continue
        }

        if (
            task.kind === 'boundary-crossings'
            && answer.kind === 'boundary-crossings'
        ) {
            results.push(
                evaluateBoundaryCrossings(
                    task,
                    answer,
                    chart.parameters,
                    markerStatuses,
                    language,
                ),
            )
            continue
        }

        if (
            task.kind === 'stars'
            && answer.kind === 'stars'
        ) {
            results.push(
                evaluateStars(
                    task,
                    answer,
                    catalog,
                    chart.parameters,
                    markerStatuses,
                    language,
                ),
            )
            continue
        }

        if (
            task.kind === 'messier'
            && answer.kind === 'messier'
        ) {
            results.push(
                evaluateMessier(
                    task,
                    answer,
                    chart.parameters,
                    markerStatuses,
                    language,
                ),
            )
            continue
        }

        if (
            task.kind === 'asterisms'
            && answer.kind === 'asterisms'
        ) {
            const projectedStars = (
                projectSkyChart(
                    catalog,
                    chart.parameters,
                )
            )

            asterismEvaluation = evaluateSkyChart(
                projectedStars,
                constellations,
                answer.lines,
            )

            results.push(
                taskResult(
                    task,
                    (
                        asterismEvaluation
                            .correctConstellationCount
                    ),
                    (
                        asterismEvaluation
                            .checkedConstellationCount
                    ),
                    // Недостающие эталонные линии
                    // показаны на карте, текст не нужен.
                    asterismEvaluation.constellations.map(
                        (constellation) => ({
                            key: constellation.iau,
                            status: constellation.isCorrect
                                ? 'correct'
                                : 'incorrect',
                        }),
                    ),
                    language,
                ),
            )

            continue
        }

        if (
            task.kind === 'orientation'
            && answer.kind === 'orientation'
        ) {
            results.push(
                evaluateOrientation(
                    task,
                    answer,
                    chart.parameters,
                    language,
                ),
            )
        }
    }

    const earnedScore = results.reduce(
        (sum, result) => (
            sum + result.earnedScore
        ),
        0,
    )
    const maxScore = results.reduce(
        (sum, result) => (
            sum + result.maxScore
        ),
        0,
    )

    return {
        earnedScore: roundedScore(
            earnedScore,
        ),
        maxScore: roundedScore(maxScore),
        scorePercent: maxScore > 0
            ? roundPercent(
                earnedScore
                / maxScore
                * 100,
            )
            : 0,
        tasks: results,
        markerStatuses,
        asterismEvaluation,
    }
}


// Итоги строк одного задания по key — для отметок в его панели.
// Без проверки (или для задания без итога) отметок нет.
export function taskItemEvaluations(
    evaluation: SkyChartExerciseEvaluationResult | null,
    taskId: string | undefined,
): ReadonlyMap<string, SkyChartTaskItemEvaluation> | null {
    const taskEvaluation = evaluation?.tasks.find(
        (currentTask) => currentTask.taskId === taskId,
    )

    return taskEvaluation
        ? new Map(taskEvaluation.items.map((item) => [item.key, item]))
        : null
}
