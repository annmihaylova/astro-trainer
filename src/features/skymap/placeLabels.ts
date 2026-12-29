import { clamp } from '../skycharts/math'
import type { Point2 } from '../skycharts/math'
import { createProjection } from './camera'
import type { Box, MapSize, SkyCamera } from './camera'
import type { ConstellationRegion, RegionPart } from './constellationRegion'


type Projection = ReturnType<typeof createProjection>

const EDGE_PX = 12
// радиус кольца вокруг объекта с небольшим запасом
const RING_PX = 22


export function overlapArea(first: Box, second: Box): number {
    const width = Math.min(
        first.left + first.width,
        second.left + second.width,
    ) - Math.max(first.left, second.left)
    const height = Math.min(
        first.top + first.height,
        second.top + second.height,
    ) - Math.max(first.top, second.top)

    return Math.max(0, width) * Math.max(0, height)
}

function grow(box: Box, by: number): Box {
    return {
        left: box.left - by,
        top: box.top - by,
        width: box.width + 2 * by,
        height: box.height + 2 * by,
    }
}

function isWithin(box: Box, outer: Box): boolean {
    return overlapArea(box, outer) >= box.width * box.height - 1
}

export function getRingBox({ x, y }: Point2): Box {
    return grow({ left: x, top: y, width: 0, height: 0 }, RING_PX)
}


/*
 * Подпись объекта стоит справа от кольца, а если там край экрана,
 * фото или больше звёзд созвездия (stars), то с другой стороны.
 * За экран не выходит.
 */
function placeObjectLabel(
    target: Point2,
    label: MapSize,
    open: Box,
    cover: Box | null,
    stars: readonly Point2[],
): Box {
    const { width, height } = label
    const middleX = target.x - width / 2
    const middleY = target.y - height / 2
    const ring = getRingBox(target)
    const inner = grow(open, -EDGE_PX)

    const [best] = [
        { left: target.x + RING_PX + 4, top: middleY },
        { left: target.x - RING_PX - 4 - width, top: middleY },
        { left: middleX, top: target.y + RING_PX },
        { left: middleX, top: target.y - RING_PX - height },
    ].map((corner) => {
        const box = {
            left: clamp(
                corner.left,
                inner.left,
                inner.left + inner.width - width,
            ),
            top: clamp(
                corner.top,
                inner.top,
                inner.top + inner.height - height,
            ),
            width,
            height,
        }

        return {
            box,
            covered: overlapArea(box, ring)
                + (cover ? overlapArea(grow(box, 8), cover) : 0)
                + stars.filter(({ x, y }) => (
                    x > box.left
                    && x < box.left + width
                    && y > box.top
                    && y < box.top + height
                )).length,
        }
    }).sort((first, second) => first.covered - second.covered)

    return best.box
}


/*
 * Внутри созвездия места нет: его закрыла подпись объекта. Название
 * встаёт вплотную к границе, а если и там занято — рядом с объектом.
 */
function placeBeside(
    { rings }: RegionPart,
    target: Point2,
    projection: Projection,
    { width, height }: MapSize,
    inner: Box,
    taken: readonly Box[],
): Box | null {
    const points = rings[0].map(projection.projectAnywhere)
    const xs = points.map(({ x }) => x)
    const ys = points.map(({ y }) => y)
    const left = Math.min(...xs)
    const right = Math.max(...xs)
    const top = Math.min(...ys)
    const bottom = Math.max(...ys)
    const middleX = (left + right) / 2
    const middleY = (top + bottom) / 2
    const centers = [
        { x: middleX, y: bottom + 4 + height / 2 },
        { x: middleX, y: top - 4 - height / 2 },
        { x: left - 4 - width / 2, y: middleY },
        { x: right + 4 + width / 2, y: middleY },
    ]

    for (let distance = 40; distance < 320; distance += 10) {
        for (let turn = 0; turn < 16; turn += 1) {
            centers.push({
                x: target.x + distance * Math.sin(turn * Math.PI / 8),
                y: target.y + distance * Math.cos(turn * Math.PI / 8),
            })
        }
    }

    return centers.map(({ x, y }) => ({
        left: x - width / 2,
        top: y - height / 2,
        width,
        height,
    })).find((box) => (
        isWithin(box, inner)
        && taken.every((other) => overlapArea(grow(box, 4), other) === 0)
    )) ?? null
}

/*
 * Место для названия созвездия. Места привязаны к небу и идут
 * от лучшего к худшему, поэтому при сдвиге карты название едет
 * вместе с ней и меняет место, только когда его что-то закрыло.
 */
function placeRegionName(
    region: ConstellationRegion,
    target: Point2 | null,
    projection: Projection,
    name: MapSize,
    open: Box,
    taken: readonly Box[],
): Box | null {
    const inner = grow(open, -EDGE_PX)
    let fallback: Box | null = null

    // у Змеи название нужно на той части, где объект
    const place = target && projection.unproject(target.x, target.y)
    const parts = [...region.parts].sort((first, second) => (
        Number(place !== null && second.contains(place))
        - Number(place !== null && first.contains(place))
    ))

    for (const { spots, contains } of parts) {
        for (const spot of spots) {
            const point = projection.project(spot)

            if (!point) {
                continue
            }

            const box = {
                left: point.x - name.width / 2,
                top: point.y - name.height / 2,
                ...name,
            }

            if (
                !isWithin(box, inner)
                || taken.some((other) => overlapArea(grow(box, 10), other) > 0)
            ) {
                continue
            }

            const fits = [box.left, box.left + box.width].every((x) => (
                [box.top, box.top + box.height].every(
                    (y) => contains(projection.unproject(x, y)),
                )
            ))

            if (fits) {
                return box
            }

            fallback ??= box
        }

        if (fallback) {
            return fallback
        }
    }

    return target
        ? placeBeside(parts[0], target, projection, name, inner, taken)
            // на самом маленьком экране — хоть у самого края
            ?? placeBeside(parts[0], target, projection, name, open, taken)
        : null
}


type AnswerPlaces = {
    label: Box | null
    name: Box | null
}

export function placeAnswer({
    camera,
    size,
    target,
    region,
    label,
    name,
    open,
    cover,
}: {
    camera: SkyCamera
    size: MapSize
    target: Point2 | null
    region: ConstellationRegion | null
    label: MapSize | null
    name: MapSize | null
    open: Box
    cover: Box | null
}): AnswerPlaces {
    const projection = createProjection(camera, size)
    const stars = [...region?.lines ?? []]
        .flat()
        .map(projection.projectAnywhere)
    const labelBox = target && label
        ? placeObjectLabel(target, label, open, cover, stars)
        : null
    const taken = [
        cover,
        labelBox,
        target ? getRingBox(target) : null,
    ].filter((box) => box !== null)

    return {
        label: labelBox,
        name: region && name
            ? placeRegionName(
                region,
                target,
                projection,
                { width: name.width, height: name.height },
                open,
                taken,
            )
            : null,
    }
}
