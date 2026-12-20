import {
    buildAsterismSky,
    findStraightCover,
    findTipLineIds,
} from './asterismStructure'
import { clamp } from './math'
import type {
    BoundStellariumConstellation,
} from './stellariumReference'
import type {
    ProjectedStar,
    SkyChartLine,
} from './types'

export type EvaluatedConstellation = {
    iau: string
    name: string
    visibleStarIds: readonly string[]
    referenceLines: readonly SkyChartLine[]
    correctLineIds: ReadonlySet<string>
    missingLineIds: ReadonlySet<string>
    // Линии пользователя, которые касаются звёзд этого созвездия,
    // но не входят в выбранный вариант эталона (и не принадлежат
    // соседнему созвездию). Одна лишняя ветка допускается,
    // больше — созвездие неверно.
    extraLineIds: ReadonlySet<string>
    isCorrect: boolean
    matchedByAlternative: boolean
}

export type SkyChartEvaluation = {
    constellations: readonly EvaluatedConstellation[]
    correctConstellationIds: ReadonlySet<string>
    incorrectConstellationIds: ReadonlySet<string>
    correctLineIds: ReadonlySet<string>
    extraLineIds: ReadonlySet<string>
    missingLines: readonly SkyChartLine[]
    checkedConstellationCount: number
    correctConstellationCount: number
    incorrectConstellationCount: number
    extraLineCount: number
    missingLineCount: number
    scorePercent: number
    isPerfect: boolean
}

const BIG_DIPPER_HIP_IDS = {
    dubhe: 54061,
    merak: 53910,
    phecda: 58001,
    megrez: 59774,
    alioth: 62956,
    mizar: 65378,
    alkaid: 67301,
} as const

/*
 * Линии эталона Stellarium, без которых фигура
 * всё равно узнаваема. Решения владельца
 * проекта (калибровка 7 августа 2026,
 * дубина Ориона и Заяц — 19 декабря 2026):
 * - Орион засчитывается без головы, щита
 *   и дубины: хватает «песочных часов»;
 * - Заяц — без перемычки α — β;
 * - Большой Пёс — без хвостика ν² — ξ²;
 * - Цефей — без внутренней диагонали «домика»;
 * - Волопас — без концевого отрезка
 *   (ζ — Арктур) или маленькой нижней ветки
 *   из двух отрезков (Арктур — η — υ).
 *
 * Пары заданы номерами HIP. Общие для всех
 * созвездий послабления (звёзды на одной
 * прямой, кончики) — в asterismStructure.ts.
 */
const OPTIONAL_LINE_HIP_PAIRS: Readonly<
    Record<string, readonly (readonly [number, number])[]>
> = {
    ORI: [
        // Голова: Беллатрикс — Мейсса — Бетельгейзе.
        [25336, 26207],
        [26207, 27989],
        // Щит: Беллатрикс — π-звёзды Ориона.
        [25336, 22449],
        [22449, 22549],
        [22549, 22730],
        [22730, 23123],
        // Тот же отрезок щита в новых версиях Stellarium.
        [22730, 22797],
        [22797, 23123],
        [22449, 22509],
        [22509, 22845],
        // Дубина над Бетельгейзе.
        [27989, 28614],
        [28614, 29038],
        [28614, 29426],
        [29038, 29426],
        [29038, 27913],
        [29426, 29434],
        [29434, 28716],
        [28716, 27913],
    ],
    LEP: [
        // Перемычка α — β.
        [25985, 25606],
    ],
    CMA: [
        // Хвостик к слабой звезде: ν² — ξ².
        [31592, 31416],
    ],
    CEP: [
        // Внутренняя диагональ ι — β.
        [112724, 106032],
    ],
    BOO: [
        // Концевой отрезок ζ — Арктур.
        [71795, 69673],
        // Нижняя ветка Арктур — η — υ.
        [69673, 67927],
        [67927, 67459],
    ],
}

/*
 * Линии, которых нет в Stellarium, но так часто
 * рисуют. Требовать их нельзя, но и лишними
 * они не считаются.
 */
