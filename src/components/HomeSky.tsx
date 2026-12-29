import { RotateCcw } from 'lucide-react'
import {
    useEffect,
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
} from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'

import type { StudyOverview } from '../hooks/useStudyOverview'
import { constellationName } from '../data/constellations'
import homeSky from '../data/homeSky.json'
import { messierObjects } from '../data/messierObjects'
import { mainStars, stars } from '../data/stars'
import {
    crossProduct,
    DEG_TO_RAD,
    scaleVector,
    vectorFromRaDec,
} from '../features/skycharts/math'
import type { Point2, Vector3 } from '../features/skycharts/math'
import { parseAngle } from '../features/skycharts/parseAngle'
import { useLanguage } from '../i18n/language'
import { starName } from '../i18n/localizedData'
import { defineText, useText } from '../i18n/text'
import {
    getConstellationStreaks,
    REQUIRED_CONSTELLATION_STREAK,
} from '../progress/constellationProgress'
import { REQUIRED_STREAK } from '../progress/spacedRepetition'
import { useTheme } from '../theme'
import {
    constellationIds,
    createGlobeCamera,
    drawGlobe,
    findOnGlobe,
    getDragTurn,
    starSize,
    turnGlobe,
} from './skyGlobe'
import type { GlobeColors, GlobeMark } from './skyGlobe'


const text = defineText({
    ru: {
        label: (lit: number, total: number) =>
            `Небесная сфера. Выучено ${lit} из ${total} звёзд, `
            + 'объектов Мессье и созвездий.',
        plainLabel: 'Небесная сфера.',
        hint: 'Сферу можно крутить',
        reset: 'Вернуть вид',
        stars: 'Звёзды',
        messier: 'Мессье',
        constellations: 'Созвездия',
        learned: 'выучено',
        streak: (streak: number, required: number) =>
            `серия ${streak} из ${required}`,
        notStarted: 'ещё не начато',
    },
    en: {
        label: (lit: number, total: number) =>
            `Celestial sphere. ${lit} of ${total} stars, `
            + 'Messier objects and constellations learned.',
        plainLabel: 'Celestial sphere.',
        hint: 'Drag to rotate the sphere',
        reset: 'Reset view',
        stars: 'Stars',
        messier: 'Messier',
        constellations: 'Constellations',
        learned: 'learned',
        streak: (streak: number, required: number) =>
            `streak ${streak} of ${required}`,
        notStarted: 'not started',
    },
})


type SkyItem = {
    name: string
    streak: number
    required: number
}

type Drag = {
    pointerId: number
    start: Point2
    last: Point2
    lastTime: number
    hasMoved: boolean
    // последний поворот: с ним сфера крутится по инерции
    axis: Vector3 | null
    // радиан в миллисекунду
    speed: number
}


const START_DEC_DEG = 35
const DRAG_THRESHOLD_PX = 4
const KEY_TURN = 10 * DEG_TO_RAD
const MAX_PIXEL_RATIO = 2
// за столько миллисекунд инерция ослабевает в e раз
const SPIN_FADE_MS = 420
const MAX_SPIN_SPEED = 0.006
const MIN_SPIN_SPEED = 0.00004
// палец остановился перед отпусканием: инерции нет
const HOLD_MS = 60

const starCoordinates =
    homeSky as unknown as Record<string, [number, number, number]>

const messierPlaces = messierObjects.map((object) => ({
    id: `m${object.number}`,
    title: object.title,
    place: vectorFromRaDec(
        parseAngle(object.rightAscension) * 15,
        parseAngle(object.declination),
    ),
}))

const mainStarIds = new Set(mainStars.map((star) => star.id))


// Прямое восхождение, которое сегодня в полночь на юге.
function getMidnightRa(date: Date): number {
    // около 22 сентября в полночь на юге α = 0
    const daysSinceEquinox = (
        date.getTime()
        - Date.UTC(date.getUTCFullYear(), 8, 22)
    ) / 86_400_000

    return daysSinceEquinox / 365.25 * 360
}


function readColors(element: Element): GlobeColors {
    const style = getComputedStyle(element)
    const read = (name: string) => style.getPropertyValue(name).trim()

    return {
        disc: read('--sky-disc'),
        border: read('--border-strong'),
        grid: read('--sky-grid'),
        dot: read('--sky-dot'),
        cursor: read('--text'),
        star: read('--sky-star'),
        messier: read('--sky-messier'),
        constellation: read('--sky-constellation'),
    }
}


/*
 * Сфера прогресса: у звёзд, объектов Мессье и созвездий свои
 * цвета. Метка тем ярче, чем длиннее серия правильных ответов.
 */
