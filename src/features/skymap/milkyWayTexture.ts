import { clamp } from '../skycharts/math'
import type { MilkyWayMap } from '../skycharts/pdf/milkyWay'
import type { Color, SkyLook } from './skyLooks'
import { LOOKS } from './skyLooks'


/*
 * Плавный шум: из него сделаны облака и пылевые прожилки
 * Млечного Пути на «настоящем» небе и в планетарии.
 */
export function hash(x: number, y: number): number {
    let value = Math.imul(x, 374761393) + Math.imul(y, 668265263)

    value = Math.imul(value ^ (value >>> 13), 1274126177)

    return ((value ^ (value >>> 16)) >>> 0) / 2 ** 32
}

export function smoothNoise(x: number, y: number, period: number): number {
    const column = Math.floor(x)
    const row = Math.floor(y)
    const fx = x - column
    const fy = y - row
    const wx = fx * fx * (3 - 2 * fx)
    const wy = fy * fy * (3 - 2 * fy)
    // долгота замыкается в кольцо
    const left = (column % period + period) % period
    const next = (left + 1) % period

    return (
        (hash(left, row) * (1 - wx) + hash(next, row) * wx) * (1 - wy)
        + (hash(left, row + 1) * (1 - wx) + hash(next, row + 1) * wx) * wy
    )
}

function cloudNoise(turn: number, latitudeDeg: number): number {
    let sum = 0
    let weight = 0.42
    let total = 0

    for (let period = 40; period <= 640; period *= 2) {
        sum += weight * smoothNoise(
            turn * period,
            latitudeDeg / 360 * period * 1.3 + period,
            period,
        )
        total += weight
        weight *= 0.62
    }

    return sum / total
}


export type Texture = {
    width: number
    height: number
    colors: Uint8ClampedArray
}

const TEXTURE_WIDTH = 1080
const TEXTURE_HEIGHT = 540

export function mixChannel(from: number, to: number, share: number): number {
    return from + (to - from) * share
}

/*
 * Млечный Путь в галактических координатах, раскрашенный
 * для выбранного вида. Считается один раз.
 */
function buildTexture(map: MilkyWayMap, look: SkyLook): Texture {
    const { background } = LOOKS[look]
    const colors = new Uint8ClampedArray(
        TEXTURE_WIDTH * TEXTURE_HEIGHT * 3,
    )

    for (let row = 0; row < TEXTURE_HEIGHT; row += 1) {
        const mapRow = clamp(
            (row + 0.5) / TEXTURE_HEIGHT * map.height - 0.5,
            0,
            map.height - 1.001,
        )
        const top = Math.floor(mapRow)
        const latitudeDeg = 90 - (row + 0.5) / TEXTURE_HEIGHT * 180

        for (let column = 0; column < TEXTURE_WIDTH; column += 1) {
            const turn = (column + 0.5) / TEXTURE_WIDTH
            const mapColumn = Math.floor(turn * map.width)
            const share = mapRow - top
            const light = (
                map.values[top * map.width + mapColumn] * (1 - share)
                + map.values[(top + 1) * map.width + mapColumn] * share
            ) / 255
            const offset = (row * TEXTURE_WIDTH + column) * 3

            // к центру Галактики ярче и теплее
            const centerShare = (1 + Math.cos(turn * 2 * Math.PI)) / 2
            let target: Color
            let amount: number

            if (look === 'chart') {
                target = [214, 219, 228]
                amount = light
            } else {
                const clouds = light > 0
                    ? cloudNoise(turn, latitudeDeg)
                    : 0
                // тёмная полоса пыли вдоль плоскости Галактики
                const dust = Math.exp(-(((latitudeDeg - 1) / 5) ** 2))
                    * clamp((clouds - 0.42) * 4, 0, 1)
                    * (0.4 + 0.6 * centerShare)

                if (look === 'planetarium') {
                    target = [
                        mixChannel(74, 128, centerShare),
                        mixChannel(94, 132, centerShare),
                        mixChannel(158, 178, centerShare),
                    ]
                    amount = light
                        * (0.42 + 0.3 * centerShare)
                        * clamp(1.9 * clouds, 0.4, 1.4)
                        * (1 - 0.6 * dust)
                } else {
                    target = [
                        mixChannel(112, 178, centerShare),
                        mixChannel(124, 164, centerShare),
                        mixChannel(150, 150, centerShare),
                    ]
                    amount = light
                        * (0.3 + 0.34 * centerShare)
                        * clamp(2.6 * clouds - 0.45, 0.12, 1.7)
                        * (1 - 0.7 * dust)
                }
            }

            for (let channel = 0; channel < 3; channel += 1) {
                colors[offset + channel] = mixChannel(
                    background[channel],
                    target[channel],
                    clamp(amount, 0, 1),
                )
            }
        }
    }

    return {
        width: TEXTURE_WIDTH,
        height: TEXTURE_HEIGHT,
        colors,
    }
}

const textures = new Map<SkyLook, Texture>()

export function getTexture(map: MilkyWayMap, look: SkyLook): Texture {
    const ready = textures.get(look)

    if (ready) {
        return ready
    }

    const texture = buildTexture(map, look)

    textures.set(look, texture)

    return texture
}
