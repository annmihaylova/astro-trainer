import {
    clamp,
    crossProduct,
    DEG_TO_RAD,
    dotProduct,
    normalizeVector,
    scaleVector,
    vectorFromRaDec,
} from '../skycharts/math'
import type { Point2, Vector3 } from '../skycharts/math'


/*
 * Камера карты неба: куда смотрим и какой угол видно.
 * Направления хранятся векторами, поэтому у полюсов
 * карта двигается так же, как везде.
 */
export type SkyCamera = {
    center: Vector3
    // направление вверх на экране, перпендикулярно center
    up: Vector3
    // угол, который помещается в меньшую сторону карты
    fieldDeg: number
}

export type MapSize = {
    width: number
    height: number
}

// Прямоугольник на экране, в CSS-пикселях.
export type Box = {
    left: number
    top: number
    width: number
    height: number
}

export type SkyTarget = {
    raDeg: number
    decDeg: number
}


export const MIN_FIELD_DEG = 6
export const MAX_FIELD_DEG = 130


function combine(
    first: Vector3,
    firstWeight: number,
    second: Vector3,
    secondWeight: number,
): Vector3 {
    return {
        x: first.x * firstWeight + second.x * secondWeight,
        y: first.y * firstWeight + second.y * secondWeight,
        z: first.z * firstWeight + second.z * secondWeight,
    }
}

// Поворот вектора вокруг оси единичной длины.
export function rotateVector(
    vector: Vector3,
    axis: Vector3,
    angle: number,
): Vector3 {
    return combine(
        combine(
            vector,
            Math.cos(angle),
            crossProduct(axis, vector),
            Math.sin(angle),
        ),
        1,
        axis,
        dotProduct(axis, vector) * (1 - Math.cos(angle)),
    )
}


/*
 * Простой генератор случайных чисел от строки: одна и та же
 * карточка выглядит одинаково, пока на неё не ответили.
 */
export function createRandom(seed: string): () => number {
    let state = 0x811c9dc5

    for (const char of seed) {
        state = Math.imul(state ^ (char.codePointAt(0) ?? 0), 0x01000193)
    }

    return () => {
        state = (state + 0x6d2b79f5) | 0

        let value = Math.imul(state ^ (state >>> 15), 1 | state)

        value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value

        return ((value ^ (value >>> 14)) >>> 0) / 2 ** 32
    }
}


/*
 * Начальный вид: объект у середины или чуть ниже (сверху лежит
 * панель с ответом), наклон и масштаб
 * каждый раз немного другие, чтобы запоминалось небо, а не картинка.
 */
export function createCamera(target: SkyTarget, seed: string): SkyCamera {
    const random = createRandom(seed)
    const place = vectorFromRaDec(target.raDeg, target.decDeg)
    const fieldDeg = 42 + random() * 18
    const north = Math.abs(target.decDeg) > 89.9
        ? { x: 1, y: 0, z: 0 }
        : { x: 0, y: 0, z: 1 }
    const upright = normalizeVector(combine(
        north,
        1,
        place,
        -dotProduct(north, place),
    ))
    const up = rotateVector(upright, place, (random() - 0.5) * 60 * DEG_TO_RAD)
    const shiftAxis = rotateVector(up, place, random() * Math.PI)
    const shift = random() * 0.16 * fieldDeg * DEG_TO_RAD

    return {
        center: rotateVector(place, shiftAxis, shift),
        up: rotateVector(up, shiftAxis, shift),
        fieldDeg,
    }
}


/*
 * Стереографическая проекция, как в Stellarium: созвездия
 * у края растягиваются, но не искажают форму.
 */
export function createProjection(camera: SkyCamera, size: MapSize) {
    const { center, up } = camera
    // Небо изнутри: если север сверху, восток слева.
    const right = crossProduct(center, up)
    const scale = Math.min(size.width, size.height) / 2
        / (2 * Math.tan(camera.fieldDeg / 4 * DEG_TO_RAD))
    const middleX = size.width / 2
    const middleY = size.height / 2

    // Для замкнутых границ: точка за спиной уходит далеко за экран.
    function projectAnywhere(vector: Vector3): Point2 {
        const depth = dotProduct(vector, center)
        const factor = 2 * scale / Math.max(1 + depth, 1e-3)

        return {
            x: middleX + dotProduct(vector, right) * factor,
            y: middleY - dotProduct(vector, up) * factor,
        }
    }

    return {
        // null — точка за спиной
        project(vector: Vector3): Point2 | null {
            return dotProduct(vector, center) < -0.6
                ? null
                : projectAnywhere(vector)
        },

        projectAnywhere,

        unproject(x: number, y: number): Vector3 {
            const planeX = (x - middleX) / scale
            const planeY = (middleY - y) / scale
            const square = (planeX * planeX + planeY * planeY) / 4
            const depth = (1 - square) / (1 + square)
            const side = 1 / (1 + square)

            return combine(
                combine(right, planeX * side, up, planeY * side),
                1,
                center,
                depth,
            )
        },
    }
}


