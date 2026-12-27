import { findNearestStar } from './chartHitTesting'
import type { Point2 } from './math'
import type { ProjectedStar } from './types'

/*
 * Штрих от руки превращается в цепочку звёзд: находим его изломы
 * и притягиваем каждый к ближайшей звезде. Излом без звезды рядом
 * пропускаем, поэтому дрожание руки фигуру не портит.
 */

function distanceToSegment(point: Point2, start: Point2, end: Point2) {
    const deltaX = end.x - start.x
    const deltaY = end.y - start.y
    const lengthSquared = deltaX ** 2 + deltaY ** 2
    const position = lengthSquared === 0
        ? 0
        : Math.min(1, Math.max(0, (
            (point.x - start.x) * deltaX
            + (point.y - start.y) * deltaY
        ) / lengthSquared))

    return Math.hypot(
        point.x - start.x - position * deltaX,
        point.y - start.y - position * deltaY,
    )
}

// Алгоритм Рамера — Дугласа — Пекера.
export function findStrokeCorners(
    path: readonly Point2[],
    tolerance: number,
): readonly Point2[] {
    if (path.length < 3) {
        return path
    }

    const start = path[0]
    const end = path[path.length - 1]
    let farthestIndex = 0
    let farthestDistance = 0

    for (let index = 1; index < path.length - 1; index += 1) {
        const distance = distanceToSegment(path[index], start, end)

        if (distance > farthestDistance) {
            farthestDistance = distance
            farthestIndex = index
        }
    }

    if (farthestDistance <= tolerance) {
        return [start, end]
    }

    return [
        ...findStrokeCorners(path.slice(0, farthestIndex + 1), tolerance),
        ...findStrokeCorners(path.slice(farthestIndex), tolerance).slice(1),
    ]
}

export function snapStrokeToStars(
    path: readonly Point2[],
    cornerTolerance: number,
    hitRadius: number,
    selectableStars: readonly ProjectedStar[],
    preferredStarIds: ReadonlySet<string> | undefined,
) {
    const starIds: string[] = []

    for (const corner of findStrokeCorners(path, cornerTolerance)) {
        const star = findNearestStar(
            corner,
            hitRadius,
            selectableStars,
            preferredStarIds,
        )

        if (star && star.id !== starIds[starIds.length - 1]) {
            starIds.push(star.id)
        }
    }

    return starIds
}