const FAMILIAR_LINE_HIP_PAIRS: Readonly<
    Record<string, readonly (readonly [number, number])[]>
> = {
    // Плечи Ориона: Беллатрикс — Бетельгейзе.
    ORI: [[25336, 27989]],
    // Лапа Большого Пса: Сириус — Мирцам.
    CMA: [[32349, 30324]],
}

/*
 * Привычная линия, которая заменяет линии эталона:
 * первая пара нарисована — остальные не нужны.
 */
const REPLACED_LINE_HIP_PAIRS: Readonly<
    Record<string, readonly {
        drawn: readonly [number, number]
        instead: readonly (readonly [number, number])[]
    }[]>
> = {
    // Сириус — Мирцам напрямую, а не через слабую ν².
    CMA: [{
        drawn: [32349, 30324],
        instead: [[32349, 31592], [31592, 30324]],
    }],
}

/*
 * Фигура с одной правдоподобной лишней веткой
 * засчитывается. Веткой считается одна связная
 * цепочка лишних отрезков без развилок и циклов.
 */
const MAX_EXTRA_BRANCH_SEGMENTS = 3

export function buildSkyChartLineId(
    firstStarId: string,
    secondStarId: string,
) {
    return [firstStarId, secondStarId].sort().join('--')
}

function buildLine(firstStarId: string, secondStarId: string): SkyChartLine {
    return {
        id: buildSkyChartLineId(firstStarId, secondStarId),
        startStarId: firstStarId,
        endStarId: secondStarId,
    }
}

function buildVisibleConstellationLines(
    polylines: BoundStellariumConstellation['lines'],
    visibleStarIds: ReadonlySet<string>,
) {
    const referenceLines = new Map<string, SkyChartLine>()

    for (const polyline of polylines) {
        for (
            let starIndex = 1;
            starIndex < polyline.length;
            starIndex += 1
        ) {
            const startStarId = polyline[starIndex - 1]
            const endStarId = polyline[starIndex]

            if (
                !visibleStarIds.has(startStarId)
                || !visibleStarIds.has(endStarId)
            ) {
                continue
            }

            const line = buildLine(startStarId, endStarId)

            if (!referenceLines.has(line.id)) {
                referenceLines.set(line.id, line)
            }
        }
    }

    return [...referenceLines.values()]
}

function buildVisibleConstellationStarIds(
    constellation: BoundStellariumConstellation,
    visibleStarIds: ReadonlySet<string>,
) {
    const constellationStarIds = new Set<string>()

    for (const polyline of constellation.lines) {
        for (const starId of polyline) {
            if (visibleStarIds.has(starId)) {
                constellationStarIds.add(starId)
            }
        }
    }

    return [...constellationStarIds]
}

function buildStarIdByHip(
    visibleStars: readonly ProjectedStar[],
) {
    const starIdByHip = new Map<number, string>()

    for (const star of visibleStars) {
        if (typeof star.hip === 'number') {
            starIdByHip.set(star.hip, star.id)
        }
    }

    return starIdByHip
}

function buildHipLineIds(
    hipPairs: readonly (readonly [number, number])[] = [],
    starIdByHip: ReadonlyMap<number, string>,
) {
    const lineIds = new Set<string>()

    for (const [firstHip, secondHip] of hipPairs) {
        const firstStarId = starIdByHip.get(firstHip)
        const secondStarId = starIdByHip.get(secondHip)

        if (firstStarId && secondStarId) {
            lineIds.add(
                buildSkyChartLineId(firstStarId, secondStarId),
            )
        }
    }

    return lineIds
}

/*
 * true, если лишние линии образуют не больше
 * одной простой цепочки (пути) короче
 * MAX_EXTRA_BRANCH_SEGMENTS отрезков.
 */
