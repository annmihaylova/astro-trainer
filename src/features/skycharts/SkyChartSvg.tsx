import {
    useEffect,
    useId,
    useMemo,
    useRef,
    useState,
} from 'react'
import type {
    PointerEvent as ReactPointerEvent,
} from 'react'
import type {
    ProjectedConstellationHighlight,
} from './constellationBoundaries'
import type {
    ProjectedStar,
    SkyChartLine,
} from './types'


const VIEWPORT_SIZE = 1000
const CHART_CENTER = VIEWPORT_SIZE / 2
const CHART_RADIUS = 472
const MIN_VIEWBOX_SIZE = 125
const CLICK_MOVEMENT_LIMIT_PX = 6
const TOUCH_TAP_MOVEMENT_LIMIT_PX = 10
const TOUCH_HIT_RADIUS_MULTIPLIER = 2
const STAR_HIT_RADIUS_PX = 10
const LINE_HIT_RADIUS_PX = 12
const MARKER_HIT_RADIUS_PX = 22
const PREFERRED_STAR_HIT_RADIUS_MULTIPLIER = 1.65
const REFERENCE_COLOR = '#148a52'


export type SkyChartMarkerShape = (
    | 'cross'
    | 'triangle'
    | 'dot'
    | 'ring'
)

export type SkyChartMarkerStatus = (
    | 'correct'
    | 'partial'
    | 'incorrect'
)

export type SkyChartMarkerLabelPlacement = (
    | 'default'
    | 'inward'
)


export type SkyChartMarker = {
    id: string
    x: number
    y: number
    label?: string
    secondaryLabel?: string
    shape: SkyChartMarkerShape
    active?: boolean
    status?: SkyChartMarkerStatus
    labelPlacement?: SkyChartMarkerLabelPlacement

    // Эталонный ответ после проверки.
    reference?: boolean

    // Реальный радиус зоны, внутри которой ответ засчитывается.
    // Для звёзд отсутствует, потому что там выбирается конкретная
    // каталожная звезда, а не произвольная координата.
    toleranceRadius?: number
}


export type SkyChartSvgProps = {
    stars: readonly ProjectedStar[]
    selectableStars: readonly ProjectedStar[]
    lines: readonly SkyChartLine[]
    linesActive?: boolean
    selectedStarId: string | null
    onStarSelect: (star: ProjectedStar) => void
    starSelectionEnabled?: boolean
    preferredStarIds?: ReadonlySet<string>
    pointSelectionEnabled?: boolean
    onChartPointSelect?: (
        point: {
            x: number
            y: number
        },
    ) => void
    markers?: readonly SkyChartMarker[]
    eraseMode?: boolean
    markerEraseEnabled?: boolean
    onMarkerErase?: (
        marker: SkyChartMarker,
    ) => void
    onLineErase?: (
        line: SkyChartLine,
    ) => void
    correctLineIds?: ReadonlySet<string>
    extraLineIds?: ReadonlySet<string>
    missingLines?: readonly SkyChartLine[]
    constellationHighlights?: readonly ProjectedConstellationHighlight[]
}


