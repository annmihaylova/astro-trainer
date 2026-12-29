import {
    clamp,
    crossProduct,
    DEG_TO_RAD,
    dotProduct,
    vectorFromRaDec,
} from '../skycharts/math'
import type { Vector3 } from '../skycharts/math'
import { createProjection } from './camera'
import type { Box, MapSize, SkyCamera } from './camera'
import type { ConstellationRegion } from './constellationRegion'
import { drawRegion } from './drawRegion'
import { getTexture, mixChannel } from './milkyWayTexture'
import type { Texture } from './milkyWayTexture'
import { airLight, faintestMagnitude, readAir } from './night'
import type { Night } from './night'
import { overlapArea } from './placeLabels'
import type { SkyData } from './skyData'
import { LOOKS } from './skyLooks'
import type { Color, SkyLook } from './skyLooks'


const NORMAL_FIELD_DEG = 45

// Фон считается по точкам, поэтому он грубее самой карты.
const BACKGROUND_STEP_PX = 3

// Ближе 0.05° к объекту стоит он сам.
const TARGET_COSINE = Math.cos(0.05 * DEG_TO_RAD)

// Галактическая система: полюс, центр и направление l = 90°.
const GALACTIC_POLE = vectorFromRaDec(192.85948, 27.12825)
const GALACTIC_CENTER = vectorFromRaDec(266.40499, -28.93617)
const GALACTIC_EAST = crossProduct(GALACTIC_POLE, GALACTIC_CENTER)


type Projection = ReturnType<typeof createProjection>

/*
 * Цвет неба без звёзд в одном направлении: Млечный Путь,
 * а на настоящем небе ещё воздух, облака и огни города.
 */
export function paintSkyPixel(
    pixels: Uint8ClampedArray,
    offset: number,
    texture: Texture,
    night: Night | null,
    place: Vector3,
) {
    const longitude = Math.atan2(
        dotProduct(place, GALACTIC_EAST),
        dotProduct(place, GALACTIC_CENTER),
    )
    const latitude = Math.asin(clamp(
        dotProduct(place, GALACTIC_POLE),
        -1,
        1,
    ))
    const turn = longitude / (2 * Math.PI)
    const x = (turn - Math.floor(turn)) * texture.width - 0.5
    const y = clamp(
        (0.5 - latitude / Math.PI) * texture.height - 0.5,
        0,
        texture.height - 1.001,
    )
    const left = Math.floor(x)
    const top = Math.floor(y)
    const fx = x - left
    const fy = y - top
    const first = (left + texture.width) % texture.width
    const second = (first + 1) % texture.width
    const topRow = top * texture.width
    const bottomRow = topRow + texture.width

    const air = night ? readAir(night, place) : null
    const light = night && air ? airLight(night, air) : null
    // дымка и засветка гасят Млечный Путь первым
    const share = night && air
        ? 10 ** (-0.4 * air.dimming)
            * (1 - night.glow) ** 1.2 * 1.25 * (1 - 0.8 * air.cloud)
            * (1 - air.ground)
        : 1
    // мелкое зерно, чтобы плавный фон не шёл полосами
    const grain = night ? Math.random() * 3 - 1.5 : 0
    const { colors } = texture

    for (let channel = 0; channel < 3; channel += 1) {
        const value = (
            colors[(topRow + first) * 3 + channel] * (1 - fx)
            + colors[(topRow + second) * 3 + channel] * fx
        ) * (1 - fy) + (
            colors[(bottomRow + first) * 3 + channel] * (1 - fx)
            + colors[(bottomRow + second) * 3 + channel] * fx
        ) * fy

        pixels[offset + channel] = value * share
            + (light ? light[channel] + grain : 0)
    }

    pixels[offset + 3] = 255
}


let backgroundCanvas: HTMLCanvasElement | null = null

function drawBackground(
    context: CanvasRenderingContext2D,
    projection: Projection,
    size: MapSize,
    texture: Texture,
    night: Night | null,
) {
    const width = Math.ceil(size.width / BACKGROUND_STEP_PX) + 1
    const height = Math.ceil(size.height / BACKGROUND_STEP_PX) + 1

    backgroundCanvas ??= document.createElement('canvas')
    backgroundCanvas.width = width
    backgroundCanvas.height = height

    const small = backgroundCanvas.getContext('2d')

    if (!small) {
        return
    }

    const image = small.createImageData(width, height)

    for (let row = 0; row < height; row += 1) {
        for (let column = 0; column < width; column += 1) {
            paintSkyPixel(
                image.data,
                (row * width + column) * 4,
                texture,
                night,
                projection.unproject(
                    column * BACKGROUND_STEP_PX,
                    row * BACKGROUND_STEP_PX,
                ),
            )
        }
    }

    small.putImageData(image, 0, 0)
    context.imageSmoothingEnabled = true
    context.imageSmoothingQuality = 'high'
    context.drawImage(
        backgroundCanvas,
        -BACKGROUND_STEP_PX / 2,
        -BACKGROUND_STEP_PX / 2,
        width * BACKGROUND_STEP_PX,
        height * BACKGROUND_STEP_PX,
    )
}


