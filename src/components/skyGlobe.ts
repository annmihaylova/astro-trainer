import theorySky from '../data/theorySky.json'
import { rotateVector } from '../features/skymap/camera'
import {
    addVectors,
    clamp,
    crossProduct,
    DEG_TO_RAD,
    dotProduct,
    normalizeVector,
    scaleVector,
    subtractVectors,
    vectorFromRaDec,
} from '../features/skycharts/math'
import type { Point2, Vector3 } from '../features/skycharts/math'


/*
 * Небесная сфера на главной. Её крутят, как глобус, но созвездия
 * нарисованы так, как видны на небе: восток слева, без отражения.
 */
export type GlobeCamera = {
    // точка сферы в середине рисунка
    center: Vector3
    // направление вверх, перпендикулярно center
    up: Vector3
}

export type GlobeMarkKind = 'star' | 'messier'

export type GlobeMark = {
    id: string
    kind: GlobeMarkKind
    place: Vector3
    // радиус при радиусе сферы 300
    size: number
    // 0 — не начато, 1 — выучено
    light: number
    // не начато: кружок с дыркой
    isHollow: boolean
}

export type GlobeScene = {
    marks: readonly GlobeMark[]
    // созвездие → насколько выучено
    constellationLight: ReadonlyMap<string, number>
    hoveredId: string | null
}

export type GlobeColors = Record<
    'disc' | 'border' | 'grid' | 'dot' | 'cursor'
    | 'star' | 'messier' | 'constellation',
    string
>


// Размеры меток заданы для сферы такого радиуса.
const BASE_RADIUS = 300
const EDGE_PX = 2
const HOVER_MARK_PX = 14
const HOVER_LINE_PX = 7
const LINE_STEP_DEG = 4
// у меньшего кружка дырки не видно
const MIN_HOLLOW_SIZE = 2.8
const FULL_TURN = 2 * Math.PI

const backgroundStars =
    (theorySky.stars as [number, number, number][]).map(
        ([raDeg, decDeg, magnitude]) => ({
            place: vectorFromRaDec(raDeg, decDeg),
            size: starSize(magnitude) * 0.6,
        }),
    )


export function starSize(magnitude: number): number {
    return Math.max(0.9, 4.6 - magnitude * 0.85)
}


// Дуга большого круга короткими отрезками.
function splitArc(from: Vector3, to: Vector3): Vector3[] {
    const angle = Math.acos(clamp(dotProduct(from, to), -1, 1))
    const steps = Math.max(1, Math.ceil(angle / DEG_TO_RAD / LINE_STEP_DEG))

    return Array.from({ length: steps }, (_, index) => {
        const part = (index + 1) / steps

        return normalizeVector(addVectors(
            scaleVector(from, 1 - part),
            scaleVector(to, part),
        ))
    })
}


const figures = Object.entries(theorySky.lines).map(([iau, lines]) => ({
    iau,
    lines: (lines as number[][]).map((line) => {
        const places = line.map((index) => backgroundStars[index].place)

        return [
            places[0],
            ...places.slice(1).flatMap(
                (place, index) => splitArc(places[index], place),
            ),
        ]
    }),
}))

export const constellationIds = figures.map(({ iau }) => iau)


const steps = (from: number, to: number, step: number) => Array.from(
    { length: Math.round((to - from) / step) + 1 },
    (_, index) => from + index * step,
)

const gridLines = [
    ...[-60, -30, 0, 30, 60].map((decDeg) => (
        steps(0, 360, 4).map((raDeg) => vectorFromRaDec(raDeg, decDeg))
    )),
    ...steps(0, 330, 30).map((raDeg) => (
        steps(-90, 90, 4).map((decDeg) => vectorFromRaDec(raDeg, decDeg))
    )),
]


export function createGlobeCamera(
    raDeg: number,
    decDeg: number,
): GlobeCamera {
    const center = vectorFromRaDec(raDeg, decDeg)
    const north = { x: 0, y: 0, z: 1 }

    return {
        center,
        up: normalizeVector(subtractVectors(
            north,
            scaleVector(center, dotProduct(north, center)),
        )),
    }
}


