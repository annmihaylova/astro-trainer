import {
    clamp,
    crossProduct,
    dotProduct,
    normalizeVector,
    RAD_TO_DEG,
    vectorFromRaDec,
} from './math'
import type { Vector3 } from './math'
import type { ProjectedStar, SkyChartLine } from './types'

/*
 * Что в рисунке созвездия неважно для структуры.
 * Правило владельца проекта: если общая форма на месте,
 * за мелочи не штрафуем. Пороги подобраны по разметке
 * спорных рисунков (26 декабря 2026).
 *
 * 1. Одну неяркую звезду можно пропустить, если форма почти
 *    не меняется. Звёзды точно на прямой — сколько угодно.
 * 2. Конец ветки к неяркой звезде можно не рисовать.
 *    Чем слабее звезда, тем длиннее он может быть.
 * 3. Вместо нужной звезды можно взять соседнюю с ней.
 * 4. Не хватает одной короткой линии контура — не страшно.
 *
 * Лишние линии и ветки — ошибка в любом созвездии.
 *
 * Почти все пороги заданы в долях длины фигуры, поэтому
 * маленькие созвездия (Лира, Возничий, Кассиопея)
 * нужно рисовать точно.
 */

// 1. Звезда на прямой: отклонение в долях длины отрезка.
const MAX_STRAIGHT_BEND = 0.06
// На карте меньше градуса почти незаметно: линию можно вести
// через лишнюю звезду, если она отклоняется не сильнее.
const UNNOTICEABLE_OFFSET_DEG = 0.6
const MAX_UNNOTICEABLE_BEND = 0.2
const MAX_CHAIN_LINES = 5
// Пропуск одной звезды не на прямой. Яркие пропускать нельзя:
// Мицар в ручке ковша обязателен.
const MIN_SKIPPED_MAGNITUDE = 2.8
const MAX_SKIPPED_OFFSET_DEG = 3
// Срезать можно только едва заметный изгиб (τ Тельца, 163°).
// Серп Льва и крыло Лебедя (142°) — уже нельзя.
const MIN_SKIPPED_ANGLE_DEG = 150
const MAX_SKIPPING_LINE_SHARE = 0.25

// 2. Конец ветки: доля от длины фигуры и яркость последней звезды.
const MAX_TIP_SHARE = 0.07
const MAX_BRANCH_END_SHARE = 0.14
const MIN_LINES_FOR_BRANCH_END = 7
const MIN_TIP_MAGNITUDE = 3.5
// Совсем слабую звезду легко не заметить: такой конец может
// отходить и от звезды, где сходятся несколько линий.
const MAX_FAINT_TIP_SHARE = 0.12
const FAINT_TIP_MAGNITUDE = 4.4
// Хвост из едва заметных звёзд может быть любой длины.
const BARELY_VISIBLE_MAGNITUDE = 5
// В фигуре из нескольких линий (Овен) важна каждая.
const MIN_LINES_FOR_FAINT_TIP = 5

// 3. Соседняя звезда, которой нет в фигуре: расстояние
// до нужной в градусах и в долях самой короткой её линии.
const MAX_END_NEIGHBOUR_DEG = 3
const MAX_END_NEIGHBOUR_SHARE = 0.35
const MAX_INNER_NEIGHBOUR_DEG = 1
const MAX_INNER_NEIGHBOUR_SHARE = 0.15
const MAX_NEIGHBOUR_FADING = 1
// Соседняя звезда самой фигуры (δ и ε в поясе Ориона, γ и δ Тельца)
// или короткий кончик рядом (носик чайника Стрельца).
const MAX_FIGURE_NEIGHBOUR_DEG = 2.2
const MAX_FIGURE_NEIGHBOUR_SHARE = 0.032
const MAX_PASSED_TIP_SHARE = 0.025

