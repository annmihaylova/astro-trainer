import { clamp, DEG_TO_RAD } from '../math'
import type {
    EquatorialFieldParameters,
    VisibleHemisphereParameters,
} from '../types'

/*
 * Яркость Млечного Пути: равнопромежуточная карта в галактических
 * координатах (l = 0…360° слева направо, b = +90…−90° сверху вниз).
 * Построена по контурам d3-celestial.
 */
export type MilkyWayMap = {
    width: number
    height: number
    values: ArrayLike<number>
}

// Северный галактический полюс и долгота северного полюса мира.
const POLE_RA = 192.85948 * DEG_TO_RAD
const POLE_DEC = 27.12825 * DEG_TO_RAD
const CELESTIAL_POLE_LONGITUDE = 122.93192 * DEG_TO_RAD

// Насколько темнее бумаги самое яркое место.
const MAX_DARKENING = 42

function sample(map: MilkyWayMap, longitude: number, latitude: number) {
    const turn = longitude / (2 * Math.PI)
    const x = (turn - Math.floor(turn)) * map.width - 0.5
    const y = clamp(
        (0.5 - latitude / Math.PI) * map.height - 0.5,
        0,
        map.height - 1,
    )
    const column = Math.floor(x)
    const row = Math.min(Math.floor(y), map.height - 2)
    const fx = x - column
    const fy = y - row
    const at = (dx: number, dy: number) => map.values[
        (row + dy) * map.width
        + (column + dx + map.width) % map.width
    ]

    return (
        (at(0, 0) * (1 - fx) + at(1, 0) * fx) * (1 - fy)
        + (at(0, 1) * (1 - fx) + at(1, 1) * fx) * fy
    )
}

/*
 * Фон карты: для каждого пикселя находим направление на небе
 * (обратная проекция к astronomy.ts) и берём яркость.
 * halfWidth и halfHeight — в долях радиуса карты.
 */
export function renderMilkyWay(
    map: MilkyWayMap,
    parameters: VisibleHemisphereParameters | EquatorialFieldParameters,
    halfWidth: number,
    halfHeight: number,
    pixelsPerRadius: number,
) {
    const isHemisphere = parameters.mode === 'visible-hemisphere'
    const centerRa = 15 * DEG_TO_RAD * (
        isHemisphere ? parameters.siderealTimeHours : parameters.centerRaHours
    )
    const centerDec = DEG_TO_RAD * (
        isHemisphere ? parameters.latitudeDeg : parameters.centerDecDeg
    )
    const angularRadius = DEG_TO_RAD * (
        isHemisphere ? 90 : parameters.angularDiameterDeg / 2
    )
    const rotation = isHemisphere ? 0 : parameters.rotationDeg * DEG_TO_RAD
    const width = Math.round(halfWidth * 2 * pixelsPerRadius)
    const height = Math.round(halfHeight * 2 * pixelsPerRadius)
    const data = new Uint8ClampedArray(width * height * 4).fill(255)
    const sinDec = Math.sin(centerDec)
    const cosDec = Math.cos(centerDec)

    for (let row = 0; row < height; row += 1) {
        for (let column = 0; column < width; column += 1) {
            const dx = (column + 0.5) / pixelsPerRadius - halfWidth
            const dy = (row + 0.5) / pixelsPerRadius - halfHeight
            const radius = Math.hypot(dx, dy)

            if (radius > 1 || radius === 0) {
                continue
            }

            // Обратно к осям «восток слева, север сверху».
            const east = -(
                dx * Math.cos(rotation) + dy * Math.sin(rotation)
            ) / radius
            const north = -(
                -dx * Math.sin(rotation) + dy * Math.cos(rotation)
            ) / radius
            const distance = radius * angularRadius
            const sinDistance = Math.sin(distance)
            const cosDistance = Math.cos(distance)
            const dec = Math.asin(clamp(
                cosDistance * sinDec + sinDistance * north * cosDec,
                -1,
                1,
            ))
            const ra = centerRa + Math.atan2(
                sinDistance * east,
                cosDistance * cosDec - sinDistance * north * sinDec,
            )
            const latitude = Math.asin(clamp(
                Math.sin(dec) * Math.sin(POLE_DEC)
                + Math.cos(dec) * Math.cos(POLE_DEC)
                * Math.cos(ra - POLE_RA),
                -1,
                1,
            ))
            const longitude = CELESTIAL_POLE_LONGITUDE - Math.atan2(
                Math.cos(dec) * Math.sin(ra - POLE_RA),
                Math.sin(dec) * Math.cos(POLE_DEC)
                - Math.cos(dec) * Math.sin(POLE_DEC)
                * Math.cos(ra - POLE_RA),
            )
            const gray = 255 - MAX_DARKENING * (
                sample(map, longitude, latitude) / 255
            )
            const offset = (row * width + column) * 4

            data[offset] = gray
            data[offset + 1] = gray
            data[offset + 2] = gray
        }
    }

    return { data, width, height }
}
