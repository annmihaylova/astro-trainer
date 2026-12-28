import {
    useId,
    useImperativeHandle,
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
} from 'react'
import type {
    MouseEvent as ReactMouseEvent,
    PointerEvent as ReactPointerEvent,
    ReactNode,
    Ref,
} from 'react'
import { Maximize, Minus, Plus } from 'lucide-react'
import { defineText, useText } from '../../i18n/text'
import { drawChartSky } from '../skymap/chartSky'
import type { ChartSky } from '../skymap/chartSky'
import {
    findNearestErasableMarker,
    findNearestLine,
    findNearestStar,
} from './chartHitTesting'
import type {
    SkyChartHandle,
    SkyChartMarker,
    SkyChartPlace,
    SkyChartPlacing,
    SkyChartSnap,
} from './chartTypes'
import {
    CHART_CENTER,
    CHART_RADIUS,
    clientPointToChartPoint,
    isInsideChart,
} from './chartViewport'
import { findHighlightAt } from './constellationBoundaries'
import type {
    ProjectedConstellationHighlight,
} from './constellationBoundaries'
import {
    ConstellationHighlightLayer,
    DrawnLineLayer,
    MarkerGlyph,
    MarkerLayer,
    MissingLineLayer,
    StarLayer,
    ToleranceLayer,
} from './SkyChartLayers'
import type { Point2 } from './math'
import { snapStrokeToStars } from './strokeToStars'
import type { ProjectedStar, SkyChartLine } from './types'
import { useChartViewport } from './useChartViewport'
import type { ChartPointer } from './useChartViewport'

export type {
    SkyChartHandle,
    SkyChartMarker,
    SkyChartMarkerLabelPlacement,
    SkyChartMarkerShape,
    SkyChartMarkerStatus,
    SkyChartPlace,
    SkyChartPlacing,
    SkyChartSnap,
} from './chartTypes'

const text = defineText({
    ru: {
        zoomIn: 'Приблизить карту',
        zoomOut: 'Отдалить карту',
        resetZoom: 'Показать всю карту',
        chart: 'Интерактивная звёздная карта',
    },
    en: {
        zoomIn: 'Zoom in',
        zoomOut: 'Zoom out',
        resetZoom: 'Show the whole chart',
        chart: 'Interactive star chart',
    },
})

const STAR_HIT_RADIUS_PX = 10
const LINE_HIT_RADIUS_PX = 12
const STROKE_CORNER_TOLERANCE_PX = 8
const STROKE_SNAP_RADIUS_PX = 16
const MARKER_HIT_RADIUS_PX = 14
// Отметка идёт чуть выше пальца, чтобы её было видно.
const FINGER_LIFT_PX = 44
// Точка на границе ловится и немного снаружи круга.
const RIM_REACH = 70
const MAX_PIXEL_RATIO = 2

// Пустые значения по умолчанию — константы, чтобы memo-слои
// не перерисовывались из-за нового [] на каждом рендере.
const NO_MARKERS: readonly SkyChartMarker[] = []
const NO_LINES: readonly SkyChartLine[] = []
const NO_HIGHLIGHTS: readonly ProjectedConstellationHighlight[] = []