// 4. Недостающая линия контура (α — η или δ — θ Льва).
const MAX_CONTOUR_GAP_DEG = 5.5
const MAX_CONTOUR_GAP_SHARE = 0.07
const MIN_LINES_FOR_CONTOUR_GAP = 7

export type AsterismSky = ReadonlyMap<string, {
    vector: Vector3
    magnitude: number
}>

type StraightChain = {
    startStarId: string
    endStarId: string
    lineIds: readonly string[]
}

export type StraightCover = {
    // Линии эталона, вместо которых нарисовано почти то же самое.
    coveredLineIds: ReadonlySet<string>
    // Линии пользователя, которые их заменяют.
    usedLineIds: ReadonlySet<string>
}

export function buildAsterismSky(
    stars: readonly ProjectedStar[],
): AsterismSky {
    return new Map(stars.map((star) => [star.id, {
        vector: vectorFromRaDec(star.raDeg, star.decDeg),
        magnitude: star.magnitude,
    }]))
}

function arcDeg(first: Vector3, second: Vector3) {
    return Math.acos(clamp(dotProduct(first, second), -1, 1)) * RAD_TO_DEG
}

// Насколько звезда отстоит от отрезка. null — звезда вне отрезка.
function measureOffset(
    starId: string,
    startStarId: string,
    endStarId: string,
    sky: AsterismSky,
) {
    const star = sky.get(starId)?.vector
    const start = sky.get(startStarId)?.vector
    const end = sky.get(endStarId)?.vector

    if (!star || !start || !end) {
        return null
    }

    const length = arcDeg(start, end)

    if (
        length === 0
        || arcDeg(start, star) >= length
        || arcDeg(end, star) >= length
    ) {
        return null
    }

    const offset = Math.abs(Math.asin(clamp(
        dotProduct(normalizeVector(crossProduct(start, end)), star),
        -1,
        1,
    ))) * RAD_TO_DEG

    return { offset, length, bend: offset / length }
}

// Расстояние от звезды до отрезка, в том числе до его концов.
export function distanceToLineDeg(
    starId: string,
    line: SkyChartLine,
    sky: AsterismSky,
) {
    const measured = measureOffset(
        starId,
        line.startStarId,
        line.endStarId,
        sky,
    )

    if (measured) {
        return measured.offset
    }

    const star = sky.get(starId)?.vector

    return star
        ? Math.min(...[line.startStarId, line.endStarId].map((id) => {
            const end = sky.get(id)?.vector

            return end ? arcDeg(star, end) : Infinity
        }))
        : Infinity
}

// Угол между линиями к двум соседям при звезде.
function angleDeg(
    starId: string,
    firstStarId: string,
    secondStarId: string,
    sky: AsterismSky,
) {
    const star = sky.get(starId)?.vector
    const first = sky.get(firstStarId)?.vector
    const second = sky.get(secondStarId)?.vector

    if (!star || !first || !second) {
        return 0
    }

    return arcDeg(
        normalizeVector(crossProduct(star, first)),
        normalizeVector(crossProduct(star, second)),
    )
}

function isOnSegment(
    starId: string,
    startStarId: string,
    endStarId: string,
    maxBend: number,
    sky: AsterismSky,
) {
    const measured = measureOffset(starId, startStarId, endStarId, sky)

    return measured !== null && (
        measured.bend <= maxBend
        || (
            measured.offset <= UNNOTICEABLE_OFFSET_DEG
            && measured.bend <= MAX_UNNOTICEABLE_BEND
        )
    )
}

function measureLines(lines: readonly SkyChartLine[], sky: AsterismSky) {
    const lengths = new Map(lines.map((line) => {
        const start = sky.get(line.startStarId)?.vector
        const end = sky.get(line.endStarId)?.vector

        return [line.id, start && end ? arcDeg(start, end) : 0]
    }))
    const totalLength = [...lengths.values()].reduce(
        (sum, length) => sum + length,
        0,
    )

    return { lengths, totalLength }
}

