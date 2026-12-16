import type { SkyChartMarker } from './chartTypes'
import { clamp, distanceSquared } from './math'
import type { Point2 } from './math'
import type { ProjectedStar, SkyChartLine } from './types'

// Поиск ближайшего объекта под указателем. Радиусы задаются
// в единицах карты (уже пересчитанных из пикселей экрана).

const PREFERRED_STAR_HIT_RADIUS_MULTIPLIER = 1.65

function distanceToSegmentSquared(
    point: Point2,
    segmentStart: Point2,
    segmentEnd: Point2,
) {
    const deltaX = segmentEnd.x - segmentStart.x
    const deltaY = segmentEnd.y - segmentStart.y
    const segmentLengthSquared = deltaX ** 2 + deltaY ** 2

    if (segmentLengthSquared <= 1e-12) {
        return distanceSquared(point, segmentStart)
    }

    const projection = clamp(
        (
            (point.x - segmentStart.x) * deltaX
            + (point.y - segmentStart.y) * deltaY
        ) / segmentLengthSquared,
        0,
        1,
    )

    return distanceSquared(point, {
        x: segmentStart.x + projection * deltaX,
        y: segmentStart.y + projection * deltaY,
    })
}

// Звёзды эталона (preferredStarIds) ловятся с увеличенным радиусом
// и выигрывают у соседних слабых звёзд.
export function findNearestStar(
    pointer: Point2,
    hitRadius: number,
    selectableStars: readonly ProjectedStar[],
    preferredStarIds: ReadonlySet<string> | undefined,
) {
    let nearestPreferredStar: ProjectedStar | null = null
    let nearestPreferredDistanceSquared = Number.POSITIVE_INFINITY
    let nearestStar: ProjectedStar | null = null
    let nearestDistanceSquared = Number.POSITIVE_INFINITY

    for (const star of selectableStars) {
        const distanceToStarSquared = distanceSquared(pointer, star)
        const preferred = preferredStarIds?.has(star.id) ?? false
        const allowedDistance = Math.max(
            preferred
                ? hitRadius * PREFERRED_STAR_HIT_RADIUS_MULTIPLIER
                : hitRadius,
            star.radius + hitRadius * 0.35,
        )

        if (distanceToStarSquared > allowedDistance ** 2) {
            continue
        }

        if (
            preferred
            && distanceToStarSquared < nearestPreferredDistanceSquared
        ) {
            nearestPreferredStar = star
            nearestPreferredDistanceSquared = distanceToStarSquared
        }

        if (distanceToStarSquared < nearestDistanceSquared) {
            nearestStar = star
            nearestDistanceSquared = distanceToStarSquared
        }
    }

    return nearestPreferredStar ?? nearestStar
}

export function findNearestLine(
    pointer: Point2,
    hitRadius: number,
    lines: readonly SkyChartLine[],
    starsById: ReadonlyMap<string, ProjectedStar>,
) {
    let nearestLine: SkyChartLine | null = null
    let nearestDistanceSquared = Number.POSITIVE_INFINITY

    for (const line of lines) {
        const startStar = starsById.get(line.startStarId)
        const endStar = starsById.get(line.endStarId)

        if (!startStar || !endStar) {
            continue
        }

        const distanceToLineSquared = distanceToSegmentSquared(
            pointer,
            startStar,
            endStar,
        )

        if (
            distanceToLineSquared <= hitRadius ** 2
            && distanceToLineSquared < nearestDistanceSquared
        ) {
            nearestLine = line
            nearestDistanceSquared = distanceToLineSquared
        }
    }

    return nearestLine
}

// Стираются только активные отметки ученика, не эталонные.
export function findNearestErasableMarker(
    pointer: Point2,
    hitRadius: number,
    markers: readonly SkyChartMarker[],
) {
    let nearestMarker: SkyChartMarker | null = null
    let nearestDistanceSquared = Number.POSITIVE_INFINITY

    for (const marker of markers) {
        if (marker.active === false || marker.reference) {
            continue
        }

        const markerDistanceSquared = distanceSquared(pointer, marker)

        if (
            markerDistanceSquared <= hitRadius ** 2
            && markerDistanceSquared < nearestDistanceSquared
        ) {
            nearestMarker = marker
            nearestDistanceSquared = markerDistanceSquared
        }
    }

    return nearestMarker
}
