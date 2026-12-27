import { useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import {
    calculateZoomedViewBox,
    clampViewBox,
    clientPointToChartPoint,
    INITIAL_VIEWBOX,
    MIN_VIEWBOX_SIZE,
    sameViewBox,
    VIEWPORT_SIZE,
} from './chartViewport'
import type { ViewBox } from './chartViewport'
import { clamp } from './math'
import type { Point2 } from './math'

// Масштаб и перемещение карты: колесо, кнопки, перетаскивание
// приближенной карты и щипок двумя пальцами. Касания без сдвига
// передаются наружу как onTap. Штрих, начатый там, где canDraw
// ответил «да», рисует линию: целиком он приходит в onDraw. Жест,
// который взял onGrab, тащит отметку. Долгое касание — это onHold.

const CLICK_MOVEMENT_LIMIT_PX = 6
const TOUCH_TAP_MOVEMENT_LIMIT_PX = 10
const TOUCH_HIT_RADIUS_MULTIPLIER = 2
const HOLD_MS = 450

type ChartPointerEvent = ReactPointerEvent<HTMLElement>

export type ChartPointer = {
    // Точка под указателем в координатах карты.
    point: Point2

    // Переводит радиус попадания из пикселей экрана в единицы карты
    // (с учётом масштаба и увеличенного радиуса для пальца).
    hitRadius: (pixels: number) => number

    // Сколько единиц карты в одном пикселе экрана.
    unitsPerPixel: number
    isTouch: boolean
    clientX: number
    clientY: number
}

type PointerState = {
    pointerId: number
    startClientX: number
    startClientY: number
    startViewBox: ViewBox
    moved: boolean

    // Точки штриха, если этот жест рисует, а не двигает карту.
    drawnPoints: Point2[] | null

    // Этот жест тащит отметку.
    grabbing: boolean

    // Палец, оставшийся после щипка: он только двигает карту,
    // но не ставит отметок и не стирает.
    afterPinch: boolean
}

type PinchState = {
    startDistance: number
    startViewBox: ViewBox

    // Точка карты под серединой между пальцами в начале щипка.
    // Она остаётся под пальцами, пока они двигаются.
    anchor: Point2
}

export type ChartViewportOptions = {
    onTap: (pointer: ChartPointer) => void
    canDraw?: (pointer: ChartPointer) => boolean
    onDraw?: (path: readonly Point2[], pointer: ChartPointer) => void

    // true — под указателем есть что тащить.
    onGrab?: (pointer: ChartPointer) => boolean
    onGrabMove?: (pointer: ChartPointer) => void
    // null — жест прервали, отметка остаётся на месте.
    onGrabEnd?: (pointer: ChartPointer | null) => void

    // Палец долго стоит на месте. true — касание на этом закончено.
    onHold?: (pointer: ChartPointer) => boolean
}

function tapMovementLimit(event: ChartPointerEvent) {
    return event.pointerType === 'touch'
        ? TOUCH_TAP_MOVEMENT_LIMIT_PX
        : CLICK_MOVEMENT_LIMIT_PX
}

// Захват указателя — удобство, а не необходимость:
// если браузер отказал (указатель уже исчез), просто
// продолжаем без него.
function capturePointer(event: ChartPointerEvent) {
    try {
        event.currentTarget.setPointerCapture(event.pointerId)
    } catch {
        // Без захвата жест всё равно отработает.
    }
}

function releaseCapture(event: ChartPointerEvent) {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId)
    }
}