function isSingleExtraBranch(lines: readonly SkyChartLine[]) {
    if (lines.length === 0) {
        return true
    }

    if (lines.length > MAX_EXTRA_BRANCH_SEGMENTS) {
        return false
    }

    const neighbours = new Map<string, string[]>()

    for (const line of lines) {
        neighbours.set(line.startStarId, [
            ...(neighbours.get(line.startStarId) ?? []),
            line.endStarId,
        ])
        neighbours.set(line.endStarId, [
            ...(neighbours.get(line.endStarId) ?? []),
            line.startStarId,
        ])
    }

    // Путь: связный, без развилок, рёбер на одно
    // меньше, чем вершин (значит, без циклов).
    if (
        [...neighbours.values()].some((ids) => ids.length > 2)
        || lines.length !== neighbours.size - 1
    ) {
        return false
    }

    const [firstStarId] = neighbours.keys()
    const visited = new Set([firstStarId])
    const stack = [firstStarId]

    while (stack.length > 0) {
        const starId = stack.pop() as string

        for (const nextStarId of neighbours.get(starId) ?? []) {
            if (!visited.has(nextStarId)) {
                visited.add(nextStarId)
                stack.push(nextStarId)
            }
        }
    }

    return visited.size === neighbours.size
}

function buildBigDipperAlternativeLines(
    starIdByHip: ReadonlyMap<number, string>,
) {
    const dubhe = starIdByHip.get(BIG_DIPPER_HIP_IDS.dubhe)
    const merak = starIdByHip.get(BIG_DIPPER_HIP_IDS.merak)
    const phecda = starIdByHip.get(BIG_DIPPER_HIP_IDS.phecda)
    const megrez = starIdByHip.get(BIG_DIPPER_HIP_IDS.megrez)
    const alioth = starIdByHip.get(BIG_DIPPER_HIP_IDS.alioth)
    const mizar = starIdByHip.get(BIG_DIPPER_HIP_IDS.mizar)
    const alkaid = starIdByHip.get(BIG_DIPPER_HIP_IDS.alkaid)

    if (
        !dubhe
        || !merak
        || !phecda
        || !megrez
        || !alioth
        || !mizar
        || !alkaid
    ) {
        return null
    }

    return [
        buildLine(dubhe, merak),
        buildLine(merak, phecda),
        buildLine(phecda, megrez),
        buildLine(megrez, dubhe),
        buildLine(megrez, alioth),
        buildLine(alioth, mizar),
        buildLine(mizar, alkaid),
    ]
}

function missingLinesFrom(
    referenceLines: readonly SkyChartLine[],
    userLineIds: ReadonlySet<string>,
) {
    return referenceLines.filter((line) => !userLineIds.has(line.id))
}

/*
 * Линия привычного рисунка, которую в новой версии ведут через
 * промежуточную звезду, считается нарисованной, если её концы
 * соединены линиями новой версии.
 */
function isCoveredByPath(
    line: SkyChartLine,
    pathLines: readonly SkyChartLine[],
) {
    const reached = new Set([line.startStarId])
    let hasGrown = true

    while (hasGrown && !reached.has(line.endStarId)) {
        hasGrown = false

        for (const { startStarId, endStarId } of pathLines) {
            if (reached.has(startStarId) !== reached.has(endStarId)) {
                reached.add(startStarId)
                reached.add(endStarId)
                hasGrown = true
            }
        }
    }

    return reached.has(line.endStarId)
}

function completionRatio(
    referenceLines: readonly SkyChartLine[],
    missingLines: readonly SkyChartLine[],
) {
    if (referenceLines.length === 0) {
        return 0
    }

    return (
        referenceLines.length - missingLines.length
    ) / referenceLines.length
}

function chooseReferenceVariant(
    fullReferenceLines: readonly SkyChartLine[],
    fullMissingLines: readonly SkyChartLine[],
    alternativeLines: readonly SkyChartLine[] | null,
    alternativeMissingLines: readonly SkyChartLine[],
) {
    if (!alternativeLines) {
        return {
            referenceLines: fullReferenceLines,
            missingLines: fullMissingLines,
            matchedByAlternative: false,
        }
    }

    const fullComplete = fullMissingLines.length === 0
    const alternativeComplete = alternativeMissingLines.length === 0

    if (alternativeComplete && !fullComplete) {
        return {
            referenceLines: alternativeLines,
            missingLines: alternativeMissingLines,
            matchedByAlternative: true,
        }
    }

    if (fullComplete) {
        return {
            referenceLines: fullReferenceLines,
            missingLines: fullMissingLines,
            matchedByAlternative: false,
        }
    }

    const fullCompletion = completionRatio(
        fullReferenceLines,
        fullMissingLines,
    )
    const alternativeCompletion = completionRatio(
        alternativeLines,
        alternativeMissingLines,
    )

    if (alternativeCompletion >= fullCompletion) {
        return {
            referenceLines: alternativeLines,
            missingLines: alternativeMissingLines,
            matchedByAlternative: false,
        }
    }

    return {
        referenceLines: fullReferenceLines,
        missingLines: fullMissingLines,
        matchedByAlternative: false,
    }
}

