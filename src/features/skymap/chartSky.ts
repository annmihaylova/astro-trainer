import {
    chartFrame,
    chartPointToSky,
} from '../skycharts/astronomy'
import type { ChartFrame } from '../skycharts/astronomy'
import { CHART_CENTER, CHART_RADIUS } from '../skycharts/chartViewport'
import type { ViewBox } from '../skycharts/chartViewport'
import {
    clamp,
    DEG_TO_RAD,
    scaleVector,
    vectorFromRaDec,
    addVectors,
    normalizeVector,
} from '../skycharts/math'
import type { ProjectedStar, SkyChartParameters } from '../skycharts/types'
import { createRandom } from './camera'
import type { MapSize } from './camera'
import {
    getGlow,
    paintSkyPixel,
    realStarColor,
    rgb,
    starColor,
} from './drawSky'
import { getTexture } from './milkyWayTexture'
import {
    createAir,
    faintestMagnitude,
    perpendicular,
    readAir,
} from './night'
import type { Night } from './night'
import type { SkyData } from './skyData'
import type { SkyLook } from './skyLooks'


/*
 * Скайчарт в виде планетария или настоящего неба. Круг карты —
 * тот же, меняется только то, как нарисовано небо: положения
 * звёзд и ответы от вида не зависят.
 */
export type DarkLook = Exclude<SkyLook, 'chart'>

export type ChartSkyStar = {
    id: string
    x: number
    y: number
    // радиус точки и ореола в пикселях неприближенной карты
    // шириной 1000 точек
    radius: number
    glow: number
    glowAlpha: number
    glowKey: number
    color: string
}

export type ChartSky = {
    background: HTMLCanvasElement
    stars: readonly ChartSkyStar[]
}


// Фон плавный, поэтому хватает картинки меньше экрана.
const BACKGROUND_SIZE = 760

/*
 * На полушарии горизонт — край карты. Участок неба целиком
 * держим над горизонтом, иначе часть заданий скрыла бы земля.
 */
function createChartNight(
    frame: ChartFrame,
    parameters: SkyChartParameters,
    seed: string,
): Night {
    const random = createRandom(`${seed}:night`)

    if (parameters.mode === 'visible-hemisphere') {
        return createAir(frame.center, frame.north, random, 0.35)
    }

    const top = perpendicular(
        chartPointToSky(frame, {
            x: CHART_CENTER,
            y: CHART_CENTER - CHART_RADIUS / 2,
        }),
        frame.center,
    )
    const lowest = Math.min(90, frame.radiusRad / DEG_TO_RAD + 6)
    const altitude = (lowest + random() * (90 - lowest) * 0.5) * DEG_TO_RAD
    const zenith = normalizeVector(addVectors(
        scaleVector(frame.center, Math.sin(altitude)),
        scaleVector(top, Math.cos(altitude)),
    ))

    return createAir(zenith, perpendicular(frame.east, zenith), random, 0.35)
}

function paintBackground(
    look: DarkLook,
    frame: ChartFrame,
    night: Night | null,
    data: SkyData,
): HTMLCanvasElement {
    const canvas = document.createElement('canvas')

    canvas.width = BACKGROUND_SIZE
    canvas.height = BACKGROUND_SIZE

    const context = canvas.getContext('2d')

    if (!context) {
        return canvas
    }

    const image = context.createImageData(BACKGROUND_SIZE, BACKGROUND_SIZE)
    const texture = getTexture(data.milkyWay, look)
    const middle = BACKGROUND_SIZE / 2
    const step = 2 * CHART_RADIUS / BACKGROUND_SIZE

    for (let row = 0; row < BACKGROUND_SIZE; row += 1) {
        for (let column = 0; column < BACKGROUND_SIZE; column += 1) {
            const dx = column + 0.5 - middle
            const dy = row + 0.5 - middle

            // чуть за край круга, чтобы на границе не было щели
            if (Math.hypot(dx, dy) > middle + 2) {
                continue
            }

            paintSkyPixel(
                image.data,
                (row * BACKGROUND_SIZE + column) * 4,
                texture,
                night,
                chartPointToSky(frame, {
                    x: CHART_CENTER + dx * step,
                    y: CHART_CENTER + dy * step,
                }),
            )
        }
    }

    context.putImageData(image, 0, 0)

    return canvas
}


// Ближайшая звезда карты неба: в каталоге скайчарта нет цветов.
const colorMaps = new WeakMap<SkyData, Map<string, number>>()
const COLOR_CELL_DEG = 0.1

function placeKey(raDeg: number, decDeg: number, shiftRa = 0, shiftDec = 0) {
    const row = Math.round(decDeg / COLOR_CELL_DEG) + shiftDec
    // у полюсов прямое восхождение меняется быстрее
    const column = Math.round(
        raDeg * Math.cos(row * COLOR_CELL_DEG * DEG_TO_RAD) / COLOR_CELL_DEG,
    ) + shiftRa

    return `${column}:${row}`
}

function getColorMap(data: SkyData) {
    const ready = colorMaps.get(data)

    if (ready) {
        return ready
    }

    const colors = new Map<string, number>()

    // яркие идут последними и остаются в клетке
    for (const { place, color } of data.stars) {
        const raDeg = (Math.atan2(place.y, place.x) / DEG_TO_RAD + 360) % 360
        const decDeg = Math.asin(clamp(place.z, -1, 1)) / DEG_TO_RAD

        colors.set(placeKey(raDeg, decDeg), color)
    }

    colorMaps.set(data, colors)

    return colors
}

