import { fetchSkyChartJson, isRecord } from './staticData'
import { clamp, DEG_TO_RAD, dotProduct, vectorFromRaDec } from './math'
import type { Vector3 } from './math'
import type { CatalogStar } from './types'

// Эталон зафиксирован на Stellarium v26.2 (культура modern) и звёздах
// Hipparcos из d3-celestial. Компактный файл готовит скрипт
// scripts/build_skychart_reference.py, поэтому рисунок созвездий не
// меняется сам по себе и страница работает без GitHub.
const STELLARIUM_REFERENCE_URL = '/skycharts/stellarium-modern.json'

const MAXIMUM_MATCH_DISTANCE_DEG = 0.05

// Окно поиска по склонению шире точного допуска, чтобы двоичный поиск
// не отсёк кандидата из-за округления; точная проверка — ниже.
const DECLINATION_SEARCH_MARGIN_DEG = MAXIMUM_MATCH_DISTANCE_DEG * 2

export type StellariumReferenceStar = {
    hip: number
    raDeg: number
    decDeg: number
    magnitude: number
}

export type StellariumConstellation = {
    iau: string
    name: string
    lines: readonly (readonly number[])[]
}

export type StellariumWesternReference = {
    constellations: readonly StellariumConstellation[]
    starsByHip: ReadonlyMap<number, StellariumReferenceStar>
    requiredHipIds: ReadonlySet<number>
}

export type BoundStellariumConstellation = {
    iau: string
    name: string
    lines: readonly (readonly string[])[]
}

export type BoundStellariumReference = {
    catalog: readonly CatalogStar[]
    requiredStarIds: ReadonlySet<string>
    constellations: readonly BoundStellariumConstellation[]
}

type CatalogVector = {
    index: number
    star: CatalogStar
    vector: Vector3
}

type DeclinationIndex = {
    // Звёзды каталога, упорядоченные по склонению.
    entries: readonly CatalogVector[]
    declinations: Float64Array
}

function isPositiveInteger(value: unknown): value is number {
    return (
        typeof value === 'number'
        && Number.isInteger(value)
        && value > 0
    )
}

function isFiniteNumber(value: unknown): value is number {
    return typeof value === 'number' && Number.isFinite(value)
}

function parseConstellations(value: unknown) {
    if (!Array.isArray(value)) {
        throw new Error('В данных Stellarium нет списка созвездий.')
    }

    const constellations: StellariumConstellation[] = []

    for (const rawConstellation of value) {
        if (
            !isRecord(rawConstellation)
            || typeof rawConstellation.iau !== 'string'
            || typeof rawConstellation.name !== 'string'
            || !Array.isArray(rawConstellation.lines)
        ) {
            continue
        }

        const lines = rawConstellation.lines.filter(
            (line): line is number[] => (
                Array.isArray(line)
                && line.length >= 2
                && line.every(isPositiveInteger)
            ),
        )

        if (!rawConstellation.iau || lines.length === 0) {
            continue
        }

        constellations.push({
            iau: rawConstellation.iau,
            name: rawConstellation.name,
            lines,
        })
    }

    if (constellations.length === 0) {
        throw new Error('Не удалось разобрать линии созвездий Stellarium.')
    }

    return constellations
}

// Звёзды хранятся строками [hip, raDeg, decDeg, magnitude].
function parseReferenceStars(
    value: unknown,
    requiredHipIds: ReadonlySet<number>,
) {
    if (!Array.isArray(value)) {
        throw new Error('В каталоге Hipparcos нет списка звёзд.')
    }

    const starsByHip = new Map<number, StellariumReferenceStar>()

    for (const row of value) {
        if (
            !Array.isArray(row)
            || !isPositiveInteger(row[0])
            || !isFiniteNumber(row[1])
            || !isFiniteNumber(row[2])
            || !isFiniteNumber(row[3])
        ) {
            continue
        }

        const hip = row[0]

        if (!requiredHipIds.has(hip)) {
            continue
        }

        starsByHip.set(hip, {
            hip,
            raDeg: row[1],
            decDeg: row[2],
            magnitude: row[3],
        })
    }

    const missingHips = [...requiredHipIds].filter(
        (hip) => !starsByHip.has(hip),
    )

    if (missingHips.length > 0) {
        throw new Error(
            `Не найдены координаты ${missingHips.length} вершин `
            + 'созвездий Stellarium.',
        )
    }

    return starsByHip
}

export function parseStellariumWesternReference(
    value: unknown,
): StellariumWesternReference {
    if (!isRecord(value)) {
        throw new Error('В данных Stellarium нет списка созвездий.')
    }

    const constellations = parseConstellations(value.constellations)
    const requiredHipIds = new Set<number>()

    // Порядок важен: вершины привязываются к каталогу жадно,
    // в порядке созвездий и линий.
    for (const constellation of constellations) {
        for (const line of constellation.lines) {
            line.forEach((hip) => requiredHipIds.add(hip))
        }
    }

    return {
        constellations,
        starsByHip: parseReferenceStars(value.stars, requiredHipIds),
        requiredHipIds,
    }
}

export async function loadStellariumWesternReference(
    signal: AbortSignal,
): Promise<StellariumWesternReference> {
    return parseStellariumWesternReference(
        await fetchSkyChartJson(
            STELLARIUM_REFERENCE_URL,
            signal,
            'Не удалось загрузить астрономические данные',
        ),
    )
}

