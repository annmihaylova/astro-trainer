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
// передаются наружу как onTap, режим «мазка» (ластик отметок) —
// как onStroke на каждом событии указателя.

const CLICK_MOVEMENT_LIMIT_PX = 6
const TOUCH_TAP_MOVEMENT_LIMIT_PX = 10
const TOUCH_HIT_RADIUS_MULTIPLIER = 2

type SvgPointerEvent = ReactPointerEvent<SVGSVGElement>

export type ChartPointer = {
    // Точка под указателем в координатах карты.
    point: Point2

    // Переводит радиус попадания из пикселей экрана в единицы карты
    // (с учётом масштаба и увеличенного радиуса для пальца).
    hitRadius: (pixels: number) => number
}

type PointerState = {
    pointerId: number
    startClientX: number
    startClientY: number
    startViewBox: ViewBox
    moved: boolean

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
    strokeMode: boolean
    onStroke: (pointer: ChartPointer) => void
    onTap: (pointer: ChartPointer) => void
}

function tapMovementLimit(event: SvgPointerEvent) {
    return event.pointerType === 'touch'
        ? TOUCH_TAP_MOVEMENT_LIMIT_PX
        : CLICK_MOVEMENT_LIMIT_PX
}

// Захват указателя — удобство, а не необходимость:
// если браузер отказал (указатель уже исчез), просто
// продолжаем без него.
function capturePointer(event: SvgPointerEvent) {
    try {
        event.currentTarget.setPointerCapture(event.pointerId)
    } catch {
        // Без захвата жест всё равно отработает.
    }
}

function releaseCapture(event: SvgPointerEvent) {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId)
    }
}

export function useChartViewport({
    strokeMode,
    onStroke,
    onTap,
}: ChartViewportOptions) {
    const svgRef = useRef<SVGSVGElement | null>(null)
    const pointerStateRef = useRef<PointerState | null>(null)
    const activePointersRef = useRef<Map<number, Point2>>(new Map())
    const pinchStateRef = useRef<PinchState | null>(null)
    const viewBoxRef = useRef<ViewBox>(INITIAL_VIEWBOX)
    const [viewBox, setViewBox] = useState<ViewBox>(INITIAL_VIEWBOX)

    const isZoomed = viewBox.width < VIEWPORT_SIZE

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
        const svgElement = svgRef.current

        if (!svgElement) {
            return
        }

        // Слушатель неплавный (passive: false), чтобы можно было
        // отменить прокрутку страницы. Отменяем её только когда
        // масштаб действительно меняется: на минимальном масштабе
        // прокрутка вниз уходит странице.
        const handleWheel = (event: WheelEvent) => {
            const bounds = svgElement.getBoundingClientRect()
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

        svgElement.addEventListener('wheel', handleWheel, { passive: false })

        return () => {
            svgElement.removeEventListener('wheel', handleWheel)
        }
    }, [])

    function chartPointerFromEvent(event: SvgPointerEvent): ChartPointer {
        const bounds = event.currentTarget.getBoundingClientRect()
        const currentViewBox = viewBoxRef.current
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
            hitRadius: (pixels) => (
                pixels
                * hitScale
                * currentViewBox.width
                / bounds.width
            ),
        }
    }

    function firstTwoPointers() {
        const pointers = [...activePointersRef.current.values()]

        return pointers.length >= 2
            ? [pointers[0], pointers[1]] as const
            : null
    }

    function startPinch(svgElement: SVGSVGElement) {
        const pointers = firstTwoPointers()

        if (!pointers) {
            return
        }

        const [first, second] = pointers
        const bounds = svgElement.getBoundingClientRect()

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
        // ни отметки, ни выбора звезды.
        pointerStateRef.current = null
    }

    function updatePinch(svgElement: SVGSVGElement, pinchState: PinchState) {
        const pointers = firstTwoPointers()

        if (!pointers) {
            return
        }

        const [first, second] = pointers
        const bounds = svgElement.getBoundingClientRect()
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
                afterPinch: true,
            }
            : null
    }

    function onPointerDown(event: SvgPointerEvent) {
        if (event.pointerType === 'mouse' && event.button !== 0) {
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
            startPinch(event.currentTarget)
            return
        }

        if (activePointers.size > 1) {
            return
        }

        pointerStateRef.current = {
            pointerId: event.pointerId,
            startClientX: event.clientX,
            startClientY: event.clientY,
            startViewBox: viewBoxRef.current,
            moved: false,
            afterPinch: false,
        }

        if (strokeMode) {
            onStroke(chartPointerFromEvent(event))
            capturePointer(event)
            return
        }

        if (isZoomed) {
            capturePointer(event)
        }
    }

    function onPointerMove(event: SvgPointerEvent) {
        const activePointers = activePointersRef.current

        if (activePointers.has(event.pointerId)) {
            activePointers.set(event.pointerId, {
                x: event.clientX,
                y: event.clientY,
            })
        }

        const pinchState = pinchStateRef.current

        if (pinchState) {
            updatePinch(event.currentTarget, pinchState)
            return
        }

        const pointerState = pointerStateRef.current

        if (!pointerState || pointerState.pointerId !== event.pointerId) {
            return
        }

        const clientDeltaX = event.clientX - pointerState.startClientX
        const clientDeltaY = event.clientY - pointerState.startClientY

        if (
            Math.hypot(clientDeltaX, clientDeltaY)
            > tapMovementLimit(event)
        ) {
            pointerState.moved = true
        }

        if (strokeMode && !pointerState.afterPinch) {
            onStroke(chartPointerFromEvent(event))
            return
        }

        if (!pointerState.moved || !isZoomed) {
            return
        }

        const bounds = event.currentTarget.getBoundingClientRect()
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

    function onPointerUp(event: SvgPointerEvent) {
        activePointersRef.current.delete(event.pointerId)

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
        } else if (strokeMode) {
            onStroke(chartPointerFromEvent(event))
        } else if (!pointerState.moved) {
            onTap(chartPointerFromEvent(event))
        }

        pointerStateRef.current = null
        releaseCapture(event)
    }

    function onPointerCancel(event: SvgPointerEvent) {
        activePointersRef.current.delete(event.pointerId)

        if (pinchStateRef.current) {
            finishPinchIfNeeded()
            return
        }

        if (pointerStateRef.current?.pointerId === event.pointerId) {
            pointerStateRef.current = null
        }
    }

    return {
        svgRef,
        viewBox,
        isZoomed,
        zoomFromCenter,
        resetViewBox,
        pointerHandlers: {
            onPointerDown,
            onPointerMove,
            onPointerUp,
            onPointerCancel,
        },
    }
}