// Цвет звезды по B−V, опорные точки от голубых к красным.
const STAR_COLORS: readonly (readonly [number, Color])[] = [
    [-0.4, [155, 180, 255]],
    [0, [202, 216, 255]],
    [0.4, [248, 247, 255]],
    [0.8, [255, 238, 214]],
    [1.2, [255, 214, 162]],
    [1.6, [255, 188, 122]],
    [2, [255, 160, 96]],
]

export function starColor(index: number): Color {
    for (let step = 1; step < STAR_COLORS.length; step += 1) {
        const [end, endColor] = STAR_COLORS[step]

        if (index <= end) {
            const [start, startColor] = STAR_COLORS[step - 1]
            const share = clamp((index - start) / (end - start), 0, 1)

            return [
                mixChannel(startColor[0], endColor[0], share),
                mixChannel(startColor[1], endColor[1], share),
                mixChannel(startColor[2], endColor[2], share),
            ]
        }
    }

    return STAR_COLORS[STAR_COLORS.length - 1][1]
}

// Глаз почти не видит цвета, пока звезда не яркая.
export function realStarColor(index: number): Color {
    const color = starColor(index)

    return [
        mixChannel(color[0], 246, 0.45),
        mixChannel(color[1], 248, 0.45),
        mixChannel(color[2], 255, 0.45),
    ]
}

export function rgb(color: Color, alpha = 1): string {
    return `rgb(${color.map(Math.round).join(' ')} / ${alpha})`
}


const GLOW_SIZE = 64
const glows = new Map<number, HTMLCanvasElement>()

// Ореол яркой звезды. Готовые картинки хранятся по цветам.
export function getGlow(colorIndex: number): HTMLCanvasElement {
    const key = Math.round(colorIndex * 5)
    const ready = glows.get(key)

    if (ready) {
        return ready
    }

    const canvas = document.createElement('canvas')

    canvas.width = GLOW_SIZE
    canvas.height = GLOW_SIZE

    const context = canvas.getContext('2d')

    if (context) {
        const middle = GLOW_SIZE / 2
        const color = starColor(key / 5)
        const gradient = context.createRadialGradient(
            middle, middle, 0,
            middle, middle, middle,
        )

        gradient.addColorStop(0, rgb(color, 0.75))
        gradient.addColorStop(0.18, rgb(color, 0.34))
        gradient.addColorStop(0.45, rgb(color, 0.09))
        gradient.addColorStop(1, rgb(color, 0))
        context.fillStyle = gradient
        context.fillRect(0, 0, GLOW_SIZE, GLOW_SIZE)
    }

    glows.set(key, canvas)

    return canvas
}


function drawLines(
    context: CanvasRenderingContext2D,
    projection: Projection,
    lines: Iterable<readonly Vector3[]>,
    color: string,
    width: number,
) {
    context.beginPath()

    for (const line of lines) {
        const points = line.map((place) => projection.project(place))

        for (let index = 1; index < points.length; index += 1) {
            const start = points[index - 1]
            const end = points[index]

            if (!start || !end) {
                continue
            }

            const length = Math.hypot(end.x - start.x, end.y - start.y)
            // у самой звезды остаётся просвет
            const gap = Math.min(6, length * 0.2) / (length || 1)
            const dx = (end.x - start.x) * gap
            const dy = (end.y - start.y) * gap

            context.moveTo(start.x + dx, start.y + dy)
            context.lineTo(end.x - dx, end.y - dy)
        }
    }

    context.strokeStyle = color
    context.lineWidth = width
    context.lineCap = 'round'
    context.stroke()
}


// Точки линий сетки. Меридианы не доходят до полюсов.
const GRID_LINES: readonly (readonly Vector3[])[] = [
    ...Array.from({ length: 12 }, (_, hour) => (
        Array.from({ length: 33 }, (__, step) => (
            vectorFromRaDec(hour * 30, -80 + step * 5)
        ))
    )),
    ...[-80, -60, -40, -20, 0, 20, 40, 60, 80].map((declination) => (
        Array.from({ length: 73 }, (_, step) => (
            vectorFromRaDec(step * 5, declination)
        ))
    )),
]