export function measureLength(
    lines: readonly SkyChartLine[],
    sky: AsterismSky,
) {
    return measureLines(lines, sky).totalLength
}

function buildNeighbours(lines: readonly SkyChartLine[]) {
    const neighbours = new Map<string, SkyChartLine[]>()

    for (const line of lines) {
        for (const starId of [line.startStarId, line.endStarId]) {
            neighbours.set(starId, [
                ...(neighbours.get(starId) ?? []),
                line,
            ])
        }
    }

    return neighbours
}

function otherEnd(line: SkyChartLine, starId: string) {
    return line.startStarId === starId ? line.endStarId : line.startStarId
}

/*
 * Все цепочки эталона, вместо которых можно провести прямую.
 * Отдельная линия — тоже цепочка: её можно провести
 * через лишнюю звезду на том же отрезке.
 */
export function findStraightChains(
    lines: readonly SkyChartLine[],
    sky: AsterismSky,
): StraightChain[] {
    const neighbours = buildNeighbours(lines)
    const { totalLength } = measureLines(lines, sky)
    const chains: StraightChain[] = []

    // Звёзды точно на прямой или одна пропущенная неяркая.
    function keepsShape(starIds: readonly string[]) {
        const startStarId = starIds[0]
        const endStarId = starIds[starIds.length - 1]
        const middleStarIds = starIds.slice(1, -1)
        const isStraight = middleStarIds.every((starId) => {
            const measured = measureOffset(
                starId,
                startStarId,
                endStarId,
                sky,
            )

            return measured !== null && measured.bend <= MAX_STRAIGHT_BEND
        })

        if (isStraight) {
            return true
        }

        const [skippedStarId] = middleStarIds
        const measured = measureOffset(
            skippedStarId,
            startStarId,
            endStarId,
            sky,
        )

        return (
            middleStarIds.length === 1
            && neighbours.get(skippedStarId)?.length === 2
            && (sky.get(skippedStarId)?.magnitude ?? 0)
                >= MIN_SKIPPED_MAGNITUDE
            && measured !== null
            && angleDeg(skippedStarId, startStarId, endStarId, sky)
                >= MIN_SKIPPED_ANGLE_DEG
            && measured.offset <= MAX_SKIPPED_OFFSET_DEG
            && measured.length <= totalLength * MAX_SKIPPING_LINE_SHARE
        )
    }

    function extend(
        starIds: readonly string[],
        lineIds: readonly string[],
    ) {
        const lastStarId = starIds[starIds.length - 1]

        // Каждую цепочку берём один раз, а не с обоих концов.
        if (starIds[0] < lastStarId && keepsShape(starIds)) {
            chains.push({
                startStarId: starIds[0],
                endStarId: lastStarId,
                lineIds,
            })
        }

        if (lineIds.length === MAX_CHAIN_LINES) {
            return
        }

        for (const line of neighbours.get(lastStarId) ?? []) {
            const nextStarId = otherEnd(line, lastStarId)

            if (!starIds.includes(nextStarId)) {
                extend([...starIds, nextStarId], [...lineIds, line.id])
            }
        }
    }

    for (const starId of neighbours.keys()) {
        extend([starId], [])
    }

    return chains.filter((chain) => chain.lineIds.length > 0)
}

// Путь по линиям пользователя, который не отходит от прямой.
function findStraightPath(
    { startStarId, endStarId }: StraightChain,
    userNeighbours: ReadonlyMap<string, readonly SkyChartLine[]>,
    sky: AsterismSky,
) {
    const pathByStarId = new Map<string, readonly string[]>([
        [startStarId, []],
    ])
    const queue = [startStarId]

    for (const starId of queue) {
        const path = pathByStarId.get(starId) ?? []

        for (const line of userNeighbours.get(starId) ?? []) {
            const nextStarId = otherEnd(line, starId)

            if (nextStarId === endStarId) {
                return [...path, line.id]
            }

            if (
                !pathByStarId.has(nextStarId)
                && isOnSegment(
                    nextStarId,
                    startStarId,
                    endStarId,
                    MAX_STRAIGHT_BEND,
                    sky,
                )
            ) {
                pathByStarId.set(nextStarId, [...path, line.id])
                queue.push(nextStarId)
            }
        }
    }

    return null
}