export type SkyChartSvgProps = {
    ref?: Ref<SkyChartHandle>
    stars: readonly ProjectedStar[]
    selectableStars: readonly ProjectedStar[]
    // Тёмное небо под картой. Без него карта белая, как в печати.
    sky?: ChartSky | null
    lines: readonly SkyChartLine[]
    linesActive?: boolean
    selectedStarId: string | null

    // Рисование линий: нажатия по звёздам и штрихи.
    onStarSelect?: (star: ProjectedStar) => void
    onStarChain?: (starIds: readonly string[]) => void
    // Нажали мимо звёзд.
    onEmptyTap?: () => void
    // Правая кнопка мыши: отменить сегмент, который сейчас ведут.
    // true — было что отменять.
    onSegmentCancel?: () => boolean
    preferredStarIds?: ReadonlySet<string>
    eraseMode?: boolean
    onLineErase?: (line: SkyChartLine) => void

    // Отметки: что поставит нажатие и что можно сделать с готовыми.
    placing?: SkyChartPlacing | null
    snap?: SkyChartSnap
    onPlace?: (place: SkyChartPlace) => void
    onMarkerSelect?: (marker: SkyChartMarker) => void
    onMarkerMove?: (marker: SkyChartMarker, place: SkyChartPlace) => void
    onMarkerRemove?: (marker: SkyChartMarker) => void
    markers?: readonly SkyChartMarker[]

    correctLineIds?: ReadonlySet<string>
    extraLineIds?: ReadonlySet<string>
    missingLines?: readonly SkyChartLine[]
    constellationHighlights?: readonly ProjectedConstellationHighlight[]
    // Правая кнопка или долгое касание на выделенном созвездии.
    // false — с ним сейчас ничего не сделать.
    onConstellationMenu?: (constellationId: string) => boolean
    // инструменты задания, стоят вместе с кнопками масштаба
    tools?: ReactNode
}

function snapToRim(point: Point2): Point2 | null {
    const dx = point.x - CHART_CENTER
    const dy = point.y - CHART_CENTER
    const distance = Math.hypot(dx, dy)

    if (distance < 1 || distance > CHART_RADIUS + RIM_REACH) {
        return null
    }

    return {
        x: CHART_CENTER + dx / distance * CHART_RADIUS,
        y: CHART_CENTER + dy / distance * CHART_RADIUS,
    }
}