function drawGrid(
    context: CanvasRenderingContext2D,
    projection: Projection,
    size: MapSize,
) {
    const reach = 2 * Math.max(size.width, size.height)

    context.beginPath()

    for (const line of GRID_LINES) {
        let isDrawing = false

        for (const place of line) {
            const point = projection.project(place)

            if (
                !point
                || Math.abs(point.x) > reach
                || Math.abs(point.y) > reach
            ) {
                isDrawing = false
            } else if (isDrawing) {
                context.lineTo(point.x, point.y)
            } else {
                context.moveTo(point.x, point.y)
                isDrawing = true
            }
        }
    }

    context.strokeStyle = 'rgb(140 165 230 / 11%)'
    context.lineWidth = 1
    context.stroke()
}


function drawNames(
    context: CanvasRenderingContext2D,
    projection: Projection,
    size: MapSize,
    data: SkyData,
    target: Vector3,
    highlight: SkyHighlight | null,
) {
    const targetPoint = projection.project(target)

    context.font = `500 12px ${getComputedStyle(document.body).fontFamily}`
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    context.fillStyle = highlight
        ? 'rgb(158 180 236 / 52%)'
        : 'rgb(158 180 236 / 78%)'

    for (const { name, place } of data.names) {
        if (name === highlight?.region.latinName) {
            continue
        }

        const point = projection.project(place)

        if (
            !point
            || point.x < 0
            || point.y < 0
            || point.x > size.width
            || point.y > size.height
        ) {
            continue
        }

        if (highlight) {
            const width = context.measureText(name).width + 12
            const box = {
                left: point.x - width / 2,
                top: point.y - 12,
                width,
                height: 24,
            }

            if (highlight.taken.every((other) => !overlapArea(box, other))) {
                context.fillText(name, point.x, point.y)
            }

            continue
        }

        // подпись не ложится на кольцо вокруг объекта
        const isNearTarget = targetPoint !== null
            && Math.abs(targetPoint.x - point.x) < 60
            && Math.abs(targetPoint.y - point.y) < 30

        context.fillText(
            name,
            point.x,
            isNearTarget ? targetPoint.y + 34 : point.y,
        )
    }
}


/*
 * Звёзды настоящего неба: крошечные точки, у ярких мягкий ореол.
 * Дымка и засветка гасят слабые, у горизонта остаются только яркие.
 */
function drawRealStars(
    context: CanvasRenderingContext2D,
    projection: Projection,
    size: MapSize,
    camera: SkyCamera,
    data: SkyData,
    night: Night,
    target: Vector3,
) {
    const deeper = 0.8 * Math.log2(NORMAL_FIELD_DEG / camera.fieldDeg)
    const scale = clamp(
        Math.min(size.width, size.height) / 620,
        0.85,
        1.2,
    )
    const margin = 30

    for (const star of data.stars) {
        const point = projection.project(star.place)

        if (
            !point
            || point.x < -margin
            || point.y < -margin
            || point.x > size.width + margin
            || point.y > size.height + margin
        ) {
            continue
        }

        const air = readAir(night, star.place)
        // Звезду, о которой спрашивают, видно всегда.
        const isTarget = dotProduct(star.place, target) > TARGET_COSINE
        const magnitude = star.magnitude + air.dimming
        const reserve = faintestMagnitude(night, air) + deeper - magnitude

        if (reserve < 0 && !isTarget) {
            continue
        }

        const brightness = 10 ** (-0.17 * magnitude)
        const radius = (0.55 + 1.7 * brightness) * scale
        const visibility = clamp(0.34 + reserve * 0.34, isTarget ? 0.6 : 0, 1)
        const color = realStarColor(star.color)

        if (magnitude < 3.4) {
            // влажный воздух рассеивает свет вокруг ярких звёзд
            const glow = radius * (8 + 9 * night.haze)

            context.globalAlpha = clamp(
                (0.75 - 0.19 * magnitude) * visibility,
                0.08,
                1,
            )
            context.drawImage(
                getGlow(star.color),
                point.x - glow / 2,
                point.y - glow / 2,
                glow,
                glow,
            )
            context.globalAlpha = 1
        }

        context.beginPath()
        context.arc(point.x, point.y, radius, 0, 2 * Math.PI)
        context.fillStyle = rgb(color, visibility)
        context.fill()
    }
}