type Replacement = {
    coveredLineIds: readonly string[]
    usedLineIds: readonly string[]
}

function findLineBetween(
    lines: readonly SkyChartLine[],
    firstStarId: string,
    secondStarId: string,
) {
    return lines.find((line) => (
        (
            line.startStarId === firstStarId
            && line.endStarId === secondStarId
        )
        || (
            line.startStarId === secondStarId
            && line.endStarId === firstStarId
        )
    ))
}

/*
 * Линия эталона from — base, которую довели до соседней звезды
 * фигуры: from — near. Отрезок near — base тоже нарисован.
 */
function findLinesToFigureNeighbours(
    referenceLines: readonly SkyChartLine[],
    newLines: readonly SkyChartLine[],
    userLineIds: ReadonlySet<string>,
    sky: AsterismSky,
) {
    const { lengths, totalLength } = measureLines(referenceLines, sky)
    const neighbours = buildNeighbours(referenceLines)
    const replacements: Replacement[] = []

    for (const shortLine of referenceLines) {
        const length = lengths.get(shortLine.id) ?? 0

        if (!userLineIds.has(shortLine.id)) {
            continue
        }

        for (const nearStarId of [
            shortLine.startStarId,
            shortLine.endStarId,
        ]) {
            const isTip = neighbours.get(nearStarId)?.length === 1
            const isClose = (
                length <= MAX_FIGURE_NEIGHBOUR_DEG
                && length <= totalLength * MAX_FIGURE_NEIGHBOUR_SHARE
            ) || (
                isTip && length <= totalLength * MAX_PASSED_TIP_SHARE
            )

            if (!isClose) {
                continue
            }

            const baseStarId = otherEnd(shortLine, nearStarId)

            for (const line of neighbours.get(baseStarId) ?? []) {
                const newLine = findLineBetween(
                    newLines,
                    otherEnd(line, baseStarId),
                    nearStarId,
                )

                if (newLine) {
                    replacements.push({
                        coveredLineIds: [line.id],
                        usedLineIds: [newLine.id],
                    })
                }
            }
        }
    }

    return replacements
}

/*
 * Две звезды фигуры стоят почти рядом, и неяркую пропустили:
 * все её линии проведены к соседке (σ и ε Большого Пса).
 */
function findMergedStars(
    referenceLines: readonly SkyChartLine[],
    newLines: readonly SkyChartLine[],
    sky: AsterismSky,
) {
    const { lengths, totalLength } = measureLines(referenceLines, sky)
    const replacements: Replacement[] = []

    for (const [starId, lines] of buildNeighbours(referenceLines)) {
        if (
            lines.length < 2
            || (sky.get(starId)?.magnitude ?? 0) < MIN_SKIPPED_MAGNITUDE
        ) {
            continue
        }

        for (const shortLine of lines) {
            const length = lengths.get(shortLine.id) ?? 0

            if (
                length > MAX_FIGURE_NEIGHBOUR_DEG
                || length > totalLength * MAX_FIGURE_NEIGHBOUR_SHARE
            ) {
                continue
            }

            const nearStarId = otherEnd(shortLine, starId)
            // Соседка должна стоять на продолжении одной из линий:
            // хвост Скорпиона на ι¹ поворачивает, его срезать нельзя.
            const isOnLine = lines.some((line) => (
                line !== shortLine
                && angleDeg(
                    starId,
                    nearStarId,
                    otherEnd(line, starId),
                    sky,
                ) >= MIN_SKIPPED_ANGLE_DEG
            ))

            if (!isOnLine) {
                continue
            }

            const drawnLines = lines.flatMap((line) => (
                line === shortLine
                    ? []
                    : findLineBetween(
                        newLines,
                        otherEnd(line, starId),
                        nearStarId,
                    ) ?? []
            ))

            if (drawnLines.length === lines.length - 1) {
                replacements.push({
                    coveredLineIds: lines.map((line) => line.id),
                    usedLineIds: drawnLines.map((line) => line.id),
                })
            }
        }
    }

    return replacements
}