export function useChartViewport({
    onTap,
    canDraw,
    onDraw,
    onGrab,
    onGrabMove,
    onGrabEnd,
    onHold,
}: ChartViewportOptions) {
    // Жесты принимает вся область вокруг карты: приближенная карта
    // занимает её целиком. Координаты считаются от квадрата SVG.
    const areaRef = useRef<HTMLDivElement | null>(null)
    const svgRef = useRef<SVGSVGElement | null>(null)
    const pointerStateRef = useRef<PointerState | null>(null)
    const activePointersRef = useRef<Map<number, Point2>>(new Map())
    const pinchStateRef = useRef<PinchState | null>(null)
    const holdTimerRef = useRef<number | undefined>(undefined)
    const viewBoxRef = useRef<ViewBox>(INITIAL_VIEWBOX)
    const [viewBox, setViewBox] = useState<ViewBox>(INITIAL_VIEWBOX)

    // Штрих, который рисуют прямо сейчас.
    const [drawnPath, setDrawnPath] = (
        useState<readonly Point2[] | null>(null)
    )

    const isZoomed = viewBox.width < VIEWPORT_SIZE

    function chartBounds() {
        return svgRef.current?.getBoundingClientRect() ?? new DOMRect()
    }

    function applyViewBox(nextViewBox: ViewBox) {
        const clampedViewBox = clampViewBox(nextViewBox)

        viewBoxRef.current = clampedViewBox
        setViewBox(clampedViewBox)
    }

    function resetViewBox() {
        viewBoxRef.current = INITIAL_VIEWBOX
        setViewBox(INITIAL_VIEWBOX)
    }

    function zoomFromCenter(scaleFactor: number) {
        const currentViewBox = viewBoxRef.current

        applyViewBox(calculateZoomedViewBox(
            currentViewBox,
            currentViewBox.x + currentViewBox.width / 2,
            currentViewBox.y + currentViewBox.height / 2,
            scaleFactor,
        ))
    }

    // Масштаб сбрасывается при смене карты: страница задаёт
    // компоненту новый key, и он монтируется заново.
    useEffect(() => {
        const area = areaRef.current

        if (!area) {
            return
        }

        // Слушатель неплавный (passive: false), чтобы можно было
        // отменить прокрутку страницы. Отменяем её только когда
        // масштаб действительно меняется: на минимальном масштабе
        // прокрутка вниз уходит странице.
        const handleWheel = (event: WheelEvent) => {
            const bounds = chartBounds()
            const currentViewBox = viewBoxRef.current
            const pointer = clientPointToChartPoint(
                event.clientX,
                event.clientY,
                bounds,
                currentViewBox,
            )
            const scaleFactor = event.deltaY < 0 ? 0.82 : 1.22
            const nextViewBox = calculateZoomedViewBox(
                currentViewBox,
                pointer.x,
                pointer.y,
                scaleFactor,
            )

            if (sameViewBox(nextViewBox, currentViewBox)) {
                return
            }

            event.preventDefault()
            viewBoxRef.current = nextViewBox
            setViewBox(nextViewBox)
        }

        // Пока палец рисует, страница не прокручивается.
        const handleTouchMove = (event: TouchEvent) => {
            if (pointerStateRef.current?.drawnPoints) {
                event.preventDefault()
            }
        }

        area.addEventListener('wheel', handleWheel, { passive: false })
        area.addEventListener(
            'touchmove',
            handleTouchMove,
            { passive: false },
        )

        return () => {
            window.clearTimeout(holdTimerRef.current)
            area.removeEventListener('wheel', handleWheel)
            area.removeEventListener('touchmove', handleTouchMove)
        }
    }, [])

    function chartPointerFromEvent(event: ChartPointerEvent): ChartPointer {
        const bounds = chartBounds()
        const currentViewBox = viewBoxRef.current
        const unitsPerPixel = currentViewBox.width / bounds.width
        const hitScale = event.pointerType === 'touch'
            ? TOUCH_HIT_RADIUS_MULTIPLIER
            : 1

        return {
            point: clientPointToChartPoint(
                event.clientX,
                event.clientY,
                bounds,
                currentViewBox,
            ),
            hitRadius: (pixels) => pixels * hitScale * unitsPerPixel,
            unitsPerPixel,
            isTouch: event.pointerType === 'touch',
            clientX: event.clientX,
            clientY: event.clientY,
        }
    }

    function firstTwoPointers() {
        const pointers = [...activePointersRef.current.values()]

        return pointers.length >= 2
            ? [pointers[0], pointers[1]] as const
            : null
    }

    function stopHoldTimer() {
        window.clearTimeout(holdTimerRef.current)
    }

    // Жест закончился не там, где его ждали: всё остаётся как было.
    function dropGesture() {
        stopHoldTimer()

        if (pointerStateRef.current?.grabbing) {
            onGrabEnd?.(null)
        }

        pointerStateRef.current = null
        setDrawnPath(null)
    }

    function startPinch() {
        const pointers = firstTwoPointers()

        if (!pointers) {
            return
        }

        const [first, second] = pointers
        const bounds = chartBounds()

        pinchStateRef.current = {
            startDistance: Math.max(
                Math.hypot(first.x - second.x, first.y - second.y),
                1,
            ),
            startViewBox: viewBoxRef.current,
            anchor: clientPointToChartPoint(
                (first.x + second.x) / 2,
                (first.y + second.y) / 2,
                bounds,
                viewBoxRef.current,
            ),
        }

        // Щипок отменяет начатое касание первого пальца:
        // ни отметки, ни выбора звезды, ни линии.
        dropGesture()
    }

    function updatePinch(pinchState: PinchState) {
        const pointers = firstTwoPointers()

        if (!pointers) {
            return
        }

        const [first, second] = pointers
        const bounds = chartBounds()
        const distance = Math.max(
            Math.hypot(first.x - second.x, first.y - second.y),
            1,
        )
        const nextWidth = clamp(
            pinchState.startViewBox.width
            * pinchState.startDistance
            / distance,
            MIN_VIEWBOX_SIZE,
            VIEWPORT_SIZE,
        )
        const midpointX = (first.x + second.x) / 2
        const midpointY = (first.y + second.y) / 2

        applyViewBox({
            x: (
                pinchState.anchor.x
                - (midpointX - bounds.left)
                / bounds.width
                * nextWidth
            ),
            y: (
                pinchState.anchor.y
                - (midpointY - bounds.top)
                / bounds.height
                * nextWidth
            ),
            width: nextWidth,
            height: nextWidth,
        })
    }

    function finishPinchIfNeeded() {
        if (
            !pinchStateRef.current
            || activePointersRef.current.size >= 2
        ) {
            return
        }

        pinchStateRef.current = null

        // Оставшийся палец может продолжать двигать карту,
        // но его отпускание не считается касанием.
        const remaining = [...activePointersRef.current.entries()][0]

        pointerStateRef.current = remaining
            ? {
                pointerId: remaining[0],
                startClientX: remaining[1].x,
                startClientY: remaining[1].y,
                startViewBox: viewBoxRef.current,
                moved: true,
                drawnPoints: null,
                grabbing: false,
                afterPinch: true,
            }
            : null
    }

    function onPointerDown(event: ChartPointerEvent) {
        // На маке Ctrl и нажатие — это правая кнопка.
        if (
            event.pointerType === 'mouse'
            && (event.button !== 0 || event.ctrlKey)
        ) {
            return
        }

        const activePointers = activePointersRef.current

        // Первый палец (или мышь) начинает новый жест:
        // забываем указатели, чьё отпускание могли пропустить.
        if (event.isPrimary) {
            activePointers.clear()
            pinchStateRef.current = null
        }

        activePointers.set(event.pointerId, {
            x: event.clientX,
            y: event.clientY,
        })

        if (event.pointerType === 'touch' && activePointers.size >= 2) {
            startPinch()
            return
        }

        if (activePointers.size > 1) {
            return
        }

        const pointer = chartPointerFromEvent(event)
        const grabbing = Boolean(onGrab?.(pointer))
        const drawing = !grabbing && Boolean(canDraw?.(pointer))

        pointerStateRef.current = {
            pointerId: event.pointerId,
            startClientX: event.clientX,
            startClientY: event.clientY,
            startViewBox: viewBoxRef.current,
            moved: false,
            drawnPoints: drawing ? [pointer.point] : null,
            grabbing,
            afterPinch: false,
        }

        stopHoldTimer()

        if (pointer.isTouch && onHold) {
            holdTimerRef.current = window.setTimeout(() => {
                const state = pointerStateRef.current

                if (
                    state?.pointerId === event.pointerId
                    && !state.moved
                    && onHold(pointer)
                ) {
                    dropGesture()
                }
            }, HOLD_MS)
        }

        // Иначе отпускание над панелью до карты не дошло бы.
        capturePointer(event)
    }

    function onPointerMove(event: ChartPointerEvent) {
        const activePointers = activePointersRef.current

        if (activePointers.has(event.pointerId)) {
            activePointers.set(event.pointerId, {
                x: event.clientX,
                y: event.clientY,
            })
        }

        const pinchState = pinchStateRef.current

        if (pinchState) {
            updatePinch(pinchState)
            return
        }

        const pointerState = pointerStateRef.current

        if (!pointerState || pointerState.pointerId !== event.pointerId) {
            return
        }

        // Кнопку отпустили там, где мы этого не видели.
        if (event.pointerType === 'mouse' && event.buttons === 0) {
            activePointers.clear()
            dropGesture()
            return
        }

        const clientDeltaX = event.clientX - pointerState.startClientX
        const clientDeltaY = event.clientY - pointerState.startClientY

        if (
            Math.hypot(clientDeltaX, clientDeltaY)
            > tapMovementLimit(event)
        ) {
            pointerState.moved = true
            stopHoldTimer()
        }

        if (pointerState.grabbing) {
            if (pointerState.moved) {
                onGrabMove?.(chartPointerFromEvent(event))
            }

            return
        }

        if (pointerState.drawnPoints) {
            pointerState.drawnPoints.push(chartPointerFromEvent(event).point)

            if (pointerState.moved) {
                setDrawnPath([...pointerState.drawnPoints])
            }

            return
        }

        if (!pointerState.moved || !isZoomed) {
            return
        }

        const bounds = chartBounds()
        const deltaX = (
            clientDeltaX
            * pointerState.startViewBox.width
            / bounds.width
        )
        const deltaY = (
            clientDeltaY
            * pointerState.startViewBox.height
            / bounds.height
        )

        applyViewBox({
            ...pointerState.startViewBox,
            x: pointerState.startViewBox.x - deltaX,
            y: pointerState.startViewBox.y - deltaY,
        })
    }

    function onPointerUp(event: ChartPointerEvent) {
        activePointersRef.current.delete(event.pointerId)
        stopHoldTimer()

        if (pinchStateRef.current) {
            finishPinchIfNeeded()
            releaseCapture(event)
            return
        }

        const pointerState = pointerStateRef.current

        if (!pointerState || pointerState.pointerId !== event.pointerId) {
            releaseCapture(event)
            return
        }

        if (pointerState.afterPinch) {
            // Только перемещение карты, без действий.
        } else if (!pointerState.moved) {
            if (pointerState.grabbing) {
                onGrabEnd?.(null)
            }

            onTap(chartPointerFromEvent(event))
        } else if (pointerState.grabbing) {
            onGrabEnd?.(chartPointerFromEvent(event))
        } else if (pointerState.drawnPoints) {
            const pointer = chartPointerFromEvent(event)

            onDraw?.([...pointerState.drawnPoints, pointer.point], pointer)
        }

        setDrawnPath(null)
        pointerStateRef.current = null
        releaseCapture(event)
    }

    // Бросает штрих, который ведут прямо сейчас: линия не появится.
    // true — штрих был.
    function cancelDrawing() {
        const isDrawing = drawnPath !== null

        if (pointerStateRef.current?.drawnPoints) {
            dropGesture()
        }

        return isDrawing
    }

    function onPointerCancel(event: ChartPointerEvent) {
        activePointersRef.current.delete(event.pointerId)

        if (pinchStateRef.current) {
            finishPinchIfNeeded()
            return
        }

        if (pointerStateRef.current?.pointerId === event.pointerId) {
            dropGesture()
        }
    }

    return {
        areaRef,
        svgRef,
        viewBox,
        drawnPath,
        isZoomed,
        zoomFromCenter,
        resetViewBox,
        cancelDrawing,
        dropGesture,
        pointerHandlers: {
            onPointerDown,
            onPointerMove,
            onPointerUp,
            onPointerCancel,
        },
    }
}
