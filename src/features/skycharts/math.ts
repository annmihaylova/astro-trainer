// Общие числовые помощники скайчартов. Раньше каждый модуль держал
// свою копию clamp/normalizeHours/векторов.

export const DEG_TO_RAD = Math.PI / 180
export const RAD_TO_DEG = 180 / Math.PI

export type Point2 = {
    x: number
    y: number
}

export type Vector3 = {
    x: number
    y: number
    z: number
}

export function clamp(value: number, minimum: number, maximum: number) {
    return Math.min(maximum, Math.max(minimum, value))
}

export function normalizeHours(value: number) {
    return ((value % 24) + 24) % 24
}

export function normalizeRadians(value: number) {
    const fullTurn = 2 * Math.PI
    return ((value % fullTurn) + fullTurn) % fullTurn
}

export function distanceSquared(first: Point2, second: Point2) {
    return (first.x - second.x) ** 2 + (first.y - second.y) ** 2
}

export function vectorFromRaDec(raDeg: number, decDeg: number): Vector3 {
    const ra = raDeg * DEG_TO_RAD
    const dec = decDeg * DEG_TO_RAD
    const cosDec = Math.cos(dec)

    return {
        x: cosDec * Math.cos(ra),
        y: cosDec * Math.sin(ra),
        z: Math.sin(dec),
    }
}

export function vectorLength(vector: Vector3) {
    return Math.hypot(vector.x, vector.y, vector.z)
}

export function normalizeVector(vector: Vector3): Vector3 {
    const length = vectorLength(vector)

    if (length <= 1e-15) {
        return { x: 0, y: 0, z: 0 }
    }

    return {
        x: vector.x / length,
        y: vector.y / length,
        z: vector.z / length,
    }
}

export function scaleVector(vector: Vector3, scale: number): Vector3 {
    return {
        x: vector.x * scale,
        y: vector.y * scale,
        z: vector.z * scale,
    }
}

export function addVectors(first: Vector3, second: Vector3): Vector3 {
    return {
        x: first.x + second.x,
        y: first.y + second.y,
        z: first.z + second.z,
    }
}

export function subtractVectors(first: Vector3, second: Vector3): Vector3 {
    return {
        x: first.x - second.x,
        y: first.y - second.y,
        z: first.z - second.z,
    }
}

export function dotProduct(first: Vector3, second: Vector3) {
    return (
        first.x * second.x
        + first.y * second.y
        + first.z * second.z
    )
}

export function crossProduct(first: Vector3, second: Vector3): Vector3 {
    return {
        x: first.y * second.z - first.z * second.y,
        y: first.z * second.x - first.x * second.z,
        z: first.x * second.y - first.y * second.x,
    }
}