function findColor(colors: Map<string, number>, star: ProjectedStar) {
    for (const shiftDec of [0, 1, -1]) {
        for (const shiftRa of [0, 1, -1]) {
            const color = colors.get(
                placeKey(star.raDeg, star.decDeg, shiftRa, shiftDec),
            )

            if (color !== undefined) {
                return color
            }
        }
    }

    return 0.4
}


function planetariumStar(star: ProjectedStar, color: number): ChartSkyStar {
    const brightness = 10 ** (-0.15 * star.magnitude)
    const radius = Math.max(0.55, 4.4 * brightness)

    return {
        id: star.id,
        x: star.x,
        y: star.y,
        radius,
        glow: star.magnitude < 3 ? radius * 6.5 : 0,
        glowAlpha: clamp(0.72 - star.magnitude * 0.14, 0.2, 0.85),
        glowKey: color,
        color: rgb(
            starColor(color),
            clamp(1.2 - star.magnitude * 0.13, 0.36, 1),
        ),
    }
}

/*
 * null — звезды не видно. Звёзды, без которых задание не решить
 * (вершины фигур и звёзды с именем), тускнеют, но не пропадают.
 */
function realStar(
    star: ProjectedStar,
    color: number,
    night: Night,
    isRequired: boolean,
): ChartSkyStar | null {
    const air = readAir(night, vectorFromRaDec(star.raDeg, star.decDeg))
    const magnitude = star.magnitude + Math.min(
        air.dimming,
        isRequired ? 2.5 : 99,
    )
    const reserve = faintestMagnitude(night, air) - magnitude

    if (reserve < 0 && !isRequired) {
        return null
    }

    const brightness = 10 ** (-0.17 * magnitude)
    const radius = 0.55 + 2.1 * brightness
    const visibility = clamp(
        0.34 + reserve * 0.34,
        isRequired ? 0.5 : 0,
        1,
    )

    return {
        id: star.id,
        x: star.x,
        y: star.y,
        radius,
        glow: magnitude < 3 ? radius * (7 + 8 * night.haze) : 0,
        glowAlpha: clamp((0.75 - 0.19 * magnitude) * visibility, 0.08, 1),
        glowKey: color,
        color: rgb(realStarColor(color), visibility),
    }
}


export function createChartSky(
    look: DarkLook,
    parameters: SkyChartParameters,
    stars: readonly ProjectedStar[],
    requiredStarIds: ReadonlySet<string>,
    data: SkyData,
    seed: string,
): ChartSky {
    const frame = chartFrame(parameters)
    const night = look === 'sky'
        ? createChartNight(frame, parameters, seed)
        : null
    const colors = getColorMap(data)
    const seen: ChartSkyStar[] = []

    for (const star of stars) {
        const color = findColor(colors, star)
        const drawn = night
            ? realStar(star, color, night, requiredStarIds.has(star.id))
            : planetariumStar(star, color)

        if (drawn) {
            seen.push(drawn)
        }
    }

    return {
        background: paintBackground(look, frame, night, data),
        stars: seen,
    }
}


/*
 * Рисует видимую часть карты. place — где на экране лежит
 * квадрат карты, в CSS-пикселях.
 */
export function drawChartSky(
    context: CanvasRenderingContext2D,
    sky: ChartSky,
    size: MapSize,
    place: { x: number, y: number, size: number },
    viewBox: ViewBox,
) {
    const scale = place.size / viewBox.width
    const toX = (x: number) => place.x + (x - viewBox.x) * scale
    const toY = (y: number) => place.y + (y - viewBox.y) * scale
    // звёзды растут медленнее карты, иначе вблизи были бы кляксами
    const starScale = clamp(place.size / 900, 0.62, 1.15)
        * (1000 / viewBox.width) ** 0.35
    const radius = CHART_RADIUS * scale
    // на маленькой карте слабые звёзды слились бы в сыпь
    const faintAlpha = clamp(1000 * scale / 800, 0.35, 1)

    context.clearRect(0, 0, size.width, size.height)
    context.save()
    context.beginPath()
    context.arc(
        toX(CHART_CENTER),
        toY(CHART_CENTER),
        radius,
        0,
        2 * Math.PI,
    )
    context.clip()
    context.imageSmoothingEnabled = true
    context.imageSmoothingQuality = 'high'
    context.drawImage(
        sky.background,
        toX(CHART_CENTER - CHART_RADIUS),
        toY(CHART_CENTER - CHART_RADIUS),
        2 * radius,
        2 * radius,
    )

    for (const star of sky.stars) {
        const x = toX(star.x)
        const y = toY(star.y)

        if (
            x < -30
            || y < -30
            || x > size.width + 30
            || y > size.height + 30
        ) {
            continue
        }

        if (star.glow > 0) {
            const glow = star.glow * starScale

            context.globalAlpha = star.glowAlpha
            context.drawImage(
                getGlow(star.glowKey),
                x - glow / 2,
                y - glow / 2,
                glow,
                glow,
            )
            context.globalAlpha = 1
        }

        context.beginPath()
        context.arc(x, y, star.radius * starScale, 0, 2 * Math.PI)
        context.globalAlpha = star.radius < 1.1 ? faintAlpha : 1
        context.fillStyle = star.color
        context.fill()
        context.globalAlpha = 1
    }

    context.restore()
}