export function evaluateSkyChart(
    visibleStars: readonly ProjectedStar[],
    constellations: readonly BoundStellariumConstellation[],
    userLines: readonly SkyChartLine[],
): SkyChartEvaluation {
    const visibleStarIds = new Set(visibleStars.map((star) => star.id))
    const userLineIds = new Set(userLines.map((line) => line.id))
    const correctConstellationIds = new Set<string>()
    const incorrectConstellationIds = new Set<string>()
    const validReferenceLineIds = new Set<string>()
    const evaluatedConstellations: EvaluatedConstellation[] = []
    const missingLinesById = new Map<string, SkyChartLine>()
    const starIdByHip = buildStarIdByHip(visibleStars)
    const sky = buildAsterismSky(visibleStars)
    const bigDipperAlternativeLines = buildBigDipperAlternativeLines(
        starIdByHip,
    )

    const lineOwnersById = new Map<string, Set<string>>()
    const constellationReferences: {
        constellation: BoundStellariumConstellation
        fullReferenceLines: readonly SkyChartLine[]
        alternativeLines: readonly SkyChartLine[] | null
        // Рисунки из новых версий Stellarium: засчитываются
        // наравне с привычным, но в ответах не показываются.
        newerVersions: readonly (readonly SkyChartLine[])[]
        familiarLineIds: ReadonlySet<string>
        // Что нарисовано той же прямой, но через другие звёзды.
        straightCoveredIds: ReadonlySet<string>
        straightUsedIds: ReadonlySet<string>
    }[] = []

    function addLineOwner(lineId: string, iau: string) {
        const owners = lineOwnersById.get(lineId)

        if (owners) {
            owners.add(iau)
        } else {
            lineOwnersById.set(lineId, new Set([iau]))
        }
    }

    for (const constellation of constellations) {
        const fullReferenceLines = buildVisibleConstellationLines(
            constellation.lines,
            visibleStarIds,
        )
        const newerVersions = constellation.alternatives
            .map((lines) => buildVisibleConstellationLines(
                lines,
                visibleStarIds,
            ))
            .filter((lines) => lines.length > 0)

        const familiarLineIds = buildHipLineIds(
            FAMILIAR_LINE_HIP_PAIRS[constellation.iau.toUpperCase()],
            starIdByHip,
        )

        for (const lineId of [
            ...newerVersions.flat().map((line) => line.id),
            ...familiarLineIds,
        ]) {
            validReferenceLineIds.add(lineId)
            addLineOwner(lineId, constellation.iau)
        }

        if (fullReferenceLines.length === 0) {
            continue
        }

        const isUrsaMajor = constellation.iau.toUpperCase() === 'UMA'
        const alternativeLines = isUrsaMajor
            ? bigDipperAlternativeLines
            : null

        for (const line of [
            ...fullReferenceLines,
            ...(alternativeLines ?? []),
        ]) {
            validReferenceLineIds.add(line.id)
            addLineOwner(line.id, constellation.iau)
        }

        const straightCovers = [
            fullReferenceLines,
            ...(alternativeLines ? [alternativeLines] : []),
            ...newerVersions,
        ].map((lines) => findStraightCover(lines, userLines, sky))
        const straightUsedIds = new Set(
            straightCovers.flatMap((cover) => [...cover.usedLineIds]),
        )

        for (const lineId of straightUsedIds) {
            validReferenceLineIds.add(lineId)
            addLineOwner(lineId, constellation.iau)
        }

        constellationReferences.push({
            constellation,
            fullReferenceLines,
            alternativeLines,
            newerVersions,
            familiarLineIds,
            straightCoveredIds: new Set(
                straightCovers.flatMap((cover) => [...cover.coveredLineIds]),
            ),
            straightUsedIds,
        })
    }

    function belongsToOtherConstellation(lineId: string, iau: string) {
        const owners = lineOwnersById.get(lineId)

        if (!owners) {
            return false
        }

        return [...owners].some((owner) => owner !== iau)
    }

    const constellationExtraLineIds = new Set<string>()

    for (const {
        constellation,
        fullReferenceLines,
        alternativeLines,
        newerVersions,
        familiarLineIds,
        straightCoveredIds,
        straightUsedIds,
    } of constellationReferences) {
        const fullLineIds = new Set(
            fullReferenceLines.map((line) => line.id),
        )
        const newerLineIds = new Set(
            newerVersions.flat().map((line) => line.id),
        )
        const drawnNewerLines = userLines.filter((line) => (
            newerLineIds.has(line.id) && !fullLineIds.has(line.id)
        ))
        const optionalLineIds = new Set([
            ...buildHipLineIds(
                OPTIONAL_LINE_HIP_PAIRS[constellation.iau.toUpperCase()],
                starIdByHip,
            ),
            ...[fullReferenceLines, ...newerVersions].flatMap(
                (lines) => [...findTipLineIds(lines, sky)],
            ),
            ...(
                REPLACED_LINE_HIP_PAIRS[constellation.iau.toUpperCase()] ?? []
            ).flatMap(({ drawn, instead }) => (
                [...buildHipLineIds([drawn], starIdByHip)].some(
                    (lineId) => userLineIds.has(lineId),
                )
                    ? [...buildHipLineIds(instead, starIdByHip)]
                    : []
            )),
        ])

        // У края карты бывают видны только необязательные линии
        // (щит Ориона, нижняя ветка Волопаса). Рисовать тут нечего,
        // поэтому такое созвездие в баллы не входит.
        if (fullReferenceLines.every(
            (line) => optionalLineIds.has(line.id),
        )) {
            continue
        }

        // Пропуск необязательной линии ошибкой не считается.
        const undrawnLines = missingLinesFrom(
            fullReferenceLines,
            userLineIds,
        ).filter((line) => (
            !optionalLineIds.has(line.id)
            && !straightCoveredIds.has(line.id)
        ))
        const fullMissingLines = undrawnLines.filter(
            (line) => !isCoveredByPath(line, drawnNewerLines),
        )
        const newerComplete = newerVersions.some((lines) => (
            missingLinesFrom(lines, userLineIds)
                .every((line) => (
                    optionalLineIds.has(line.id)
                    || straightCoveredIds.has(line.id)
                ))
        ))
        const alternativeMissingLines = alternativeLines
            ? missingLinesFrom(alternativeLines, userLineIds)
                .filter((line) => !straightCoveredIds.has(line.id))
            : []
        const fullComplete = fullMissingLines.length === 0
        const alternativeComplete = (
            alternativeLines !== null
            && alternativeMissingLines.length === 0
        )
        const selectedVariant = chooseReferenceVariant(
            fullReferenceLines,
            fullMissingLines,
            alternativeLines,
            alternativeMissingLines,
        )
        const constellationStarIds = buildVisibleConstellationStarIds(
            constellation,
            visibleStarIds,
        )
        const constellationStarIdSet = new Set(constellationStarIds)

        // Лишние линии оцениваем относительно выбранного варианта.
        // Одна лишняя ветка допускается (см. isSingleExtraBranch),
        // но всё равно показывается как лишняя.
        // Линии полного эталона Stellarium никогда не считаются
        // лишними: если выбран упрощённый вариант (Ковш), дорисованные
        // официальные линии Большой Медведицы ошибкой не являются.
        // А вот при полном эталоне линии только упрощённого варианта
        // уже лишние.
        const allowedLineIds = new Set([
            ...selectedVariant.referenceLines.map((line) => line.id),
            ...fullLineIds,
            ...newerLineIds,
            ...familiarLineIds,
            ...straightUsedIds,
        ])
        // Лишняя ветка — все лишние отрезки, связанные с фигурой
        // напрямую или через другие лишние отрезки. Иначе длинная
        // цепочка или треугольник учитывались бы только первым
        // отрезком у звезды созвездия.
        const candidateExtraLines = userLines.filter((line) => (
            !allowedLineIds.has(line.id)
            && !belongsToOtherConstellation(
                line.id,
                constellation.iau,
            )
        ))
        const reachedStarIds = new Set([
            ...constellationStarIdSet,
            ...newerVersions.flat().flatMap(
                (line) => [line.startStarId, line.endStarId],
            ),
        ])
        const extraLineIds = new Set<string>()
        let hasGrown = true

        while (hasGrown) {
            hasGrown = false

            for (const line of candidateExtraLines) {
                if (
                    !extraLineIds.has(line.id)
                    && (
                        reachedStarIds.has(line.startStarId)
                        || reachedStarIds.has(line.endStarId)
                    )
                ) {
                    extraLineIds.add(line.id)
                    reachedStarIds.add(line.startStarId)
                    reachedStarIds.add(line.endStarId)
                    hasGrown = true
                }
            }
        }
        const isCorrect = (
            (fullComplete || alternativeComplete || newerComplete)
            && isSingleExtraBranch(
                userLines.filter((line) => extraLineIds.has(line.id)),
            )
        )

        extraLineIds.forEach((lineId) => {
            constellationExtraLineIds.add(lineId)
        })
        const matchedLineIds = new Set(
            [...selectedVariant.referenceLines, ...drawnNewerLines]
                .filter((line) => userLineIds.has(line.id))
                .map((line) => line.id),
        )
        const selectedMissingLineIds = new Set(
            selectedVariant.missingLines.map((line) => line.id),
        )

        if (isCorrect) {
            correctConstellationIds.add(constellation.iau)
        } else {
            incorrectConstellationIds.add(constellation.iau)
            // В ответе показываем привычную фигуру целиком, даже если
            // часть её нарисована через звёзды новой версии.
            const shownLines = alternativeLines
                ? selectedVariant.missingLines
                : undrawnLines

            shownLines.forEach((line) => {
                missingLinesById.set(line.id, line)
            })
        }

        evaluatedConstellations.push({
            iau: constellation.iau,
            name: constellation.name,
            visibleStarIds: constellationStarIds,
            referenceLines: selectedVariant.referenceLines,
            correctLineIds: matchedLineIds,
            missingLineIds: selectedMissingLineIds,
            extraLineIds,
            isCorrect,
            matchedByAlternative: (
                (alternativeComplete || newerComplete)
                && !fullComplete
            ) || selectedVariant.matchedByAlternative,
        })
    }

    const correctLineIds = new Set<string>()
    const extraLineIds = new Set<string>()

    for (const line of userLines) {
        if (
            validReferenceLineIds.has(line.id)
            && !constellationExtraLineIds.has(line.id)
        ) {
            correctLineIds.add(line.id)
        } else {
            extraLineIds.add(line.id)
        }
    }

    const missingLines = [...missingLinesById.values()]
    const checkedConstellationCount = evaluatedConstellations.length
    const correctConstellationCount = correctConstellationIds.size
    const incorrectConstellationCount = incorrectConstellationIds.size
    const scorePercent = checkedConstellationCount === 0
        ? 100
        : Math.round(clamp(
            correctConstellationCount / checkedConstellationCount,
            0,
            1,
        ) * 100)
    const isPerfect = (
        incorrectConstellationCount === 0
        && extraLineIds.size === 0
    )

    return {
        constellations: evaluatedConstellations,
        correctConstellationIds,
        incorrectConstellationIds,
        correctLineIds,
        extraLineIds,
        missingLines,
        checkedConstellationCount,
        correctConstellationCount,
        incorrectConstellationCount,
        extraLineCount: extraLineIds.size,
        missingLineCount: missingLines.length,
        scorePercent,
        isPerfect,
    }
}