export function turnGlobe(
    camera: GlobeCamera,
    axis: Vector3,
    angle: number,
): GlobeCamera {
    const center = normalizeVector(rotateVector(camera.center, axis, angle))
    const up = rotateVector(camera.up, axis, angle)

    return {
        center,
        // ошибки округления не накапливаются
        up: normalizeVector(subtractVectors(
            up,
            scaleVector(center, dotProduct(up, center)),
        )),
    }
}


function getRadius(side: number): number {
    return Math.max(1, side / 2 - EDGE_PX)
}


// За краем сферы берётся ближайшая точка края.
function unproject(
    camera: GlobeCamera,
    side: number,
    point: Point2,
): Vector3 {
    const radius = getRadius(side)
    const x = (point.x - side / 2) / radius
    const y = (side / 2 - point.y) / radius
    const length = Math.hypot(x, y)
    const shrink = length > 1 ? 1 / length : 1
    const right = crossProduct(camera.center, camera.up)

    return normalizeVector(addVectors(
        addVectors(
            scaleVector(right, x * shrink),
            scaleVector(camera.up, y * shrink),
        ),
        scaleVector(
            camera.center,
            Math.sqrt(Math.max(0, 1 - length * length)),
        ),
    ))
}


/*
 * Поворот, при котором место под точкой from переходит под точку to.
 */
export function getDragTurn(
    camera: GlobeCamera,
    side: number,
    from: Point2,
    to: Point2,
): { axis: Vector3, angle: number } | null {
    const start = unproject(camera, side, from)
    const end = unproject(camera, side, to)
    const axis = crossProduct(end, start)
    const length = Math.hypot(axis.x, axis.y, axis.z)

    return length < 1e-9
        ? null
        : {
            axis: scaleVector(axis, 1 / length),
            angle: Math.atan2(length, dotProduct(start, end)),
        }
}


function createProjector(camera: GlobeCamera, side: number) {
    const radius = getRadius(side)
    const right = crossProduct(camera.center, camera.up)

    return (place: Vector3) => ({
        x: side / 2 + dotProduct(place, right) * radius,
        y: side / 2 - dotProduct(place, camera.up) * radius,
        // 1 — середина, 0 — край, меньше нуля — обратная сторона
        depth: dotProduct(place, camera.center),
    })
}


function distanceToSegment(
    point: Point2,
    from: Point2,
    to: Point2,
): number {
    const dx = to.x - from.x
    const dy = to.y - from.y
    const square = dx * dx + dy * dy
    const part = square === 0 ? 0 : clamp(
        ((point.x - from.x) * dx + (point.y - from.y) * dy) / square,
        0,
        1,
    )

    return Math.hypot(
        point.x - from.x - dx * part,
        point.y - from.y - dy * part,
    )
}


/*
 * Что под курсором: сначала звёзды и объекты Мессье,
 * потом линии созвездий.
 */
export function findOnGlobe(
    camera: GlobeCamera,
    side: number,
    marks: readonly GlobeMark[],
    point: Point2,
): string | null {
    const project = createProjector(camera, side)
    let nearestId: string | null = null
    let nearestDistance = HOVER_MARK_PX

    for (const mark of marks) {
        const { x, y, depth } = project(mark.place)
        const distance = Math.hypot(x - point.x, y - point.y)

        if (depth > 0 && distance < nearestDistance) {
            nearestId = mark.id
            nearestDistance = distance
        }
    }

    if (nearestId) {
        return nearestId
    }

    nearestDistance = HOVER_LINE_PX

    for (const { iau, lines } of figures) {
        for (const line of lines) {
            const points = line.map(project)

            for (let index = 1; index < points.length; index += 1) {
                const from = points[index - 1]
                const to = points[index]

                if (from.depth <= 0 || to.depth <= 0) {
                    continue
                }

                const distance = distanceToSegment(point, from, to)

                if (distance < nearestDistance) {
                    nearestId = iau
                    nearestDistance = distance
                }
            }
        }
    }

    return nearestId
}


