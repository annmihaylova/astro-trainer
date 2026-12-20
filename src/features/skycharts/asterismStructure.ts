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
 * Правило владельца проекта (19 декабря 2026): если
 * структура на месте, за мелочи не штрафуем.
 *
 * 1. Звёзды почти на одной прямой. Среднюю можно пропустить
 *    (пояс Ориона, Гиады) или провести линию через другую
 *    звезду на том же отрезке.
 * 2. Короткий кончик к слабой звезде, если сама ветка есть
 *    (кончики ушей Зайца).
 *
 * Зигзаг Кассиопеи, крыло Лебедя или ручка ковша под эти
 * правила не попадают: там важна каждая звезда.
 */

// Отклонение средней звезды от прямой в долях длины отрезка.
const MAX_BEND = 0.13
// Если от средней звезды отходит ветка, она важнее.
const MAX_BEND_AT_BRANCH = 0.06
// На карте меньше градуса почти незаметно: в мелких фигурах
// допускаем изгиб побольше.
const UNNOTICEABLE_OFFSET_DEG = 0.6
const MAX_UNNOTICEABLE_BEND = 0.2

// Слабую среднюю звезду легко не заметить, поэтому мимо неё
// можно пройти и с большим изгибом (σ и ω Большого Пса).
const FAINT_MIDDLE_MAGNITUDE = 3.4
const MAX_BEND_PAST_FAINT = 0.2

const MAX_CHAIN_LINES = 5

// Кончик: доля от длины всей фигуры и яркость последней звезды.
const MAX_TIP_SHARE = 0.07
const MIN_TIP_MAGNITUDE = 3.5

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
    // Линии эталона, вместо которых проведена почти такая же прямая.
    coveredLineIds: ReadonlySet<string>
    // Линии пользователя, которые эту прямую образуют.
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

function isOnSegment(
    starId: string,
    startStarId: string,
    endStarId: string,
    maxBend: number,
    sky: AsterismSky,
) {
    const star = sky.get(starId)?.vector
    const start = sky.get(startStarId)?.vector
    const end = sky.get(endStarId)?.vector

    if (!star || !start || !end) {
        return false
    }

    const length = arcDeg(start, end)

    if (
        length === 0
        || arcDeg(start, star) >= length
        || arcDeg(end, star) >= length
    ) {
        return false
    }

    const offset = Math.abs(Math.asin(clamp(
        dotProduct(normalizeVector(crossProduct(start, end)), star),
        -1,
        1,
    ))) * RAD_TO_DEG
    const bend = offset / length

    return (
        bend <= maxBend
        || (
            offset <= UNNOTICEABLE_OFFSET_DEG
            && bend <= MAX_UNNOTICEABLE_BEND
        )
    )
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
 * Все цепочки эталона, которые выглядят как одна прямая.
 * Отдельная линия — тоже цепочка: её можно провести
 * через лишнюю звезду на том же отрезке.
 */
export function findStraightChains(
    lines: readonly SkyChartLine[],
    sky: AsterismSky,
): StraightChain[] {
    const neighbours = buildNeighbours(lines)
    const chains: StraightChain[] = []

    function maxBendPast(starId: string) {
        if ((sky.get(starId)?.magnitude ?? 0) >= FAINT_MIDDLE_MAGNITUDE) {
            return MAX_BEND_PAST_FAINT
        }

        return (neighbours.get(starId)?.length ?? 0) > 2
            ? MAX_BEND_AT_BRANCH
            : MAX_BEND
    }

    function isStraight(starIds: readonly string[]) {
        const startStarId = starIds[0]
        const endStarId = starIds[starIds.length - 1]

        return starIds.slice(1, -1).every((starId) => isOnSegment(
            starId,
            startStarId,
            endStarId,
            maxBendPast(starId),
            sky,
        ))
    }

    function extend(
        starIds: readonly string[],
        lineIds: readonly string[],
    ) {
        const lastStarId = starIds[starIds.length - 1]

        // Каждую цепочку берём один раз, а не с обоих концов.
        if (starIds[0] < lastStarId && isStraight(starIds)) {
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
                    MAX_BEND_AT_BRANCH,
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

    for (const chain of findStraightChains(referenceLines, sky)) {
        const path = findStraightPath(chain, userNeighbours, sky)

        // Путь по самому эталону ничего не добавляет.
        if (!path || path.every((lineId) => referenceLineIds.has(lineId))) {
            continue
        }

        for (const lineId of chain.lineIds) {
            if (!userLineIds.has(lineId)) {
                coveredLineIds.add(lineId)
            }
        }

        path.forEach((lineId) => usedLineIds.add(lineId))
    }

    return { coveredLineIds, usedLineIds }
}

// Короткие кончики веток, без которых фигура та же.
export function findTipLineIds(
    lines: readonly SkyChartLine[],
    sky: AsterismSky,
) {
    const neighbours = buildNeighbours(lines)
    const lengths = new Map(lines.map((line) => {
        const start = sky.get(line.startStarId)?.vector
        const end = sky.get(line.endStarId)?.vector

        return [line.id, start && end ? arcDeg(start, end) : 0]
    }))
    const totalLength = [...lengths.values()].reduce(
        (sum, length) => sum + length,
        0,
    )
    const tipLineIds = new Set<string>()

    for (const [starId, starLines] of neighbours) {
        const [line] = starLines

        if (
            starLines.length === 1
            && neighbours.get(otherEnd(line, starId))?.length === 2
            && (sky.get(starId)?.magnitude ?? 0) >= MIN_TIP_MAGNITUDE
            && (lengths.get(line.id) ?? 0) <= totalLength * MAX_TIP_SHARE
        ) {
            tipLineIds.add(line.id)
        }
    }

    return tipLineIds
}