/*
 * Вместо звезды фигуры взята соседняя, которой в фигуре нет:
 * все линии звезды проведены к ней.
 */
function findNeighbourStars(
    referenceLines: readonly SkyChartLine[],
    newLines: readonly SkyChartLine[],
    sky: AsterismSky,
) {
    const { lengths } = measureLines(referenceLines, sky)
    const neighbours = buildNeighbours(referenceLines)
    const newStarIds = [...buildNeighbours(newLines).keys()].filter(
        (starId) => !neighbours.has(starId),
    )
    const replacements: Replacement[] = []

    for (const [starId, lines] of neighbours) {
        const star = sky.get(starId)
        const shortest = Math.min(
            ...lines.map((line) => lengths.get(line.id) ?? 0),
        )
        const [maxDistance, maxShare] = lines.length === 1
            ? [MAX_END_NEIGHBOUR_DEG, MAX_END_NEIGHBOUR_SHARE]
            : [MAX_INNER_NEIGHBOUR_DEG, MAX_INNER_NEIGHBOUR_SHARE]

        for (const newStarId of newStarIds) {
            const newStar = sky.get(newStarId)

            if (!star || !newStar) {
                continue
            }

            const distance = arcDeg(star.vector, newStar.vector)

            if (
                distance > maxDistance
                || distance > shortest * maxShare
                || newStar.magnitude > star.magnitude + MAX_NEIGHBOUR_FADING
            ) {
                continue
            }

            const drawnLines = lines.flatMap((line) => (
                findLineBetween(
                    newLines,
                    otherEnd(line, starId),
                    newStarId,
                ) ?? []
            ))

            if (drawnLines.length === lines.length) {
                replacements.push({
                    coveredLineIds: lines.map((line) => line.id),
                    usedLineIds: drawnLines.map((line) => line.id),
                })
            }
        }
    }

    return replacements
}

export function findStraightCover(
    referenceLines: readonly SkyChartLine[],
    userLines: readonly SkyChartLine[],
    sky: AsterismSky,
): StraightCover {
    const userLineIds = new Set(userLines.map((line) => line.id))
    const referenceLineIds = new Set(referenceLines.map((line) => line.id))
    const userNeighbours = buildNeighbours(userLines)
    const coveredLineIds = new Set<string>()
    const usedLineIds = new Set<string>()

    // Если линии эталона и так нарисованы, замена к ним — лишняя линия.
    function replace(
        lineIds: readonly string[],
        drawnLineIds: readonly string[],
    ) {
        const missingLineIds = lineIds.filter(
            (lineId) => !userLineIds.has(lineId),
        )

        if (missingLineIds.length > 0) {
            missingLineIds.forEach((lineId) => coveredLineIds.add(lineId))
            drawnLineIds.forEach((lineId) => usedLineIds.add(lineId))
        }
    }

    for (const chain of findStraightChains(referenceLines, sky)) {
        const path = findStraightPath(chain, userNeighbours, sky)

        // Путь по самому эталону ничего не добавляет.
        if (path && !path.every((lineId) => referenceLineIds.has(lineId))) {
            replace(chain.lineIds, path)
        }
    }

    const newLines = userLines.filter(
        (line) => !referenceLineIds.has(line.id),
    )

    for (const replacement of [
        ...findLinesToFigureNeighbours(
            referenceLines,
            newLines,
            userLineIds,
            sky,
        ),
        ...findMergedStars(referenceLines, newLines, sky),
        ...findNeighbourStars(referenceLines, newLines, sky),
    ]) {
        replace(replacement.coveredLineIds, replacement.usedLineIds)
    }

    return { coveredLineIds, usedLineIds }
}

