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

    return {
        // null — точка за спиной
        project(vector: Vector3): Point2 | null {
            const depth = dotProduct(vector, center)

            if (depth < -0.6) {
                return null
            }

            const factor = 2 * scale / (1 + depth)

            return {
                x: middleX + dotProduct(vector, right) * factor,
                y: middleY - dotProduct(vector, up) * factor,
            }
        },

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