function drawStars(
    context: CanvasRenderingContext2D,
    projection: Projection,
    size: MapSize,
    camera: SkyCamera,
    data: SkyData,
    look: SkyLook,
    faintest = LOOKS[look].limitingMagnitude,
) {
    // Чем ближе смотрим, тем крупнее точки и больше слабых звёзд.
    const zoom = Math.sqrt(NORMAL_FIELD_DEG / camera.fieldDeg)
    const limit = faintest + 1.6 * Math.log2(zoom)
    // На маленькой карте звёзды чуть мельче.
    const scale = clamp(
        Math.min(size.width, size.height) / 520,
        0.72,
        1.15,
    ) * clamp(zoom, 0.75, 1.5)
    const margin = 40

    for (const star of data.stars) {
        if (star.magnitude > limit) {
            continue
        }

        const point = projection.project(star.place)

        if (
            !point
            || point.x < -margin
            || point.y < -margin
            || point.x > size.width + margin
            || point.y > size.height + margin
        ) {
            continue
        }

        const brightness = 10 ** (-0.14 * star.magnitude)

        if (look === 'chart') {
            const radius = Math.max(0.55, 6.2 * brightness * scale)

            // белый ободок отделяет звезду от соседей и от линий
            context.beginPath()
            context.arc(point.x, point.y, radius + 0.8, 0, 2 * Math.PI)
            context.fillStyle = '#ffffff'
            context.fill()
            context.beginPath()
            context.arc(point.x, point.y, radius, 0, 2 * Math.PI)
            context.fillStyle = '#111111'
            context.fill()
            continue
        }

        const color = starColor(star.color)
        const radius = Math.max(0.5, 5 * brightness * scale)
        // слабые звёзды не только мельче, но и тусклее
        const alpha = clamp(1.28 - star.magnitude * 0.13, 0.42, 1)

        if (star.magnitude < 3.2) {
            const glow = radius * 7

            context.globalAlpha = clamp(
                0.72 - star.magnitude * 0.14,
                0.2,
                0.85,
            )
            context.drawImage(
                getGlow(star.color),
                point.x - glow / 2,
                point.y - glow / 2,
                glow,
                glow,
            )
            context.globalAlpha = 1
        }

        context.beginPath()
        context.arc(point.x, point.y, radius, 0, 2 * Math.PI)
        context.fillStyle = rgb(color, alpha)
        context.fill()
    }
}


// Созвездие ответа и места, занятые подписями.
export type SkyHighlight = {
    region: ConstellationRegion
    taken: readonly Box[]
}

export type SkyScene = {
    camera: SkyCamera
    target: Vector3
    look: SkyLook
    // условия наблюдения, нужны только настоящему небу
    night: Night
    showLines: boolean
    showNames: boolean
    // сетка координат планетария
    showGrid?: boolean
    // самые слабые звёзды карты, если не как обычно
    faintest?: number
    highlight?: SkyHighlight | null
}

/*
 * Рисует карту целиком. Размер — в CSS-пикселях, чёткость
 * экрана (devicePixelRatio) учтена в настройке context.
 */
export function drawSky(
    context: CanvasRenderingContext2D,
    data: SkyData,
    size: MapSize,
    {
        camera,
        target,
        look,
        night,
        showLines,
        showNames,
        showGrid = look === 'planetarium',
        faintest,
        highlight = null,
    }: SkyScene,
) {
    const projection = createProjection(camera, size)
    const isSky = look === 'sky'

    drawBackground(
        context,
        projection,
        size,
        getTexture(data.milkyWay, look),
        isSky ? night : null,
    )

    if (showGrid) {
        drawGrid(context, projection, size)
    }

    const accent = highlight
        ? getComputedStyle(context.canvas).getPropertyValue('--accent')
        : ''

    if (highlight) {
        drawRegion(context, projection, camera, highlight.region, accent)
    }

    if (showLines) {
        const { line, lineWidth } = LOOKS[look]
        const own = highlight?.region.lines

        drawLines(
            context,
            projection,
            own ? data.lines.filter((item) => !own.has(item)) : data.lines,
            line,
            lineWidth,
        )

        if (own) {
            drawLines(context, projection, own, accent, lineWidth + 0.6)
        }
    }

    if (isSky) {
        drawRealStars(
            context,
            projection,
            size,
            camera,
            data,
            night,
            target,
        )
    } else {
        drawStars(
            context,
            projection,
            size,
            camera,
            data,
            look,
            faintest,
        )
    }

    if (showNames) {
        drawNames(context, projection, size, data, target, highlight)
    }
}