type ViewBox = {
    x: number
    y: number
    width: number
    height: number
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


type Point = {
    x: number
    y: number
}


type PinchState = {
    startDistance: number
    startViewBox: ViewBox

    // Точка карты под серединой между пальцами в начале щипка.
    // Она остаётся под пальцами, пока они двигаются.
    anchor: Point
}


function pointerHitScale(
    event: ReactPointerEvent<SVGSVGElement>,
) {
    return event.pointerType === 'touch'
        ? TOUCH_HIT_RADIUS_MULTIPLIER
        : 1
}


function tapMovementLimit(
    event: ReactPointerEvent<SVGSVGElement>,
) {
    return event.pointerType === 'touch'
        ? TOUCH_TAP_MOVEMENT_LIMIT_PX
        : CLICK_MOVEMENT_LIMIT_PX
}


function sameViewBox(
    first: ViewBox,
    second: ViewBox,
) {
    const epsilon = 1e-6

    return (
        Math.abs(first.x - second.x) < epsilon
        && Math.abs(first.y - second.y) < epsilon
        && Math.abs(first.width - second.width) < epsilon
        && Math.abs(first.height - second.height) < epsilon
    )
}


const INITIAL_VIEWBOX: ViewBox = {
    x: 0,
    y: 0,
    width: VIEWPORT_SIZE,
    height: VIEWPORT_SIZE,
}


function clamp(
    value: number,
    minimum: number,
    maximum: number,
) {
    return Math.min(
        maximum,
        Math.max(minimum, value),
    )
}


function clampViewBox(
    viewBox: ViewBox,
): ViewBox {
    const width = clamp(
        viewBox.width,
        MIN_VIEWBOX_SIZE,
        VIEWPORT_SIZE,
    )
    const height = width

    return {
        x: clamp(
            viewBox.x,
            0,
            VIEWPORT_SIZE - width,
        ),
        y: clamp(
            viewBox.y,
            0,
            VIEWPORT_SIZE - height,
        ),
        width,
        height,
    }
}


function calculateZoomedViewBox(
    currentViewBox: ViewBox,
    targetX: number,
    targetY: number,
    scaleFactor: number,
) {
    const nextWidth = clamp(
        currentViewBox.width * scaleFactor,
        MIN_VIEWBOX_SIZE,
        VIEWPORT_SIZE,
    )
    const relativeX = (
        targetX - currentViewBox.x
    ) / currentViewBox.width
    const relativeY = (
        targetY - currentViewBox.y
    ) / currentViewBox.height

    return clampViewBox({
        x: (
            targetX
            - relativeX * nextWidth
        ),
        y: (
            targetY
            - relativeY * nextWidth
        ),
        width: nextWidth,
        height: nextWidth,
    })
}


function clientPointToChartPoint(
    clientX: number,
    clientY: number,
    bounds: DOMRect,
    viewBox: ViewBox,
) {
    return {
        x: (
            viewBox.x
            + (
                clientX - bounds.left
            )
            / bounds.width
            * viewBox.width
        ),
        y: (
            viewBox.y
            + (
                clientY - bounds.top
            )
            / bounds.height
            * viewBox.height
        ),
    }
}


function isInsideChart(point: Point) {
    return Math.hypot(
        point.x - CHART_CENTER,
        point.y - CHART_CENTER,
    ) <= CHART_RADIUS + 1e-6
}


function distanceSquared(
    first: Point,
    second: Point,
) {
    return (
        (first.x - second.x) ** 2
        + (first.y - second.y) ** 2
    )
}


function distanceToSegmentSquared(
    point: Point,
    segmentStart: Point,
    segmentEnd: Point,
) {
    const deltaX = (
        segmentEnd.x - segmentStart.x
    )
    const deltaY = (
        segmentEnd.y - segmentStart.y
    )
    const segmentLengthSquared = (
        deltaX ** 2 + deltaY ** 2
    )

    if (segmentLengthSquared <= 1e-12) {
        return distanceSquared(
            point,
            segmentStart,
        )
    }

    const projection = clamp(
        (
            (
                point.x
                - segmentStart.x
            ) * deltaX
            + (
                point.y
                - segmentStart.y
            ) * deltaY
        ) / segmentLengthSquared,
        0,
        1,
    )

    return distanceSquared(
        point,
        {
            x: (
                segmentStart.x
                + projection * deltaX
            ),
            y: (
                segmentStart.y
                + projection * deltaY
            ),
        },
    )
}


function SkyChartSvg({
    stars,
    selectableStars,
    lines,
    linesActive = true,
    selectedStarId,
    onStarSelect,
    starSelectionEnabled = true,
    preferredStarIds,
    pointSelectionEnabled = false,
    onChartPointSelect,
    markers = [],
    eraseMode = false,
    markerEraseEnabled = false,
    onMarkerErase,
    onLineErase,
    correctLineIds,
    extraLineIds,
    missingLines = [],
    constellationHighlights = [],
}: SkyChartSvgProps) {
    const svgRef = useRef<
        SVGSVGElement | null
    >(null)
    const pointerStateRef = useRef<
        PointerState | null
    >(null)
    const activePointersRef = useRef<
        Map<number, Point>
    >(new Map())
    const pinchStateRef = useRef<
        PinchState | null
    >(null)
    const viewBoxRef = useRef<ViewBox>(
        INITIAL_VIEWBOX,
    )
    const [
        viewBox,
        setViewBox,
    ] = useState<ViewBox>(
        INITIAL_VIEWBOX,
    )

    const clipPathId = (
        `sky-chart-${useId().replaceAll(':', '')}`
    )
    const isZoomed = (
        viewBox.width < VIEWPORT_SIZE
    )

    const starsById = useMemo(
        () => new Map(
            stars.map((star) => [
                star.id,
                star,
            ]),
        ),
        [stars],
    )

    const selectedStar = selectedStarId
        ? (
            starsById.get(
                selectedStarId,
            ) ?? null
        )
        : null


    function applyViewBox(
        nextViewBox: ViewBox,
    ) {
        const clampedViewBox = (
            clampViewBox(nextViewBox)
        )

        viewBoxRef.current = (
            clampedViewBox
        )
        setViewBox(clampedViewBox)
    }


    function resetViewBox() {
        viewBoxRef.current = INITIAL_VIEWBOX
        setViewBox(INITIAL_VIEWBOX)
    }


    function zoomAroundPoint(
        targetX: number,
        targetY: number,
        scaleFactor: number,
    ) {
        applyViewBox(
            calculateZoomedViewBox(
                viewBoxRef.current,
                targetX,
                targetY,
                scaleFactor,
            ),
        )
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
        const handleWheel = (
            event: WheelEvent,
        ) => {
            const bounds = (
                svgElement.getBoundingClientRect()
            )
            const currentViewBox = (
                viewBoxRef.current
            )
            const pointer = (
                clientPointToChartPoint(
                    event.clientX,
                    event.clientY,
                    bounds,
                    currentViewBox,
                )
            )
            const scaleFactor = (
                event.deltaY < 0
                    ? 0.82
                    : 1.22
            )
            const nextViewBox = (
                calculateZoomedViewBox(
                    currentViewBox,
                    pointer.x,
                    pointer.y,
                    scaleFactor,
                )
            )

            if (
                sameViewBox(
                    nextViewBox,
                    currentViewBox,
                )
            ) {
                return
            }

            event.preventDefault()
            viewBoxRef.current = nextViewBox
            setViewBox(nextViewBox)
        }

        svgElement.addEventListener(
            'wheel',
            handleWheel,
            { passive: false },
        )

        return () => {
            svgElement.removeEventListener(
                'wheel',
                handleWheel,
            )
        }
    }, [])


    function chartPointFromEvent(
        event: ReactPointerEvent<
            SVGSVGElement
        >,
    ) {
        const bounds = (
            event.currentTarget
                .getBoundingClientRect()
        )

        return clientPointToChartPoint(
            event.clientX,
            event.clientY,
            bounds,
            viewBoxRef.current,
        )
    }


    function selectNearestStar(
        event: ReactPointerEvent<
            SVGSVGElement
        >,
    ) {
        const bounds = (
            event.currentTarget
                .getBoundingClientRect()
        )
        const currentViewBox = (
            viewBoxRef.current
        )
        const pointer = (
            clientPointToChartPoint(
                event.clientX,
                event.clientY,
                bounds,
                currentViewBox,
            )
        )
        const hitRadius = (
            STAR_HIT_RADIUS_PX
            * pointerHitScale(event)
            * currentViewBox.width
            / bounds.width
        )

        let nearestPreferredStar: (
            ProjectedStar | null
        ) = null
        let nearestPreferredDistanceSquared = (
            Number.POSITIVE_INFINITY
        )
        let nearestStar: (
            ProjectedStar | null
        ) = null
        let nearestDistanceSquared = (
            Number.POSITIVE_INFINITY
        )

        for (const star of selectableStars) {
            const distanceToStarSquared = (
                distanceSquared(
                    pointer,
                    star,
                )
            )
            const preferred = (
                preferredStarIds?.has(
                    star.id,
                ) ?? false
            )
            const allowedDistance = Math.max(
                preferred
                    ? (
                        hitRadius
                        * PREFERRED_STAR_HIT_RADIUS_MULTIPLIER
                    )
                    : hitRadius,
                (
                    star.radius
                    + hitRadius * 0.35
                ),
            )

            if (
                distanceToStarSquared
                > allowedDistance ** 2
            ) {
                continue
            }

            if (
                preferred
                && (
                    distanceToStarSquared
                    < nearestPreferredDistanceSquared
                )
            ) {
                nearestPreferredStar = star
                nearestPreferredDistanceSquared = (
                    distanceToStarSquared
                )
            }

            if (
                distanceToStarSquared
                < nearestDistanceSquared
            ) {
                nearestStar = star
                nearestDistanceSquared = (
                    distanceToStarSquared
                )
            }
        }

        const selected = (
            nearestPreferredStar
            ?? nearestStar
        )

        if (selected) {
            onStarSelect(selected)
        }
    }


    function selectChartPoint(
        event: ReactPointerEvent<
            SVGSVGElement
        >,
    ) {
        if (!onChartPointSelect) {
            return
        }

        const point = (
            chartPointFromEvent(event)
        )

        if (isInsideChart(point)) {
            onChartPointSelect(point)
        }
    }


    function eraseNearestLine(
        event: ReactPointerEvent<
            SVGSVGElement
        >,
    ) {
        if (
            !onLineErase
            || lines.length === 0
        ) {
            return
        }

        const bounds = (
            event.currentTarget
                .getBoundingClientRect()
        )
        const currentViewBox = (
            viewBoxRef.current
        )
        const pointer = (
            clientPointToChartPoint(
                event.clientX,
                event.clientY,
                bounds,
                currentViewBox,
            )
        )
        const hitRadius = (
            LINE_HIT_RADIUS_PX
            * pointerHitScale(event)
            * currentViewBox.width
            / bounds.width
        )

        let nearestLine: (
            SkyChartLine | null
        ) = null
        let nearestDistanceSquared = (
            Number.POSITIVE_INFINITY
        )

        for (const line of lines) {
            const startStar = starsById.get(
                line.startStarId,
            )
            const endStar = starsById.get(
                line.endStarId,
            )

            if (!startStar || !endStar) {
                continue
            }

            const distanceToLineSquared = (
                distanceToSegmentSquared(
                    pointer,
                    startStar,
                    endStar,
                )
            )

            if (
                distanceToLineSquared
                <= hitRadius ** 2
                && (
                    distanceToLineSquared
                    < nearestDistanceSquared
                )
            ) {
                nearestLine = line
                nearestDistanceSquared = (
                    distanceToLineSquared
                )
            }
        }

        if (nearestLine) {
            onLineErase(nearestLine)
        }
    }


    function eraseNearestMarker(
        event: ReactPointerEvent<
            SVGSVGElement
        >,
    ) {
        if (
            !onMarkerErase
            || markers.length === 0
        ) {
            return
        }

        const bounds = (
            event.currentTarget
                .getBoundingClientRect()
        )
        const currentViewBox = (
            viewBoxRef.current
        )
        const pointer = (
            clientPointToChartPoint(
                event.clientX,
                event.clientY,
                bounds,
                currentViewBox,
            )
        )
        const hitRadius = (
            MARKER_HIT_RADIUS_PX
            * pointerHitScale(event)
            * currentViewBox.width
            / bounds.width
        )

        let nearestMarker: (
            SkyChartMarker | null
        ) = null
        let nearestDistanceSquared = (
            Number.POSITIVE_INFINITY
        )

        for (const marker of markers) {
            if (
                marker.active === false
                || marker.reference
            ) {
                continue
            }

            const markerDistanceSquared = (
                distanceSquared(
                    pointer,
                    marker,
                )
            )

            if (
                markerDistanceSquared
                <= hitRadius ** 2
                && (
                    markerDistanceSquared
                    < nearestDistanceSquared
                )
            ) {
                nearestMarker = marker
                nearestDistanceSquared = (
                    markerDistanceSquared
                )
            }
        }

        if (nearestMarker) {
            onMarkerErase(nearestMarker)
        }
    }


    function releaseCapture(
        event: ReactPointerEvent<
            SVGSVGElement
        >,
    ) {
        if (
            event.currentTarget
                .hasPointerCapture(
                    event.pointerId,
                )
        ) {
            event.currentTarget
                .releasePointerCapture(
                    event.pointerId,
                )
        }
    }


    function firstTwoPointers() {
        const pointers = [
            ...activePointersRef.current
                .values(),
        ]

        return pointers.length >= 2
            ? [
                pointers[0],
                pointers[1],
            ] as const
            : null
    }


    function startPinch(
        svgElement: SVGSVGElement,
    ) {
        const pointers = firstTwoPointers()

        if (!pointers) {
            return
        }

        const [first, second] = pointers
        const bounds = (
            svgElement.getBoundingClientRect()
        )

        pinchStateRef.current = {
            startDistance: Math.max(
                Math.hypot(
                    first.x - second.x,
                    first.y - second.y,
                ),
                1,
            ),
            startViewBox: (
                viewBoxRef.current
            ),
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


    function updatePinch(
        svgElement: SVGSVGElement,
        pinchState: PinchState,
    ) {
        const pointers = firstTwoPointers()

        if (!pointers) {
            return
        }

        const [first, second] = pointers
        const bounds = (
            svgElement.getBoundingClientRect()
        )
        const distance = Math.max(
            Math.hypot(
                first.x - second.x,
                first.y - second.y,
            ),
            1,
        )
        const nextWidth = clamp(
            (
                pinchState.startViewBox.width
                * pinchState.startDistance
                / distance
            ),
            MIN_VIEWBOX_SIZE,
            VIEWPORT_SIZE,
        )
        const midpointX = (
            (first.x + second.x) / 2
        )
        const midpointY = (
            (first.y + second.y) / 2
        )

        applyViewBox({
            x: (
                pinchState.anchor.x
                - (
                    midpointX - bounds.left
                )
                / bounds.width
                * nextWidth
            ),
            y: (
                pinchState.anchor.y
                - (
                    midpointY - bounds.top
                )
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
        const remaining = [
            ...activePointersRef.current
                .entries(),
        ][0]

        pointerStateRef.current = remaining
            ? {
                pointerId: remaining[0],
                startClientX: remaining[1].x,
                startClientY: remaining[1].y,
                startViewBox: (
                    viewBoxRef.current
                ),
                moved: true,
                afterPinch: true,
            }
            : null
    }


    function handlePointerDown(
        event: ReactPointerEvent<
            SVGSVGElement
        >,
    ) {
        if (
            event.pointerType === 'mouse'
            && event.button !== 0
        ) {
            return
        }

        const activePointers = (
            activePointersRef.current
        )

        // Первый палец (или мышь) начинает новый жест:
        // забываем указатели, чьё отпускание могли пропустить.
        if (event.isPrimary) {
            activePointers.clear()
            pinchStateRef.current = null
        }

        activePointers.set(
            event.pointerId,
            {
                x: event.clientX,
                y: event.clientY,
            },
        )

        if (
            event.pointerType === 'touch'
            && activePointers.size >= 2
        ) {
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
            startViewBox: (
                viewBoxRef.current
            ),
            moved: false,
            afterPinch: false,
        }

        if (
            eraseMode
            && markerEraseEnabled
        ) {
            eraseNearestMarker(event)
            event.currentTarget
                .setPointerCapture(
                    event.pointerId,
                )
            return
        }

        if (isZoomed) {
            event.currentTarget
                .setPointerCapture(
                    event.pointerId,
                )
        }
    }


    function handlePointerMove(
        event: ReactPointerEvent<
            SVGSVGElement
        >,
    ) {
        const activePointers = (
            activePointersRef.current
        )

        if (
            activePointers.has(
                event.pointerId,
            )
        ) {
            activePointers.set(
                event.pointerId,
                {
                    x: event.clientX,
                    y: event.clientY,
                },
            )
        }

        const pinchState = (
            pinchStateRef.current
        )

        if (pinchState) {
            updatePinch(
                event.currentTarget,
                pinchState,
            )
            return
        }

        const pointerState = (
            pointerStateRef.current
        )

        if (
            !pointerState
            || (
                pointerState.pointerId
                !== event.pointerId
            )
        ) {
            return
        }

        const clientDeltaX = (
            event.clientX
            - pointerState.startClientX
        )
        const clientDeltaY = (
            event.clientY
            - pointerState.startClientY
        )

        if (
            Math.hypot(
                clientDeltaX,
                clientDeltaY,
            ) > tapMovementLimit(event)
        ) {
            pointerState.moved = true
        }

        if (
            eraseMode
            && markerEraseEnabled
            && !pointerState.afterPinch
        ) {
            eraseNearestMarker(event)
            return
        }

        if (
            !pointerState.moved
            || !isZoomed
        ) {
            return
        }

        const bounds = (
            event.currentTarget
                .getBoundingClientRect()
        )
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
            x: (
                pointerState.startViewBox.x
                - deltaX
            ),
            y: (
                pointerState.startViewBox.y
                - deltaY
            ),
        })
    }


    function handlePointerUp(
        event: ReactPointerEvent<
            SVGSVGElement
        >,
    ) {
        activePointersRef.current.delete(
            event.pointerId,
        )

        if (pinchStateRef.current) {
            finishPinchIfNeeded()
            releaseCapture(event)
            return
        }

        const pointerState = (
            pointerStateRef.current
        )

        if (
            !pointerState
            || (
                pointerState.pointerId
                !== event.pointerId
            )
        ) {
            releaseCapture(event)
            return
        }

        if (pointerState.afterPinch) {
            // Только перемещение карты, без действий.
        } else if (
            eraseMode
            && markerEraseEnabled
        ) {
            eraseNearestMarker(event)
        } else if (!pointerState.moved) {
            if (eraseMode) {
                eraseNearestLine(event)
            } else if (
                pointSelectionEnabled
            ) {
                selectChartPoint(event)
            } else if (
                starSelectionEnabled
            ) {
                selectNearestStar(event)
            }
        }

        pointerStateRef.current = null
        releaseCapture(event)
    }


    function handlePointerCancel(
        event: ReactPointerEvent<
            SVGSVGElement
        >,
    ) {
        activePointersRef.current.delete(
            event.pointerId,
        )

        if (pinchStateRef.current) {
            finishPinchIfNeeded()
            return
        }

        if (
            pointerStateRef.current
                ?.pointerId
            === event.pointerId
        ) {
            pointerStateRef.current = null
        }
    }


    function markerLabelPosition(
        marker: SkyChartMarker,
    ) {
        if (
            marker.labelPlacement
            !== 'inward'
        ) {
            return {
                x: 13,
                y: -11,
                textAnchor: (
                    'start' as const
                ),
            }
        }

        const deltaX = (
            CHART_CENTER - marker.x
        )
        const deltaY = (
            CHART_CENTER - marker.y
        )
        const length = (
            Math.hypot(
                deltaX,
                deltaY,
            ) || 1
        )
        const unitX = deltaX / length
        const unitY = deltaY / length
        const distance = 20

        return {
            x: unitX * distance,
            y: unitY * distance,
            textAnchor: (
                Math.abs(unitX) < 0.25
                    ? 'middle'
                    : unitX > 0
                        ? 'start'
                        : 'end'
            ) as (
                | 'start'
                | 'middle'
                | 'end'
            ),
        }
    }


    function markerStatusColor(
        marker: SkyChartMarker,
    ) {
        if (marker.reference) {
            return REFERENCE_COLOR
        }

        if (
            marker.status === 'correct'
        ) {
            return '#1f9d55'
        }

        if (
            marker.status === 'partial'
        ) {
            return '#d38b22'
        }

        if (
            marker.status === 'incorrect'
        ) {
            return '#d94d4d'
        }

        return '#111111'
    }


    function zoomFromCenter(
        scaleFactor: number,
    ) {
        const currentViewBox = (
            viewBoxRef.current
        )

        zoomAroundPoint(
            (
                currentViewBox.x
                + currentViewBox.width / 2
            ),
            (
                currentViewBox.y
                + currentViewBox.height / 2
            ),
            scaleFactor,
        )
    }


    return (
        <div className="sky-chart-viewer">
            <div className="sky-chart-zoom-controls">
                <button
                    type="button"
                    aria-label="Приблизить карту"
                    onClick={() => (
                        zoomFromCenter(0.75)
                    )}
                >
                    +
                </button>

                <button
                    type="button"
                    aria-label="Отдалить карту"
                    onClick={() => (
                        zoomFromCenter(1.34)
                    )}
                >
                    −
                </button>

                <button
                    type="button"
                    aria-label="Вернуть исходный масштаб"
                    onClick={resetViewBox}
                    disabled={!isZoomed}
                >
                    1:1
                </button>
            </div>

            <svg
                ref={svgRef}
                className={[
                    'sky-chart-svg',
                    isZoomed
                        ? 'sky-chart-svg--zoomed'
                        : '',
                    eraseMode
                        ? 'sky-chart-svg--erase-mode'
                        : '',
                    pointSelectionEnabled
                        ? 'sky-chart-svg--point-selection'
                        : '',
                ].filter(Boolean).join(' ')}
                viewBox={[
                    viewBox.x,
                    viewBox.y,
                    viewBox.width,
                    viewBox.height,
                ].join(' ')}
                role="img"
                aria-label="Интерактивная звёздная карта"
                style={
                    eraseMode
                        ? {
                            touchAction: 'none',
                        }
                        : undefined
                }
                onPointerDown={
                    handlePointerDown
                }
                onPointerMove={
                    handlePointerMove
                }
                onPointerUp={
                    handlePointerUp
                }
                onPointerCancel={
                    handlePointerCancel
                }
            >
                <defs>
                    <clipPath id={clipPathId}>
                        <circle
                            cx="500"
                            cy="500"
                            r="472"
                        />
                    </clipPath>
                </defs>

                <rect
                    x="0"
                    y="0"
                    width="1000"
                    height="1000"
                    fill="#ffffff"
                />

                <g
                    clipPath={
                        `url(#${clipPathId})`
                    }
                >
                    <circle
                        cx="500"
                        cy="500"
                        r="472"
                        fill="#ffffff"
                    />

                    {constellationHighlights
                        .flatMap((highlight) => {
                            const className = [
                                'sky-chart-constellation-highlight',
                                (
                                    highlight.status
                                    === 'correct'
                                )
                                    ? 'sky-chart-constellation-highlight--correct'
                                    : 'sky-chart-constellation-highlight--incorrect',
                            ].join(' ')

                            return highlight.paths.map(
                                (
                                    path,
                                    pathIndex,
                                ) => (
                                    <path
                                        key={
                                            `highlight-${highlight.id}-${pathIndex}`
                                        }
                                        d={path}
                                        className={
                                            className
                                        }
                                        fillRule="evenodd"
                                        clipRule="evenodd"
                                        vectorEffect="non-scaling-stroke"
                                    />
                                ),
                            )
                        })}

                    {missingLines.map((line) => {
                        const startStar = (
                            starsById.get(
                                line.startStarId,
                            )
                        )
                        const endStar = (
                            starsById.get(
                                line.endStarId,
                            )
                        )

                        if (
                            !startStar
                            || !endStar
                        ) {
                            return null
                        }

                        return (
                            <line
                                key={
                                    `missing-${line.id}`
                                }
                                x1={startStar.x}
                                y1={startStar.y}
                                x2={endStar.x}
                                y2={endStar.y}
                                className={
                                    'sky-chart-constellation-line '
                                    + 'sky-chart-constellation-line--missing'
                                }
                                vectorEffect="non-scaling-stroke"
                            />
                        )
                    })}

                    {lines.map((line) => {
                        const startStar = (
                            starsById.get(
                                line.startStarId,
                            )
                        )
                        const endStar = (
                            starsById.get(
                                line.endStarId,
                            )
                        )

                        if (
                            !startStar
                            || !endStar
                        ) {
                            return null
                        }

                        const lineClassName = [
                            'sky-chart-constellation-line',
                            !linesActive
                                ? 'sky-chart-constellation-line--inactive'
                                : '',
                            correctLineIds?.has(
                                line.id,
                            )
                                ? 'sky-chart-constellation-line--correct'
                                : '',
                            extraLineIds?.has(
                                line.id,
                            )
                                ? 'sky-chart-constellation-line--extra'
                                : '',
                        ].filter(Boolean).join(' ')

                        return (
                            <line
                                key={line.id}
                                x1={startStar.x}
                                y1={startStar.y}
                                x2={endStar.x}
                                y2={endStar.y}
                                className={
                                    lineClassName
                                }
                                vectorEffect="non-scaling-stroke"
                            />
                        )
                    })}

                    {stars.map((star) => (
                        <circle
                            key={star.id}
                            cx={star.x}
                            cy={star.y}
                            r={star.radius}
                            fill="#000000"
                        />
                    ))}

                    {selectedStar && (
                        <circle
                            cx={selectedStar.x}
                            cy={selectedStar.y}
                            r={Math.max(
                                selectedStar.radius + 7,
                                10,
                            )}
                            className="sky-chart-selected-star"
                            vectorEffect="non-scaling-stroke"
                        />
                    )}

                    {markers.map((marker) => {
                        const labelPosition = (
                            markerLabelPosition(
                                marker,
                            )
                        )
                        const statusColor = (
                            markerStatusColor(
                                marker,
                            )
                        )
                        const shapeStyle = {
                            stroke: statusColor,
                        }
                        const labelStyle = {
                            fill: statusColor,
                        }

                        return (
                            <g
                                key={marker.id}
                                className={[
                                    'sky-chart-answer-marker',
                                    (
                                        marker.active
                                        === false
                                    )
                                        ? 'sky-chart-answer-marker--inactive'
                                        : '',
                                ].filter(Boolean).join(' ')}
                                transform={
                                    `translate(${marker.x} ${marker.y})`
                                }
                            >
                                {marker.shape === 'cross' && (
                                    <>
                                        <line
                                            x1="-8"
                                            y1="-8"
                                            x2="8"
                                            y2="8"
                                            style={
                                                shapeStyle
                                            }
                                            vectorEffect="non-scaling-stroke"
                                        />
                                        <line
                                            x1="-8"
                                            y1="8"
                                            x2="8"
                                            y2="-8"
                                            style={
                                                shapeStyle
                                            }
                                            vectorEffect="non-scaling-stroke"
                                        />
                                    </>
                                )}

                                {marker.shape === 'triangle' && (
                                    <path
                                        d="M 0 -10 L 9 7 L -9 7 Z"
                                        style={
                                            shapeStyle
                                        }
                                        vectorEffect="non-scaling-stroke"
                                    />
                                )}

                                {marker.shape === 'dot' && (
                                    <circle
                                        r="5"
                                        style={
                                            shapeStyle
                                        }
                                        vectorEffect="non-scaling-stroke"
                                    />
                                )}

                                {marker.shape === 'ring' && (
                                    <circle
                                        r="12"
                                        fill="none"
                                        stroke={
                                            statusColor
                                        }
                                        strokeWidth="2.3"
                                        vectorEffect="non-scaling-stroke"
                                    />
                                )}

                                {marker.label && (
                                    <text
                                        x={
                                            labelPosition.x
                                        }
                                        y={
                                            labelPosition.y
                                        }
                                        textAnchor={
                                            labelPosition
                                                .textAnchor
                                        }
                                        dominantBaseline={
                                            (
                                                marker.labelPlacement
                                                === 'inward'
                                            )
                                                ? 'middle'
                                                : undefined
                                        }
                                        style={
                                            labelStyle
                                        }
                                        className="sky-chart-answer-marker-label"
                                    >
                                        {marker.label}
                                    </text>
                                )}

                                {marker.secondaryLabel && (
                                    <text
                                        x="13"
                                        y="9"
                                        style={
                                            labelStyle
                                        }
                                        className="sky-chart-answer-marker-secondary-label"
                                    >
                                        {
                                            marker
                                                .secondaryLabel
                                        }
                                    </text>
                                )}
                            </g>
                        )
                    })}
                </g>

                {/* Круг допуска рисуется ВНЕ clipPath, чтобы возле
                    границы было видно всю область засчитывания. */}
                {markers
                    .filter(
                        (marker) => (
                            marker.reference
                            && (
                                marker.toleranceRadius
                                !== undefined
                            )
                        ),
                    )
                    .map((marker) => (
                        <circle
                            key={
                                `tolerance-${marker.id}`
                            }
                            cx={marker.x}
                            cy={marker.y}
                            r={
                                marker.toleranceRadius
                            }
                            fill="none"
                            stroke={
                                REFERENCE_COLOR
                            }
                            strokeWidth="1.5"
                            strokeDasharray="7 6"
                            opacity={
                                marker.active === false
                                    ? 0.25
                                    : 0.9
                            }
                            pointerEvents="none"
                            vectorEffect="non-scaling-stroke"
                        />
                    ))}

                <circle
                    cx="500"
                    cy="500"
                    r="472"
                    fill="none"
                    stroke="#111111"
                    strokeWidth="2.2"
                    vectorEffect="non-scaling-stroke"
                />
            </svg>
        </div>
    )
}


export default SkyChartSvg