function SkyChartSvg({
    ref,
    stars,
    selectableStars,
    sky = null,
    lines,
    linesActive = true,
    selectedStarId,
    onStarSelect,
    onStarChain,
    onEmptyTap,
    onSegmentCancel,
    preferredStarIds,
    eraseMode = false,
    onLineErase,
    placing = null,
    snap = 'free',
    onPlace,
    onMarkerSelect,
    onMarkerMove,
    onMarkerRemove,
    markers = NO_MARKERS,
    correctLineIds,
    extraLineIds,
    missingLines = NO_LINES,
    constellationHighlights = NO_HIGHLIGHTS,
    onConstellationMenu,
    tools,
}: SkyChartSvgProps) {
    const t = useText(text)
    const clipPathId = `sky-chart-${useId().replaceAll(':', '')}`
    const canvasRef = useRef<HTMLCanvasElement | null>(null)
    const drawnRef = useRef<{ sky: ChartSky, key: string } | null>(null)
    const [svgSize, setSvgSize] = useState(0)
    // Небо сверяет место карты после рендера: окно изменилось —
    // нужен новый, даже если сама карта осталась того же размера.
    const [, setAreaSize] = useState('')

    const starsById = useMemo(
        () => new Map(stars.map((star) => [star.id, star])),
        [stars],
    )

    // За облаками и в засветке звезду не нажать: её не видно.
    const reachableStars = useMemo(() => {
        if (!sky) {
            return selectableStars
        }

        const seen = new Set(sky.stars.map(({ id }) => id))

        return selectableStars.filter(({ id }) => seen.has(id))
    }, [selectableStars, sky])

    const drawingEnabled = Boolean(onStarChain)
    const [hover, setHover] = useState<{
        point: Point2
        star: ProjectedStar | null
        place: SkyChartPlace | null
    } | null>(null)
    // Отметка, которую тащат, и место, куда она встанет. Новую
    // ведут пальцем: она идёт над ним и встаёт, когда его отпустят.
    const [moving, setMoving] = useState<{
        marker: SkyChartMarker
        place: SkyChartPlace | null
        isNew: boolean
    } | null>(null)

    const selectedStar = selectedStarId
        ? starsById.get(selectedStarId) ?? null
        : null

    function findPlace(point: Point2, hitRadius: number): SkyChartPlace | null {
        if (snap === 'star') {
            const star = findNearestStar(
                point,
                hitRadius,
                reachableStars,
                undefined,
            )

            return star
                ? { point: { x: star.x, y: star.y }, starId: star.id }
                : null
        }

        const place = snap === 'rim'
            ? snapToRim(point)
            : isInsideChart(point) ? point : null

        return place ? { point: place, starId: null } : null
    }

    function findStarUnder(pointer: ChartPointer) {
        return findNearestStar(
            pointer.point,
            pointer.hitRadius(STAR_HIT_RADIUS_PX),
            reachableStars,
            preferredStarIds,
        )
    }

    function findMarkerUnder(point: Point2, hitRadius: number) {
        return findNearestErasableMarker(point, hitRadius, markers)
    }

    function handleTap(pointer: ChartPointer) {
        if (eraseMode) {
            eraseLineUnder(pointer.point, pointer.hitRadius(LINE_HIT_RADIUS_PX))
        } else if (onStarSelect) {
            const star = findStarUnder(pointer)

            if (star) {
                onStarSelect(star)
            } else {
                onEmptyTap?.()
            }
        } else if (placing) {
            const place = findPlace(
                pointer.point,
                pointer.hitRadius(STAR_HIT_RADIUS_PX),
            )

            if (place) {
                onPlace?.(place)
                // тень следующей отметки не ложится на эту
                setHover(null)
            }
        } else {
            const marker = findMarkerUnder(
                pointer.point,
                pointer.hitRadius(MARKER_HIT_RADIUS_PX),
            )

            if (marker) {
                onMarkerSelect?.(marker)
            }
        }
    }

    function eraseLineUnder(point: Point2, hitRadius: number) {
        const line = onLineErase
            ? findNearestLine(point, hitRadius, lines, starsById)
            : null

        if (line) {
            onLineErase?.(line)
        }

        return line !== null
    }

    function openConstellationMenu(point: Point2) {
        const constellation = onConstellationMenu && isInsideChart(point)
            ? findHighlightAt(constellationHighlights, point)
            : null

        return constellation
            ? onConstellationMenu?.(constellation.id) ?? false
            : false
    }

    // Правая кнопка и долгое касание убирают то, что под ними.
    function removeUnder(
        point: Point2,
        hitRadius: (pixels: number) => number,
    ) {
        const marker = onMarkerRemove
            ? findMarkerUnder(point, hitRadius(MARKER_HIT_RADIUS_PX))
            : null

        if (marker) {
            onMarkerRemove?.(marker)
            return true
        }

        return eraseLineUnder(point, hitRadius(LINE_HIT_RADIUS_PX))
    }

    function handleDraw(path: readonly Point2[], pointer: ChartPointer) {
        const starIds = snapStrokeToStars(
            path,
            STROKE_CORNER_TOLERANCE_PX * pointer.unitsPerPixel,
            pointer.hitRadius(STROKE_SNAP_RADIUS_PX),
            reachableStars,
            preferredStarIds,
        )

        if (starIds.length > 1) {
            onStarChain?.(starIds)
        }
    }

    // Приближенная карта заходит под панель: там отметку не поставить.
    function isChartVisibleAt(clientX: number, clientY: number) {
        return Boolean(areaRef.current?.contains(
            document.elementFromPoint(clientX, clientY),
        ))
    }

    function movedPlace(pointer: ChartPointer) {
        const lift = pointer.isTouch && snap !== 'rim' ? FINGER_LIFT_PX : 0

        return isChartVisibleAt(pointer.clientX, pointer.clientY - lift)
            ? findPlace(
                {
                    x: pointer.point.x,
                    y: pointer.point.y - lift * pointer.unitsPerPixel,
                },
                pointer.hitRadius(STAR_HIT_RADIUS_PX),
            )
            : null
    }

    const {
        areaRef,
        svgRef,
        viewBox,
        drawnPath,
        isZoomed,
        zoomFromCenter,
        resetViewBox,
        cancelDrawing,
        dropGesture,
        pointerHandlers,
    } = useChartViewport({
        onTap: handleTap,
        canDraw: drawingEnabled
            // Пальцем рисуем откуда угодно, а карту двигают двумя:
            // попасть мимо звёзд на телефоне почти невозможно.
            // Мышью мимо звёзд можно взяться за карту.
            ? (pointer) => (
                pointer.isTouch || findStarUnder(pointer) !== null
            )
            : undefined,
        onDraw: handleDraw,
        onGrab: (pointer) => {
            const marker = onMarkerMove
                ? findMarkerUnder(
                    pointer.point,
                    pointer.hitRadius(MARKER_HIT_RADIUS_PX),
                )
                : null

            if (marker) {
                setMoving({ marker, place: null, isNew: false })
                return true
            }

            if (pointer.isTouch && placing) {
                setMoving({
                    marker: { id: 'new', x: 0, y: 0, ...placing },
                    place: null,
                    isNew: true,
                })
                return true
            }

            return false
        },
        onGrabMove: (pointer) => setMoving((current) => (
            current && { ...current, place: movedPlace(pointer) }
        )),
        onGrabEnd: (pointer) => {
            const place = pointer && movedPlace(pointer)

            if (moving && place) {
                if (moving.isNew) {
                    onPlace?.(place)
                } else {
                    onMarkerMove?.(moving.marker, place)
                }
            }

            setMoving(null)
        },
        onHold: (pointer) => {
            const isHandled = removeUnder(pointer.point, pointer.hitRadius)
                || openConstellationMenu(pointer.point)

            if (isHandled) {
                navigator.vibrate?.(12)
            }

            return isHandled
        },
    })

    // Приближенная карта выходит из круга, и инструменты отъезжают
    // к краю экрана. Под мышью они стоят на месте: «+» и «−»
    // нажимают несколько раз подряд.
    const [isOverTools, setIsOverTools] = useState(false)
    const [isAside, setIsAside] = useState(isZoomed)

    if (!isOverTools && isAside !== isZoomed) {
        setIsAside(isZoomed)
    }

    // Отметки одного размера при любом масштабе.
    const unitsPerPixel = viewBox.width / (svgSize || 1000)

    useLayoutEffect(() => {
        const svg = svgRef.current
        const area = areaRef.current

        if (!svg || !area) {
            return
        }

        const measure = () => {
            setSvgSize(svg.getBoundingClientRect().width)
            setAreaSize([
                area.clientWidth,
                area.clientHeight,
                window.devicePixelRatio,
            ].join())
        }

        measure()

        const observer = new ResizeObserver(measure)

        observer.observe(svg)
        observer.observe(area)
        window.addEventListener('resize', measure)

        return () => {
            observer.disconnect()
            window.removeEventListener('resize', measure)
        }
    }, [areaRef, svgRef])

    // Небо перерисовывается, когда сменился вид, масштаб или место
    // карты на экране. Панель сдвигает карту, не меняя её размера,
    // поэтому место сверяем после каждого рендера.
    useLayoutEffect(() => {
        const canvas = canvasRef.current
        const context = canvas?.getContext('2d')
        const area = areaRef.current?.getBoundingClientRect()
        const chart = svgRef.current?.getBoundingClientRect()

        if (!sky || !canvas || !context || !area?.width || !chart?.width) {
            drawnRef.current = null
            return
        }

        const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO)
        const place = {
            x: chart.left - area.left,
            y: chart.top - area.top,
            size: chart.width,
        }
        const key = [
            ratio,
            area.width,
            area.height,
            ...Object.values(place),
            ...Object.values(viewBox),
        ].join()

        if (drawnRef.current?.sky === sky && drawnRef.current.key === key) {
            return
        }

        const width = Math.round(area.width * ratio)
        const height = Math.round(area.height * ratio)

        if (canvas.width !== width || canvas.height !== height) {
            canvas.width = width
            canvas.height = height
        }

        context.setTransform(ratio, 0, 0, ratio, 0, 0)
        drawChartSky(context, sky, area, place, viewBox)
        drawnRef.current = { sky, key }
    })

    function screenToChart(clientX: number, clientY: number) {
        const bounds = svgRef.current?.getBoundingClientRect()

        return bounds
            ? clientPointToChartPoint(clientX, clientY, bounds, viewBox)
            : null
    }

    function placeOnScreen(clientX: number, clientY: number) {
        const point = isChartVisibleAt(clientX, clientY)
            ? screenToChart(clientX, clientY)
            : null

        return point && findPlace(point, 2 * STAR_HIT_RADIUS_PX * unitsPerPixel)
    }

    useImperativeHandle(ref, () => ({
        hoverAt(clientX, clientY) {
            const place = placeOnScreen(clientX, clientY)

            setHover(place ? { point: place.point, star: null, place } : null)

            return place !== null
        },
        placeAt: placeOnScreen,
        clearHover: () => setHover(null),
    }))

    // Мышь над картой: показываем, какая звезда выберется, куда ляжет
    // линия или встанет отметка.
    function handleHover(event: ReactPointerEvent<HTMLElement>) {
        if (
            event.pointerType !== 'mouse'
            || (!drawingEnabled && !placing)
        ) {
            return
        }

        const point = screenToChart(event.clientX, event.clientY)

        if (!point) {
            return
        }

        const hitRadius = STAR_HIT_RADIUS_PX * unitsPerPixel

        setHover({
            point,
            star: drawingEnabled
                ? findNearestStar(
                    point,
                    hitRadius,
                    reachableStars,
                    preferredStarIds,
                )
                : null,
            place: placing ? findPlace(point, hitRadius) : null,
        })
    }

    function handleContextMenu(event: ReactMouseEvent<HTMLElement>) {
        event.preventDefault()

        // Долгое нажатие пальцем тоже вызывает меню, но им занят onHold.
        const { pointerType } = event.nativeEvent as PointerEvent

        if (pointerType === 'touch' || cancelSegment()) {
            return
        }

        // Перо вызывает меню долгим нажатием, это не касание.
        dropGesture()

        const point = screenToChart(event.clientX, event.clientY)

        if (
            point
            && !removeUnder(point, (pixels) => pixels * unitsPerPixel)
        ) {
            openConstellationMenu(point)
        }
    }

    // Правая кнопка посреди штриха: меню при зажатой левой не приходит.
    function handleMouseDown(event: ReactMouseEvent<HTMLElement>) {
        if (event.button === 2 && drawnPath) {
            cancelSegment()
        }
    }

    function cancelSegment() {
        const wasDrawing = cancelDrawing()

        return Boolean(onSegmentCancel?.()) || wasDrawing
    }

    const activeHover = drawingEnabled && !drawnPath ? hover : null
    const ghostPlace = placing && !moving ? hover?.place : null
    const ghost: SkyChartMarker | null = moving?.place
        ? { ...moving.marker, ...moving.place.point }
        : placing && ghostPlace
            ? { id: 'ghost', ...placing, ...ghostPlace.point }
            : null

    return (
        <>
            <div
                className={[
                    'sky-chart-area',
                    sky ? 'sky-chart-area--dark' : '',
                    isZoomed ? 'sky-chart-area--zoomed' : '',
                    placing ? 'sky-chart-area--placing' : '',
                    moving ? 'sky-chart-area--moving' : '',
                    eraseMode ? 'sky-chart-area--erase' : '',
                ].filter(Boolean).join(' ')}
                ref={areaRef}
                {...pointerHandlers}
                onPointerMove={(event) => {
                    pointerHandlers.onPointerMove(event)
                    handleHover(event)
                }}
                onPointerLeave={() => setHover(null)}
                onContextMenu={handleContextMenu}
                onMouseDown={handleMouseDown}
            >
                {sky ? (
                    <canvas
                        aria-hidden="true"
                        className="sky-chart-canvas"
                        ref={canvasRef}
                    />
                ) : null}

                <svg
                    ref={svgRef}
                    className="sky-chart-svg"
                    viewBox={[
                        viewBox.x,
                        viewBox.y,
                        viewBox.width,
                        viewBox.height,
                    ].join(' ')}
                    role="img"
                    aria-label={t.chart}
                >
                    <defs>
                        <clipPath id={clipPathId}>
                            <circle cx="500" cy="500" r="472" />
                        </clipPath>
                    </defs>

                    <g clipPath={`url(#${clipPathId})`}>
                        {sky ? null : (
                            <circle cx="500" cy="500" r="472" fill="#ffffff" />
                        )}

                        <ConstellationHighlightLayer
                            highlights={constellationHighlights}
                        />
                        <MissingLineLayer
                            lines={missingLines}
                            starsById={starsById}
                        />
                        <DrawnLineLayer
                            lines={lines}
                            starsById={starsById}
                            linesActive={linesActive}
                            correctLineIds={correctLineIds}
                            extraLineIds={extraLineIds}
                        />
                        {drawnPath && (
                            <polyline
                                className="sky-chart-stroke"
                                points={drawnPath
                                    .map(({ x, y }) => `${x},${y}`)
                                    .join(' ')}
                                vectorEffect="non-scaling-stroke"
                            />
                        )}
                        {selectedStar && activeHover && (
                            <line
                                className="sky-chart-stroke sky-chart-stroke--next"
                                x1={selectedStar.x}
                                y1={selectedStar.y}
                                x2={(activeHover.star ?? activeHover.point).x}
                                y2={(activeHover.star ?? activeHover.point).y}
                                vectorEffect="non-scaling-stroke"
                            />
                        )}
                        {sky ? null : <StarLayer stars={stars} />}

                        {activeHover?.star && (
                            <circle
                                cx={activeHover.star.x}
                                cy={activeHover.star.y}
                                r={Math.max(activeHover.star.radius + 6, 9)}
                                className="sky-chart-hovered-star"
                                vectorEffect="non-scaling-stroke"
                            />
                        )}

                        {selectedStar && (
                            <circle
                                cx={selectedStar.x}
                                cy={selectedStar.y}
                                r={Math.max(selectedStar.radius + 7, 10)}
                                className="sky-chart-selected-star"
                                vectorEffect="non-scaling-stroke"
                            />
                        )}
                    </g>

                    <ToleranceLayer markers={markers} />

                    <circle
                        className="sky-chart-rim"
                        cx="500"
                        cy="500"
                        r="472"
                        vectorEffect="non-scaling-stroke"
                    />

                    <MarkerLayer
                        markers={markers}
                        movedMarkerId={moving?.place
                            ? moving.marker.id
                            : undefined}
                        scale={unitsPerPixel}
                    />

                    {ghost ? (
                        <MarkerGlyph
                            className={moving
                                ? ''
                                : 'sky-chart-answer-marker--ghost'}
                            marker={ghost}
                            scale={unitsPerPixel}
                        />
                    ) : null}
                </svg>
            </div>

            <div
                className={isAside
                    ? 'sky-chart-tools sky-chart-tools--aside'
                    : 'sky-chart-tools'}
                onPointerEnter={(event) => {
                    setIsOverTools(event.pointerType === 'mouse')
                }}
                onPointerLeave={() => setIsOverTools(false)}
            >
                {tools}

                <div className="sky-chart-tool-group sky-chart-zoom-tools">
                    <button
                        aria-label={t.zoomIn}
                        className="sky-chart-tool sky-chart-tool--zoom"
                        onClick={() => zoomFromCenter(0.75)}
                        title={t.zoomIn}
                        type="button"
                    >
                        <Plus aria-hidden="true" size={20} />
                    </button>

                    <button
                        aria-label={t.zoomOut}
                        className="sky-chart-tool sky-chart-tool--zoom"
                        disabled={!isZoomed}
                        onClick={() => zoomFromCenter(1.34)}
                        title={t.zoomOut}
                        type="button"
                    >
                        <Minus aria-hidden="true" size={20} />
                    </button>

                    <button
                        aria-label={t.resetZoom}
                        className="sky-chart-tool"
                        disabled={!isZoomed}
                        onClick={resetViewBox}
                        title={t.resetZoom}
                        type="button"
                    >
                        <Maximize aria-hidden="true" size={18} />
                    </button>
                </div>
            </div>
        </>
    )
}

export default SkyChartSvg