function angularDistanceDeg(first: Vector3, second: Vector3) {
    return Math.acos(clamp(dotProduct(first, second), -1, 1)) / DEG_TO_RAD
}

function buildDeclinationIndex(
    catalogVectors: readonly CatalogVector[],
): DeclinationIndex {
    const entries = [...catalogVectors].sort(
        (first, second) => first.star.decDeg - second.star.decDeg,
    )

    return {
        entries,
        declinations: Float64Array.from(
            entries,
            (entry) => entry.star.decDeg,
        ),
    }
}

function firstIndexWithDeclinationAtLeast(
    declinations: Float64Array,
    value: number,
) {
    let low = 0
    let high = declinations.length

    while (low < high) {
        const middle = (low + high) >>> 1

        if (declinations[middle] < value) {
            low = middle + 1
        } else {
            high = middle
        }
    }

    return low
}

// Ищет ближайшую свободную звезду каталога в пределах допуска.
// Результат тот же, что у полного перебора каталога по порядку:
// при равном расстоянии побеждает звезда с меньшим индексом.
function findNearestUnusedCatalogStar(
    referenceStar: StellariumReferenceStar,
    declinationIndex: DeclinationIndex,
    usedCatalogStarIds: ReadonlySet<string>,
) {
    const referenceVector = vectorFromRaDec(
        referenceStar.raDeg,
        referenceStar.decDeg,
    )
    const { entries, declinations } = declinationIndex
    const maximumDeclination = (
        referenceStar.decDeg + DECLINATION_SEARCH_MARGIN_DEG
    )
    let nearest: CatalogVector | null = null
    let nearestDistanceDeg = Number.POSITIVE_INFINITY

    for (
        let position = firstIndexWithDeclinationAtLeast(
            declinations,
            referenceStar.decDeg - DECLINATION_SEARCH_MARGIN_DEG,
        );
        position < entries.length
        && declinations[position] <= maximumDeclination;
        position += 1
    ) {
        const candidate = entries[position]

        if (usedCatalogStarIds.has(candidate.star.id)) {
            continue
        }

        const declinationDifference = Math.abs(
            candidate.star.decDeg - referenceStar.decDeg,
        )

        if (declinationDifference > MAXIMUM_MATCH_DISTANCE_DEG) {
            continue
        }

        const distanceDeg = angularDistanceDeg(
            referenceVector,
            candidate.vector,
        )

        if (
            distanceDeg < nearestDistanceDeg
            || (
                nearest
                && distanceDeg === nearestDistanceDeg
                && candidate.index < nearest.index
            )
        ) {
            nearest = candidate
            nearestDistanceDeg = distanceDeg
        }
    }

    if (
        !nearest
        || nearestDistanceDeg > MAXIMUM_MATCH_DISTANCE_DEG
    ) {
        return null
    }

    return nearest
}

// Каждая вершина эталона привязывается к ближайшей звезде каталога
// (не дальше 0.05°). Если такой нет, в каталог добавляется
// синтетическая звезда с координатами Hipparcos. Найденные звёзды
// получают hip — на нём держатся необязательные линии в проверке.
export function bindStellariumReferenceToCatalog(
    catalog: readonly CatalogStar[],
    reference: StellariumWesternReference,
): BoundStellariumReference {
    const augmentedCatalog = catalog.map((star) => ({ ...star }))
    const declinationIndex = buildDeclinationIndex(
        catalog.map((star, index) => ({
            index,
            star,
            vector: vectorFromRaDec(star.raDeg, star.decDeg),
        })),
    )
    const usedCatalogStarIds = new Set<string>()
    const starIdByHip = new Map<number, string>()

    for (const hip of reference.requiredHipIds) {
        const referenceStar = reference.starsByHip.get(hip)

        if (!referenceStar) {
            continue
        }

        const matched = findNearestUnusedCatalogStar(
            referenceStar,
            declinationIndex,
            usedCatalogStarIds,
        )

        if (matched) {
            const matchedStar = augmentedCatalog[matched.index]
            augmentedCatalog[matched.index] = {
                ...matchedStar,
                hip,
                isAsterismVertex: true,
            }
            usedCatalogStarIds.add(matchedStar.id)
            starIdByHip.set(hip, matchedStar.id)
            continue
        }

        const syntheticId = `hip-${hip}`
        augmentedCatalog.push({
            id: syntheticId,
            hr: null,
            hd: null,
            hip,
            name: null,
            raDeg: referenceStar.raDeg,
            decDeg: referenceStar.decDeg,
            magnitude: referenceStar.magnitude,
            isAsterismVertex: true,
        })
        starIdByHip.set(hip, syntheticId)
    }

    const constellations = reference.constellations.map((constellation) => ({
        iau: constellation.iau,
        name: constellation.name,
        lines: constellation.lines.map((line) => (
            line
                .map((hip) => starIdByHip.get(hip))
                .filter((starId): starId is string => Boolean(starId))
        )).filter((line) => line.length >= 2),
    }))
    const requiredStarIds = new Set(starIdByHip.values())

    return {
        catalog: augmentedCatalog,
        requiredStarIds,
        constellations,
    }
}
