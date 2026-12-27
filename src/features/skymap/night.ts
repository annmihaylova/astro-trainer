import {
    clamp,
    crossProduct,
    dotProduct,
    normalizeVector,
    scaleVector,
    vectorFromRaDec,
} from '../skycharts/math'
import type { Vector3 } from '../skycharts/math'
import { createRandom } from './camera'
import type { SkyCamera, SkyTarget } from './camera'
import { mixChannel, smoothNoise } from './milkyWayTexture'
import type { Color } from './skyLooks'


/*
 * Условия наблюдения на «настоящем» небе. У каждой карточки свои:
 * то деревня с прозрачным воздухом, то дымка над городом.
 */
export type Night = {
    zenith: Vector3
    // направления на горизонте: сторона города и поперёк неё
    city: Vector3
    side: Vector3
    // 0 — прозрачный воздух, 1 — густая дымка
    haze: number
    // 0 — тёмная деревня, 1 — центр города
    glow: number
    glowColor: Color
    // 0 — ясно, 1 — тонкие облака по всему небу
    clouds: number
    // сдвиг узора облаков и холмов
    shift: number
    // высота холмов на горизонте, 1 — обычная
    hills: number
}


const DEG = Math.PI / 180

function add(first: Vector3, second: Vector3): Vector3 {
    return {
        x: first.x + second.x,
        y: first.y + second.y,
        z: first.z + second.z,
    }
}

// Часть вектора, перпендикулярная оси.
export function perpendicular(vector: Vector3, axis: Vector3): Vector3 {
    return normalizeVector(add(
        vector,
        scaleVector(axis, -dotProduct(vector, axis)),
    ))
}


/*
 * Верх карты — это верх неба, а сам объект всегда
 * достаточно высоко над горизонтом, чтобы его было видно.
 */
export function createNight(
    target: SkyTarget,
    camera: SkyCamera,
    seed: string,
): Night {
    const random = createRandom(`${seed}:night`)
    const place = vectorFromRaDec(target.raDeg, target.decDeg)
    const altitude = (20 + random() * 30) * DEG
    const zenith = normalizeVector(add(
        scaleVector(place, Math.sin(altitude)),
        scaleVector(perpendicular(camera.up, place), Math.cos(altitude)),
    ))

    return createAir(zenith, perpendicular(place, zenith), random)
}


/*
 * Погода и огни для заданного зенита. ahead — направление
 * по горизонту, от которого отсчитывается сторона города.
 */
export function createAir(
    zenith: Vector3,
    ahead: Vector3,
    random: () => number,
    hills = 1,
): Night {
    const right = crossProduct(ahead, zenith)
    // город обычно где-то впереди, но не обязательно в кадре
    const azimuth = (random() - 0.5) * 220 * DEG
    const city = normalizeVector(add(
        scaleVector(ahead, Math.cos(azimuth)),
        scaleVector(right, Math.sin(azimuth)),
    ))
    const lamps = random()

    return {
        zenith,
        city,
        side: crossProduct(zenith, city),
        haze: random() ** 1.3,
        glow: random() * 0.95,
        // от натриевых фонарей до белых светодиодов
        glowColor: [
            mixChannel(168, 128, lamps),
            mixChannel(118, 138, lamps),
            mixChannel(92, 164, lamps),
        ],
        // каждая вторая ночь ясная
        clouds: Math.max(0, random() * 1.4 - 0.7),
        shift: Math.floor(random() * 1000),
        hills,
    }
}


export type Air = {
    // доля земли в точке: край холмов чуть размыт
    ground: number
    // на сколько звёздных величин ослаблен свет
    dimming: number
    // доля светлого купола у горизонта, 0…1
    horizon: number
    // то же в сторону города
    dome: number
    // тонкие облака, 0…1
    cloud: number
}

const AZIMUTH_PERIOD = 24
const HILL_EDGE_DEG = 0.35

/*
 * Облака лежат плоским слоем над головой, поэтому к горизонту
 * они сжимаются и смыкаются, как и должно быть.
 */
function readCloud(
    night: Night,
    toCity: number,
    aside: number,
    sine: number,
): number {
    const distance = 1.5 / (sine + 0.16)
    const x = toCity * distance + night.shift
    const y = aside * distance * 1.7 + night.shift * 2
    let veil = 0
    let weight = 0.5

    for (let scale = 1; scale <= 16; scale *= 2) {
        // сдвиг между слоями прячет клетки шума
        veil += weight * smoothNoise(
            x * scale + scale * 1.7,
            y * scale + scale * 2.3,
            100000,
        )
        weight *= 0.52
    }

    const share = clamp((veil - 0.66 + 0.34 * night.clouds) * 3, 0, 1)

    return share * share * (3 - 2 * share)
}

export function readAir(night: Night, place: Vector3): Air {
    const sine = clamp(dotProduct(place, night.zenith), -1, 1)
    const altitudeDeg = Math.asin(sine) / DEG
    const toCity = dotProduct(place, night.city)
    const aside = dotProduct(place, night.side)
    const turn = Math.atan2(aside, toCity) / (2 * Math.PI) + 0.5
    const around = turn * AZIMUTH_PERIOD
    const hill = night.hills * (
        1.2
        + 3.2 * smoothNoise(around, night.shift, AZIMUTH_PERIOD)
        + 0.7 * smoothNoise(
            around * 8,
            night.shift + 7,
            AZIMUTH_PERIOD * 8,
        )
    )

    const ground = clamp((hill - altitudeDeg) / HILL_EDGE_DEG + 0.5, 0, 1)

    if (ground === 1) {
        return {
            ground,
            dimming: 99,
            horizon: 1,
            dome: 0,
            cloud: 0,
        }
    }

    // толщина воздуха по лучу зрения (Розенберг, 1966)
    const airmass = 1 / (sine + 0.025 * Math.exp(-11 * sine))
    const horizon = Math.exp(-altitudeDeg / (9 + 15 * night.haze))
    const facing = (1 + toCity / (Math.hypot(toCity, aside) || 1)) / 2

    const cloud = night.clouds > 0
        ? readCloud(night, toCity, aside, sine)
        : 0

    return {
        ground,
        dimming: (0.13 + 0.32 * night.haze) * (airmass - 1) + 1.3 * cloud,
        horizon,
        dome: horizon * (0.3 + 0.7 * facing * facing),
        cloud,
    }
}


/*
 * Свет самого неба в этой точке, без звёзд и Млечного Пути.
 */
export function airLight(night: Night, air: Air): Color {
    const lamp = night.glow ** 1.5 * (0.1 + 1.1 * air.dome)
        + 0.34 * night.glow * air.cloud
    // свечение воздуха и рассеянный звёздный свет
    const own = air.horizon * (0.25 + 0.6 * night.haze) + 0.12 * air.cloud

    // силуэты холмов чуть светлее там, где светлее небо
    const soil = 1 + 2 * night.glow

    return [
        mixChannel(
            5 + 26 * own + night.glowColor[0] * lamp,
            3 * soil,
            air.ground,
        ),
        mixChannel(
            8 + 38 * own + night.glowColor[1] * lamp,
            4 * soil,
            air.ground,
        ),
        mixChannel(
            18 + 52 * own + night.glowColor[2] * lamp,
            6 * soil,
            air.ground,
        ),
    ]
}

/*
 * Самая слабая звезда, видная в этой точке (при поле 45°).
 * В деревне около 6.5, в городе около 4.
 */
export function faintestMagnitude(night: Night, air: Air): number {
    return 6.6 - 2.1 * night.glow - 0.9 * night.glow * air.dome
}
