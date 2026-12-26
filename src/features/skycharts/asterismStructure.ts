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
 * 2. Кончик к слабой звезде (кончики ушей Зайца, конец
 *    крыла Лебедя). Чем слабее звезда, тем длиннее он может быть,
 *    а хвост из звёзд 5ᵐ и слабее можно не рисовать целиком
 *    (концы дуги Южной Короны).
 * 3. Мелкий угол, почти незаметный на фоне всей фигуры: его
 *    можно срезать мимо неяркой звезды (ι¹ в хвосте Скорпиона).
 * 4. Линия через короткий кончик рядом с нужной звездой
 *    (носик чайника Стрельца: γ — η — ε вместо γ — ε).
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
// В фигуре побольше конец длинной ветки может быть длиннее:
// сама ветка остаётся (λ — ο Тельца).
const MAX_BRANCH_END_SHARE = 0.14
const MIN_LINES_FOR_BRANCH_END = 7
const MIN_TIP_MAGNITUDE = 3.5
// Совсем слабую звезду легко не заметить: такой кончик может быть
// длиннее и отходить от звезды, где сходятся несколько линий.
const MAX_FAINT_TIP_SHARE = 0.12
const FAINT_TIP_MAGNITUDE = 4.4
// Хвост из едва заметных звёзд может быть любой длины.
const BARELY_VISIBLE_MAGNITUDE = 5
// В фигуре из нескольких линий (Овен) важна каждая.
const MIN_LINES_FOR_FAINT_TIP = 5

// Мелкий угол: насколько его вершина отстоит от прямой —
// в долях длины всей фигуры и в долях самой прямой.
const MAX_CORNER_SHARE = 0.025
const MAX_CORNER_BEND = 0.5
// Срезать угол можно только мимо неяркой звезды:
// Мицар в ручке ковша пропускать нельзя.
const MIN_CUT_CORNER_MAGNITUDE = 2.9
// Мимо слабой звезды угол можно срезать и покрупнее,
// если он пологий (ψ Парусов).
const FAINT_CORNER_MAGNITUDE = 3.5
const MAX_FAINT_CORNER_SHARE = 0.045
const MAX_FAINT_CORNER_BEND = 0.25

// Кончик, через который можно провести линию:
// доля от длины всей фигуры.
const MAX_PASSED_TIP_SHARE = 0.025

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

    return { offset, bend: offset / length }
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

type Replacement = {
    coveredLineIds: readonly string[]
    usedLineId: string
}

// Угол эталона start — corner — end, срезанный линией start — end.
function findCutCorners(
    referenceLines: readonly SkyChartLine[],
    newLines: readonly SkyChartLine[],
    sky: AsterismSky,
) {
    const { totalLength } = measureLines(referenceLines, sky)
    const cutCorners: Replacement[] = []

    for (const [cornerStarId, lines] of buildNeighbours(referenceLines)) {
        const magnitude = sky.get(cornerStarId)?.magnitude ?? 0

        if (lines.length !== 2 || magnitude < MIN_CUT_CORNER_MAGNITUDE) {
            continue
        }

        const ends = lines.map((line) => otherEnd(line, cornerStarId))
        const measured = measureOffset(cornerStarId, ends[0], ends[1], sky)
        const cutLine = newLines.find((line) => (
            ends.includes(line.startStarId) && ends.includes(line.endStarId)
        ))

        if (
            cutLine
            && measured
            && (
                (
                    measured.bend <= MAX_CORNER_BEND
                    && measured.offset <= totalLength * MAX_CORNER_SHARE
                )
                || (
                    magnitude >= FAINT_CORNER_MAGNITUDE
                    && measured.bend <= MAX_FAINT_CORNER_BEND
                    && measured.offset
                        <= totalLength * MAX_FAINT_CORNER_SHARE
                )
            )
        ) {
            cutCorners.push({
                coveredLineIds: lines.map((line) => line.id),
                usedLineId: cutLine.id,
            })
        }
    }

    return cutCorners
}

// Линия эталона from — base, проведённая через кончик: from — tip — base.
function findLinesThroughTips(
    referenceLines: readonly SkyChartLine[],
    newLines: readonly SkyChartLine[],
    userLineIds: ReadonlySet<string>,
    sky: AsterismSky,
) {
    const { lengths, totalLength } = measureLines(referenceLines, sky)
    const neighbours = buildNeighbours(referenceLines)
    const linesThroughTips: Replacement[] = []

    for (const [tipStarId, [tipLine, ...otherLines]] of neighbours) {
        if (
            otherLines.length > 0
            || !userLineIds.has(tipLine.id)
            || (lengths.get(tipLine.id) ?? 0)
                > totalLength * MAX_PASSED_TIP_SHARE
        ) {
            continue
        }

        const baseStarId = otherEnd(tipLine, tipStarId)

        for (const line of neighbours.get(baseStarId) ?? []) {
            const fromStarId = otherEnd(line, baseStarId)
            const newLine = newLines.find((candidate) => (
                [candidate.startStarId, candidate.endStarId].includes(tipStarId)
                && otherEnd(candidate, tipStarId) === fromStarId
            ))

            if (newLine) {
                linesThroughTips.push({
                    coveredLineIds: [line.id],
                    usedLineId: newLine.id,
                })
            }
        }
    }

    return linesThroughTips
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

    const newLines = userLines.filter(
        (line) => !referenceLineIds.has(line.id),
    )

    for (const replacement of [
        ...findCutCorners(referenceLines, newLines, sky),
        ...findLinesThroughTips(referenceLines, newLines, userLineIds, sky),
    ]) {
        usedLineIds.add(replacement.usedLineId)

        for (const lineId of replacement.coveredLineIds) {
            if (!userLineIds.has(lineId)) {
                coveredLineIds.add(lineId)
            }
        }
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