// Хвосты из едва заметных звёзд: снимаем их с концов фигуры
// по одному отрезку, пока на конце не окажется звезда поярче.
function findBarelyVisibleTailIds(
    lines: readonly SkyChartLine[],
    sky: AsterismSky,
) {
    const tailLineIds = new Set<string>()

    if (lines.length < MIN_LINES_FOR_FAINT_TIP) {
        return tailLineIds
    }

    let hasShrunk = true

    while (hasShrunk) {
        hasShrunk = false

        const restLines = lines.filter((line) => !tailLineIds.has(line.id))

        for (const [starId, starLines] of buildNeighbours(restLines)) {
            if (
                starLines.length === 1
                && (sky.get(starId)?.magnitude ?? 0)
                    >= BARELY_VISIBLE_MAGNITUDE
            ) {
                tailLineIds.add(starLines[0].id)
                hasShrunk = true
            }
        }
    }

    return tailLineIds
}

// Кончики веток, без которых фигура та же.
export function findTipLineIds(
    lines: readonly SkyChartLine[],
    sky: AsterismSky,
) {
    const neighbours = buildNeighbours(lines)
    const { lengths, totalLength } = measureLines(lines, sky)
    const tipLineIds = findBarelyVisibleTailIds(lines, sky)

    for (const [starId, starLines] of neighbours) {
        const [line] = starLines

        if (starLines.length !== 1) {
            continue
        }

        const magnitude = sky.get(starId)?.magnitude ?? 0
        const share = (lengths.get(line.id) ?? 0) / totalLength
        const baseLineCount = (
            neighbours.get(otherEnd(line, starId))?.length ?? 0
        )

        if (
            (
                baseLineCount === 2
                && magnitude >= MIN_TIP_MAGNITUDE
                && share <= (
                    lines.length >= MIN_LINES_FOR_BRANCH_END
                        ? MAX_BRANCH_END_SHARE
                        : MAX_TIP_SHARE
                )
            )
            || (
                lines.length >= MIN_LINES_FOR_FAINT_TIP
                && baseLineCount > 1
                && magnitude >= FAINT_TIP_MAGNITUDE
                && share <= MAX_FAINT_TIP_SHARE
            )
        ) {
            tipLineIds.add(line.id)
        }
    }

    return tipLineIds
}

function isConnected(
    lines: readonly SkyChartLine[],
    startStarId: string,
    endStarId: string,
) {
    const neighbours = buildNeighbours(lines)
    const reached = new Set([startStarId])

    for (const starId of reached) {
        for (const line of neighbours.get(starId) ?? []) {
            reached.add(otherEnd(line, starId))
        }
    }

    return reached.has(endStarId)
}

/*
 * Короткая линия контура, без которой фигура не распадается.
 * Простить можно только одну такую линию
 * и только если ничего лишнего не нарисовано.
 */
export function isSmallContourGap(
    missingLine: SkyChartLine,
    referenceLines: readonly SkyChartLine[],
    sky: AsterismSky,
) {
    const { lengths, totalLength } = measureLines(referenceLines, sky)
    const length = lengths.get(missingLine.id) ?? 0

    return (
        referenceLines.length >= MIN_LINES_FOR_CONTOUR_GAP
        && length <= MAX_CONTOUR_GAP_DEG
        && length <= totalLength * MAX_CONTOUR_GAP_SHARE
        && isConnected(
            referenceLines.filter((line) => line.id !== missingLine.id),
            missingLine.startStarId,
            missingLine.endStarId,
        )
    )
}