// Небо под точкой from переезжает в точку to.
export function moveCamera(
    camera: SkyCamera,
    size: MapSize,
    from: Point2,
    to: Point2,
): SkyCamera {
    const { unproject } = createProjection(camera, size)
    const start = unproject(from.x, from.y)
    const end = unproject(to.x, to.y)
    const axis = crossProduct(end, start)
    const length = Math.hypot(axis.x, axis.y, axis.z)

    if (length < 1e-9) {
        return camera
    }

    const angle = Math.atan2(length, dotProduct(start, end))
    const unitAxis = scaleVector(axis, 1 / length)
    const center = normalizeVector(rotateVector(camera.center, unitAxis, angle))
    const up = rotateVector(camera.up, unitAxis, angle)

    return {
        ...camera,
        center,
        // ошибки округления не накапливаются
        up: normalizeVector(combine(up, 1, center, -dotProduct(up, center))),
    }
}


// Точка под пальцем или курсором остаётся на месте.
export function zoomCamera(
    camera: SkyCamera,
    size: MapSize,
    factor: number,
    anchor: Point2 = { x: size.width / 2, y: size.height / 2 },
): SkyCamera {
    const place = createProjection(camera, size)
        .unproject(anchor.x, anchor.y)
    const zoomed = {
        ...camera,
        fieldDeg: clamp(
            camera.fieldDeg * factor,
            MIN_FIELD_DEG,
            MAX_FIELD_DEG,
        ),
    }
    const moved = createProjection(zoomed, size).project(place)

    return moved
        ? moveCamera(zoomed, size, moved, anchor)
        : zoomed
}


// Ответ просторнее обычного вида не больше чем во столько раз.
const MAX_FRAME_ZOOM = 1.3

// Сдвиг отрезка, чтобы он поместился в другой, а длинный встал по центру.
function shiftInto(
    start: number,
    end: number,
    from: number,
    to: number,
): number {
    if (end - start > to - from) {
        return (from + to - start - end) / 2
    }

    return Math.max(0, from - start) + Math.min(0, to - end)
}

/*
 * Переносит объект в свободную часть экрана. Небольшой случайный
 * сдвиг остаётся, а карта двигается ещё, только если созвездие
 * вокруг объекта (around) не помещается.
 */
export function frameCamera(
    camera: SkyCamera,
    size: MapSize,
    target: Vector3,
    around: readonly Vector3[],
    free: Box,
): SkyCamera {
    const place = createProjection(camera, size).projectAnywhere(target)
    const spread = 0.6 * Math.min(free.width, free.height)
        / Math.min(size.width, size.height)
    const aim = {
        x: free.left + free.width / 2
            + (place.x - size.width / 2) * spread,
        y: free.top + free.height / 2
            + (place.y - size.height / 2) * spread,
    }

    function getBounds(current: SkyCamera) {
        const { projectAnywhere } = createProjection(current, size)
        const points = [target, ...around].map(projectAnywhere)
        const xs = points.map(({ x }) => x)
        const ys = points.map(({ y }) => y)

        return {
            left: Math.min(...xs),
            right: Math.max(...xs),
            top: Math.min(...ys),
            bottom: Math.max(...ys),
        }
    }

    const aimed = moveCamera(camera, size, place, aim)
    const bounds = getBounds(aimed)
    const zoomed = zoomCamera(aimed, size, clamp(
        Math.max(
            (bounds.right - bounds.left) / free.width,
            (bounds.bottom - bounds.top) / free.height,
        ),
        1,
        MAX_FRAME_ZOOM,
    ), aim)
    const { left, right, top, bottom } = getBounds(zoomed)
    // сам объект не уходит к краю свободного места
    const marginX = free.width * 0.2
    const marginY = free.height * 0.2

    return moveCamera(zoomed, size, aim, {
        x: clamp(
            aim.x + shiftInto(left, right, free.left, free.left + free.width),
            free.left + marginX,
            free.left + free.width - marginX,
        ),
        y: clamp(
            aim.y + shiftInto(top, bottom, free.top, free.top + free.height),
            free.top + marginY,
            free.top + free.height - marginY,
        ),
    })
}