function HomeSky({
    overview,
}: {
    overview: StudyOverview | null
}) {
    const t = useText(text)
    const language = useLanguage()
    const theme = useTheme()
    const canvasRef = useRef<HTMLCanvasElement | null>(null)
    const dragRef = useRef<Drag | null>(null)
    const [side, setSide] = useState(0)
    const [startCamera] = useState(() => (
        createGlobeCamera(getMidnightRa(new Date()), START_DEC_DEG)
    ))
    const [camera, setCamera] = useState(startCamera)
    const [isDragged, setIsDragged] = useState(false)
    const [spin, setSpin] =
        useState<{ axis: Vector3, speed: number } | null>(null)
    const [hoveredId, setHoveredId] = useState<string | null>(null)

    // без одной из частей общее число было бы неверным
    const isLoaded = Boolean(
        overview?.messier && overview.stars && overview.skyCharts,
    )

    const { marks, items, constellationLight } = useMemo(() => {
        const streaks = new Map<string, number>()
        const items = new Map<string, SkyItem>()
        const marks: GlobeMark[] = []
        const constellationLight = new Map<string, number>()
        // гостю показываем просто небо
        const hasProgress = Boolean(overview?.messier && overview.stars)

        for (const item of [
            ...(overview?.stars ?? []),
            ...(overview?.messier ?? []),
        ]) {
            streaks.set(item.item_id, item.streak)
        }

        for (const { id, title, place } of messierPlaces) {
            const streak = streaks.get(id) ?? 0

            items.set(id, { name: title, streak, required: REQUIRED_STREAK })
            marks.push({
                id,
                kind: 'messier',
                place,
                size: 3.2,
                light: streak / REQUIRED_STREAK,
                isHollow: hasProgress && streak === 0,
            })
        }

        for (const star of stars) {
            const coordinates = starCoordinates[star.id]

            // дополнительные звёзды видны, когда они уже начаты
            if (
                !coordinates
                || (!mainStarIds.has(star.id) && !streaks.has(star.id))
            ) {
                continue
            }

            const streak = streaks.get(star.id) ?? 0

            items.set(star.id, {
                name: `${starName(star, language)}, ${star.designation}`,
                streak,
                required: REQUIRED_STREAK,
            })
            marks.push({
                id: star.id,
                kind: 'star',
                place: vectorFromRaDec(coordinates[0], coordinates[1]),
                size: starSize(coordinates[2]),
                light: streak / REQUIRED_STREAK,
                isHollow: hasProgress && streak === 0,
            })
        }

        const drawn = getConstellationStreaks(overview?.skyCharts ?? [])

        for (const iau of constellationIds) {
            const streak = Math.min(
                drawn.get(iau) ?? 0,
                REQUIRED_CONSTELLATION_STREAK,
            )

            items.set(iau, {
                name: constellationName(iau, language),
                streak,
                required: REQUIRED_CONSTELLATION_STREAK,
            })
            constellationLight.set(
                iau,
                streak / REQUIRED_CONSTELLATION_STREAK,
            )
        }

        return { marks, items, constellationLight }
    }, [language, overview])

    useLayoutEffect(() => {
        const canvas = canvasRef.current

        if (!canvas) {
            return
        }

        const measure = () => setSide(canvas.clientWidth)
        const observer = new ResizeObserver(measure)

        measure()
        observer.observe(canvas)

        return () => observer.disconnect()
    }, [])

    useLayoutEffect(() => {
        const canvas = canvasRef.current
        const context = canvas?.getContext('2d')

        if (!canvas || !context || !side) {
            return
        }

        const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO)
        const pixels = Math.round(side * ratio)

        if (canvas.width !== pixels) {
            canvas.width = pixels
            canvas.height = pixels
        }

        context.setTransform(ratio, 0, 0, ratio, 0, 0)
        drawGlobe(context, camera, side, readColors(canvas), {
            marks,
            constellationLight,
            hoveredId,
        })
        // theme меняет цвета, которые читаются из CSS
    }, [camera, constellationLight, hoveredId, marks, side, theme])

    // Сфера докручивается после того, как её отпустили.
    useEffect(() => {
        if (!spin) {
            return
        }

        let { speed } = spin
        let previous = performance.now()
        let frame = requestAnimationFrame(function step(now) {
            const elapsed = Math.min(now - previous, 50)

            previous = now
            speed *= Math.exp(-elapsed / SPIN_FADE_MS)

            if (speed < MIN_SPIN_SPEED) {
                setSpin(null)
                return
            }

            const angle = speed * elapsed

            setCamera((current) => turnGlobe(current, spin.axis, angle))
            frame = requestAnimationFrame(step)
        })

        return () => cancelAnimationFrame(frame)
    }, [spin])

    const hovered = hoveredId ? items.get(hoveredId) : undefined
    const isTurned = camera !== startCamera
    const learnedCount = [...items.values()].filter(
        (item) => item.streak >= item.required,
    ).length

    function getPoint(event: PointerEvent<HTMLCanvasElement>): Point2 {
        const frame = event.currentTarget.getBoundingClientRect()

        return {
            x: event.clientX - frame.left,
            y: event.clientY - frame.top,
        }
    }

    function handlePointerDown(event: PointerEvent<HTMLCanvasElement>) {
        if (!event.isPrimary || event.button !== 0) {
            return
        }

        const point = getPoint(event)

        setSpin(null)
        setHoveredId(findOnGlobe(camera, side, marks, point))
        dragRef.current = {
            pointerId: event.pointerId,
            start: point,
            last: point,
            lastTime: event.timeStamp,
            hasMoved: false,
            axis: null,
            speed: 0,
        }
    }

    function handlePointerMove(event: PointerEvent<HTMLCanvasElement>) {
        const drag = dragRef.current
        const point = getPoint(event)

        if (!drag) {
            if (!spin) {
                setHoveredId(findOnGlobe(camera, side, marks, point))
            }
            return
        }

        if (event.pointerId !== drag.pointerId) {
            return
        }

        if (!drag.hasMoved) {
            if (
                Math.hypot(point.x - drag.start.x, point.y - drag.start.y)
                < DRAG_THRESHOLD_PX
            ) {
                return
            }

            drag.hasMoved = true
            event.currentTarget.setPointerCapture(event.pointerId)
            setIsDragged(true)
            setHoveredId(null)
        }

        const turn = getDragTurn(camera, side, drag.last, point)

        if (!turn) {
            return
        }

        const elapsed = Math.max(1, event.timeStamp - drag.lastTime)

        drag.axis = turn.axis
        // скорость сглажена: события мыши приходят неровно
        drag.speed = drag.speed * 0.5 + turn.angle / elapsed * 0.5
        drag.last = point
        drag.lastTime = event.timeStamp
        setCamera((current) => turnGlobe(current, turn.axis, turn.angle))
    }

    function handlePointerEnd(event: PointerEvent<HTMLCanvasElement>) {
        const drag = dragRef.current

        if (!drag || event.pointerId !== drag.pointerId) {
            return
        }

        dragRef.current = null
        setIsDragged(false)

        if (
            event.type === 'pointerup'
            && drag.axis
            && event.timeStamp - drag.lastTime < HOLD_MS
            && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            setSpin({
                axis: drag.axis,
                speed: Math.min(drag.speed, MAX_SPIN_SPEED),
            })
        }
    }

    function handleKeyDown(event: KeyboardEvent) {
        const right = crossProduct(camera.center, camera.up)
        const axis = {
            ArrowLeft: scaleVector(camera.up, -1),
            ArrowRight: camera.up,
            ArrowUp: right,
            ArrowDown: scaleVector(right, -1),
        }[event.key]

        if (!axis) {
            return
        }

        event.preventDefault()
        setSpin(null)
        setHoveredId(null)
        setCamera((current) => turnGlobe(current, axis, KEY_TURN))
    }

    function resetView() {
        setSpin(null)
        setHoveredId(null)
        setCamera(startCamera)
    }

    function describe(item: SkyItem): string {
        if (item.streak >= item.required) {
            return t.learned
        }

        return item.streak > 0
            ? t.streak(item.streak, item.required)
            : t.notStarted
    }

    return (
        <figure className="home-sky">
            <div className="home-sky-globe">
                <canvas
                    // Пока прогресс не загружен, о нём ничего не говорим.
                    aria-label={isLoaded
                        ? t.label(learnedCount, items.size)
                        : t.plainLabel}
                    className={isDragged ? 'is-dragged' : undefined}
                    onKeyDown={handleKeyDown}
                    onPointerCancel={handlePointerEnd}
                    onPointerDown={handlePointerDown}
                    onPointerLeave={(event) => {
                        // Палец уходит со сферы сразу после нажатия,
                        // а подпись должна остаться.
                        if (event.pointerType !== 'touch') {
                            setHoveredId(null)
                        }

                        // Нажатие без сдвига ещё не захвачено.
                        if (!dragRef.current?.hasMoved) {
                            dragRef.current = null
                        }
                    }}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerEnd}
                    ref={canvasRef}
                    role="img"
                    tabIndex={0}
                />

                {isTurned ? (
                    <button
                        aria-label={t.reset}
                        className="btn home-sky-reset"
                        onClick={resetView}
                        title={t.reset}
                        type="button"
                    >
                        <RotateCcw aria-hidden="true" size={18} />
                    </button>
                ) : null}
            </div>

            <ul className="home-sky-legend">
                <li>
                    <i aria-hidden="true" className="home-sky-legend-star" />
                    {t.stars}
                </li>
                <li>
                    <i aria-hidden="true" className="home-sky-legend-messier" />
                    {t.messier}
                </li>
                <li>
                    <i
                        aria-hidden="true"
                        className="home-sky-legend-constellation"
                    />
                    {t.constellations}
                </li>
            </ul>

            <figcaption className="home-sky-caption">
                {hovered ? (
                    <>
                        <strong>{hovered.name}</strong>
                        {' '}
                        {isLoaded ? describe(hovered) : null}
                    </>
                ) : isTurned ? null : t.hint}
            </figcaption>
        </figure>
    )
}


export default HomeSky