export function drawGlobe(
    context: CanvasRenderingContext2D,
    camera: GlobeCamera,
    side: number,
    colors: GlobeColors,
    { marks, constellationLight, hoveredId }: GlobeScene,
) {
    const project = createProjector(camera, side)
    const scale = getRadius(side) / BASE_RADIUS
    // На маленькой сфере метки не должны пропадать.
    const markScale = Math.max(scale, 0.75)

    function addLine(line: readonly Vector3[], isFront: boolean) {
        let isDrawing = false

        for (const place of line) {
            const { x, y, depth } = project(place)

            if (depth > 0 !== isFront) {
                isDrawing = false
            } else if (isDrawing) {
                context.lineTo(x, y)
            } else {
                context.moveTo(x, y)
                isDrawing = true
            }
        }
    }

    function addCircle(x: number, y: number, radius: number) {
        context.beginPath()
        context.arc(x, y, radius, 0, FULL_TURN)
    }

    context.clearRect(0, 0, side, side)
    context.lineJoin = 'round'
    context.lineCap = 'round'
    context.globalAlpha = 1

    addCircle(side / 2, side / 2, getRadius(side))
    context.fillStyle = colors.disc
    context.fill()

    // Сетка видна и на обратной стороне: так заметен объём.
    context.strokeStyle = colors.grid
    context.lineWidth = 1

    for (const isFront of [false, true]) {
        context.globalAlpha = isFront ? 1 : 0.4
        context.beginPath()
        gridLines.forEach((line) => addLine(line, isFront))
        context.stroke()
    }

    context.strokeStyle = colors.constellation

    for (const { iau, lines } of figures) {
        const light = constellationLight.get(iau) ?? 0
        const isHovered = iau === hoveredId

        context.globalAlpha = isHovered || light >= 1
            ? 1
            : 0.32 + light * 0.4
        context.lineWidth = isHovered || light >= 1 ? 2 : 1.1
        context.beginPath()
        lines.forEach((line) => addLine(line, true))
        context.stroke()
    }

    context.fillStyle = colors.dot

    for (const { place, size } of backgroundStars) {
        const { x, y, depth } = project(place)

        if (depth > 0) {
            context.globalAlpha = Math.min(1, depth * 4)
            addCircle(x, y, size * markScale)
            context.fill()
        }
    }

    for (const mark of marks) {
        const { x, y, depth } = project(mark.place)

        if (depth <= 0) {
            continue
        }

        // У края метки плавно пропадают, а не гаснут разом.
        const fade = Math.min(1, depth * 5)
        const isLearned = mark.light >= 1
        const radius = markScale * (
            mark.isHollow ? Math.max(mark.size, MIN_HOLLOW_SIZE) : mark.size
        )
        const color = colors[mark.kind]

        context.fillStyle = color
        context.strokeStyle = color

        if (isLearned) {
            context.globalAlpha = fade * 0.25
            addCircle(x, y, radius + 3.5 * markScale)
            context.fill()
        }

        addCircle(x, y, radius)

        if (mark.isHollow) {
            // линии созвездий под дыркой не видны
            context.globalAlpha = fade
            context.fillStyle = colors.disc
            context.fill()
            context.globalAlpha = fade * 0.6
            context.lineWidth = 1.3
            context.stroke()
        } else {
            context.globalAlpha = fade * (
                isLearned ? 1 : 0.65 + mark.light * 0.25
            )
            context.fill()
        }

        if (mark.id === hoveredId) {
            context.globalAlpha = 1
            context.strokeStyle = colors.cursor
            context.lineWidth = 1.5
            addCircle(x, y, radius + 6)
            context.stroke()
        }
    }

    context.globalAlpha = 1
    context.strokeStyle = colors.border
    context.lineWidth = 1
    addCircle(side / 2, side / 2, getRadius(side))
    context.stroke()
}
