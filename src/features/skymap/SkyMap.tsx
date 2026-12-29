import {
    useEffect,
    useEffectEvent,
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
} from 'react'
import type {
    CSSProperties,
    MouseEvent as ReactMouseEvent,
    PointerEvent as ReactPointerEvent,
    ReactNode,
} from 'react'
import {
    LocateFixed,
    Minus,
    Plus,
    Waypoints,
} from 'lucide-react'

import { defineText, useText } from '../../i18n/text'
import { vectorFromRaDec } from '../skycharts/math'
import type { Point2 } from '../skycharts/math'
import {
    createProjection,
    moveCamera,
    zoomCamera,
} from './camera'
import type { Box, MapSize } from './camera'
import type { ConstellationRegion } from './constellationRegion'
import { drawSky } from './drawSky'
import { getRingBox, placeAnswer } from './placeLabels'
import { loadSkyData } from './skyData'
import type { SkyData } from './skyData'
import { toggleSkyLines, useSkySettings } from './skySettings'
import { useBox } from './useBox'
import type { SkyView } from './useSkyView'
import './SkyMap.css'


const text = defineText({
    ru: {
        lines: 'Линии',
        linesHint: 'Линии созвездий',
        zoomIn: 'Приблизить',
        zoomOut: 'Отдалить',
        reset: 'Вернуться к объекту',
        loading: 'Загрузка…',
    },
    en: {
        lines: 'Lines',
        linesHint: 'Constellation lines',
        zoomIn: 'Zoom in',
        zoomOut: 'Zoom out',
        reset: 'Back to the object',
        loading: 'Loading…',
    },
})


const ZOOM_STEP = 0.7
const DRAG_THRESHOLD_PX = 4
const MAX_PIXEL_RATIO = 2.5


type SkyAnswer = {
    // подпись у самого объекта
    label: ReactNode
    // название созвездия на языке сайта
    constellation: string
    // null — границы не загрузились, название стоит у объекта
    region: ConstellationRegion | null
    // часть карты, где подписи не закрыты кнопками
    open: Box
    // фото поверх карты
    cover: Box | null
}

type SkyMapProps = {
    view: SkyView
    kind: 'star' | 'messier'
    ariaLabel: string
    // до ответа на «где это?»: небо не в фокусе, отметки нет
    isConcealed?: boolean
    // старая картинка, если карта не загрузилась
    fallbackImage: string | null
    // одним пальцем двигается карта; в ответе палец листает карточку
    canPanWithFinger: boolean
    // вид карты ещё считается
    isWaiting?: boolean
    // подписи и созвездие ответа; до ответа их нет
    answer?: SkyAnswer
}


// Если файл не загрузился, следующая карточка пробует ещё раз.
function useSkyData(cardKey: string) {
    const [data, setData] = useState<SkyData | null>(null)
    const [hasFailed, setHasFailed] = useState(false)

    useEffect(() => {
        if (data) {
            return
        }

        let isActive = true

        loadSkyData()
            .then((loaded) => {
                if (isActive) {
                    setHasFailed(false)
                    setData(loaded)
                }
            })
            .catch(() => {
                if (isActive) {
                    setHasFailed(true)
                }
            })

        return () => {
            isActive = false
        }
    }, [cardKey, data])

    return { data, hasFailed }
}


// Прежний рисунок остаётся сверху и растворяется.
function fadeOut(canvas: HTMLCanvasElement) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return
    }

    const copy = document.createElement('canvas')

    copy.width = canvas.width
    copy.height = canvas.height
    copy.getContext('2d')?.drawImage(canvas, 0, 0)
    copy.setAttribute('aria-hidden', 'true')
    copy.style.pointerEvents = 'none'
    canvas.after(copy)
    copy.animate(
        { opacity: [1, 0] },
        { duration: 320, easing: 'ease-out', fill: 'forwards' },
    ).finished.finally(() => copy.remove()).catch(() => {
        // карточку закрыли раньше
    })
}


// Пока места нет, текст остаётся на странице невидимым.
function getPlaceStyle(box: Box | null | undefined): CSSProperties {
    return box
        ? { transform: `translate(${box.left}px, ${box.top}px)` }
        : { opacity: 0 }
}


/*
 * Живая карта неба: фон карточки. Она одна и та же на вопросе
 * и в ответе, поэтому при открытии ответа небо не сдвигается.
 * Вокруг объекта стоит кольцо. Мышь двигает карту, колесо и щипок
 * меняют масштаб.
 */
function SkyMap({
    view,
    kind,
    ariaLabel,
    isConcealed = false,
    fallbackImage,
    canPanWithFinger,
    isWaiting = false,
    answer,
}: SkyMapProps) {
    const t = useText(text)
    const settings = useSkySettings()
    const { look, night, camera, isAnswer } = view
    const { raDeg, decDeg } = view.target
    const linesPlace = isAnswer ? 'answer' : look
    const showLines = settings.lines[linesPlace]
    const { data: loadedData, hasFailed } = useSkyData(view.seed)
    const data = isWaiting ? null : loadedData
    const frameRef = useRef<HTMLDivElement | null>(null)
    const canvasRef = useRef<HTMLCanvasElement | null>(null)
    const pointersRef = useRef(new Map<number, Point2>())
    const drawnRef = useRef({
        look,
        seed: view.seed,
        region: null as ConstellationRegion | null,
        isConcealed,
    })
    const gestureRef = useRef({ hasMoved: false, startX: 0, startY: 0 })
    const [size, setSize] = useState<MapSize | null>(null)
    const [labelRef, labelBox] = useBox<HTMLDivElement>()
    const [nameRef, nameBox] = useBox<HTMLParagraphElement>()
    const region = answer?.region ?? null
    const open = answer?.open
    const cover = answer?.cover ?? null

    const targetPoint = useMemo(() => {
        const point = size && data
            ? createProjection(camera, size)
                .project(vectorFromRaDec(raDeg, decDeg))
            : null

        return point
            && size
            && point.x > 0
            && point.y > 0
            && point.x < size.width
            && point.y < size.height
            ? point
            : null
    }, [camera, data, decDeg, raDeg, size])

    const places = useMemo(() => (
        size && data && open
            ? placeAnswer({
                camera,
                size,
                target: targetPoint,
                region,
                label: labelBox,
                name: nameBox,
                open,
                cover,
            })
            : null
    ), [
        camera,
        cover,
        data,
        labelBox,
        nameBox,
        open,
        region,
        size,
        targetPoint,
    ])

    useLayoutEffect(() => {
        const frame = frameRef.current

        if (!frame) {
            return
        }

        function measure() {
            const { clientWidth, clientHeight } = frame as HTMLDivElement

            setSize((current) => (
                current?.width === clientWidth
                && current.height === clientHeight
                    ? current
                    : { width: clientWidth, height: clientHeight }
            ))
        }

        measure()

        const observer = new ResizeObserver(measure)

        observer.observe(frame)

        return () => observer.disconnect()
        // после неудачной загрузки карта появляется заново
    }, [hasFailed])

    useLayoutEffect(() => {
        const canvas = canvasRef.current
        const context = canvas?.getContext('2d')

        if (!canvas || !context || !data || !size?.width || !size.height) {
            return
        }

        const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO)
        const width = Math.round(size.width * ratio)
        const height = Math.round(size.height * ratio)

        const isResized = canvas.width !== width || canvas.height !== height
        const drawn = drawnRef.current

        // Ответ проступает поверх вопроса, а не вспыхивает.
        if (
            !isResized
            && drawn.seed === view.seed
            && (
                drawn.look !== look
                || (region && !drawn.region && !drawn.isConcealed)
            )
        ) {
            fadeOut(canvas)
        }

        if (isResized) {
            canvas.width = width
            canvas.height = height
        }

        drawnRef.current = { look, seed: view.seed, region, isConcealed }
        context.setTransform(ratio, 0, 0, ratio, 0, 0)
        drawSky(context, data, size, {
            camera,
            target: vectorFromRaDec(raDeg, decDeg),
            look,
            night,
            showLines: showLines && !isConcealed,
            showNames: isAnswer,
            highlight: region && {
                region,
                taken: [
                    places?.label,
                    places?.name,
                    targetPoint && getRingBox(targetPoint),
                ].filter((box) => box !== null && box !== undefined),
            },
        })
    }, [
        camera,
        data,
        decDeg,
        isAnswer,
        isConcealed,
        look,
        night,
        places,
        raDeg,
        region,
        showLines,
        size,
        targetPoint,
        view.seed,
    ])

    const isLabelLeft = Boolean(
        targetPoint
        && places?.label
        && places.label.left + places.label.width < targetPoint.x,
    )

    const onWheel = useEffectEvent((event: WheelEvent) => {
        event.preventDefault()

        if (!size || isConcealed) {
            return
        }

        const bounds = (event.currentTarget as HTMLElement)
            .getBoundingClientRect()
        // Щипок на тачпаде приходит колесом с ctrlKey и мелким шагом.
        const speed = event.ctrlKey ? 0.01 : 0.0016

        const factor = Math.exp(event.deltaY * speed)
        const point = {
            x: event.clientX - bounds.left,
            y: event.clientY - bounds.top,
        }

        view.moveCamera((camera) => zoomCamera(camera, size, factor, point))
    })

    // React вешает wheel пассивно, а страницу листать не нужно.
    useEffect(() => {
        const frame = frameRef.current

        function listener(event: WheelEvent) {
            onWheel(event)
        }

        frame?.addEventListener('wheel', listener, { passive: false })

        return () => frame?.removeEventListener('wheel', listener)
    }, [hasFailed])

    function localPoint(event: ReactPointerEvent<HTMLElement>): Point2 {
        const bounds = event.currentTarget.getBoundingClientRect()

        return {
            x: event.clientX - bounds.left,
            y: event.clientY - bounds.top,
        }
    }

    function handlePointerDown(event: ReactPointerEvent<HTMLElement>) {
        if (event.pointerType === 'mouse' && event.button !== 0) {
            return
        }

        const pointers = pointersRef.current

        if (event.isPrimary) {
            pointers.clear()
            gestureRef.current = {
                hasMoved: false,
                startX: event.clientX,
                startY: event.clientY,
            }
        }

        pointers.set(event.pointerId, localPoint(event))

        if (pointers.size > 1) {
            // Второй палец: это уже масштаб, а не свайп карточки.
            gestureRef.current.hasMoved = true
        }
    }

    function handlePointerMove(event: ReactPointerEvent<HTMLElement>) {
        const pointers = pointersRef.current
        const previous = pointers.get(event.pointerId)

        if (!previous || !size) {
            return
        }

        // Кнопку мыши отпустили за краем карты.
        if (event.pointerType === 'mouse' && !(event.buttons & 1)) {
            pointers.delete(event.pointerId)
            return
        }

        const point = localPoint(event)

        if (pointers.size > 1) {
            event.stopPropagation()

            const other = [...pointers].find(
                ([id]) => id !== event.pointerId,
            )?.[1]

            pointers.set(event.pointerId, point)

            if (!other) {
                return
            }

            const distance = Math.hypot(point.x - other.x, point.y - other.y)
            const previousDistance = Math.hypot(
                previous.x - other.x,
                previous.y - other.y,
            )
            const previousCenter = {
                x: (previous.x + other.x) / 2,
                y: (previous.y + other.y) / 2,
            }
            const center = {
                x: (point.x + other.x) / 2,
                y: (point.y + other.y) / 2,
            }

            view.moveCamera((camera) => {
                const moved = moveCamera(camera, size, previousCenter, center)

                return distance > 10
                    ? zoomCamera(
                        moved,
                        size,
                        previousDistance / distance,
                        center,
                    )
                    : moved
            })
            return
        }

        if (event.pointerType !== 'mouse' && !canPanWithFinger) {
            return
        }

        const gesture = gestureRef.current

        if (
            !gesture.hasMoved
            && Math.hypot(
                event.clientX - gesture.startX,
                event.clientY - gesture.startY,
            ) < DRAG_THRESHOLD_PX
        ) {
            return
        }

        if (!gesture.hasMoved) {
            gesture.hasMoved = true
            event.currentTarget.setPointerCapture(event.pointerId)
        }

        pointers.set(event.pointerId, point)
        view.moveCamera((camera) => moveCamera(camera, size, previous, point))
    }

    function handlePointerEnd(event: ReactPointerEvent<HTMLElement>) {
        const pointers = pointersRef.current

        pointers.delete(event.pointerId)

        if (pointers.size > 0) {
            event.stopPropagation()
        }
    }

    // После сдвига карты щелчок не открывает ответ.
    function handleClick(event: ReactMouseEvent) {
        if (gestureRef.current.hasMoved) {
            event.stopPropagation()
            gestureRef.current.hasMoved = false
        }
    }

    /*
     * Кнопки не забирают фокус у карточки: Пробел и стрелки
     * продолжают работать.
     */
    function releaseFocus(event: ReactMouseEvent) {
        if (
            event.detail > 0
            && document.activeElement instanceof HTMLElement
        ) {
            document.activeElement.blur()
        }
    }

    function zoom(factor: number) {
        if (size) {
            // объект остаётся на месте, даже если стоит не посередине
            view.moveCamera((camera) => zoomCamera(
                camera,
                size,
                factor,
                targetPoint ?? undefined,
            ))
        }
    }

    // карты ещё нет или уже не будет
    const stillLabel = answer && !data ? (
        <div className="sky-panel sky-map-label sky-map-label--still">
            {answer.label}
            <p>{answer.constellation}</p>
        </div>
    ) : null

    if (hasFailed) {
        return (
            <>
                {fallbackImage && !isConcealed ? (
                    <div className="sky-map study-image">
                        <img
                            alt={ariaLabel}
                            src={fallbackImage}
                        />
                    </div>
                ) : null}

                {stillLabel}
            </>
        )
    }

    return (
        <div
            className={
                `sky-map sky-map--${look}`
                + (isConcealed ? ' sky-map--concealed' : '')
            }
        >
            <div
                className="sky-map-view"
                onClick={handleClick}
                onPointerCancel={handlePointerEnd}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerEnd}
                ref={frameRef}
            >
                <canvas
                    aria-hidden={isConcealed}
                    aria-label={ariaLabel}
                    ref={canvasRef}
                    role="img"
                />

                {data || isConcealed || answer ? null : (
                    <p className="sky-map-loading">{t.loading}</p>
                )}

                {stillLabel}

                {targetPoint && !isConcealed ? (
                    <div
                        className={`sky-map-target sky-map-target--${kind}`}
                        style={{
                            '--target-x': `${targetPoint.x}px`,
                            '--target-y': `${targetPoint.y}px`,
                        } as CSSProperties}
                    >
                        <i />
                    </div>
                ) : null}

                {answer && data ? (
                    <>
                        <div
                            className={
                                'sky-map-label'
                                + (isLabelLeft ? ' sky-map-label--left' : '')
                            }
                            ref={labelRef}
                            style={getPlaceStyle(places?.label)}
                        >
                            {answer.label}
                            {region ? null : <p>{answer.constellation}</p>}
                        </div>

                        {region ? (
                            <p
                                className="sky-map-region"
                                ref={nameRef}
                                style={getPlaceStyle(places?.name)}
                            >
                                {answer.constellation}
                            </p>
                        ) : null}
                    </>
                ) : null}
            </div>

            {isConcealed ? null : (
                <div
                    className="sky-map-controls"
                    onClick={releaseFocus}
                >
                    <button
                        aria-label={t.linesHint}
                        aria-pressed={showLines}
                        className="sky-map-button sky-map-button--text"
                        onClick={() => toggleSkyLines(linesPlace)}
                        title={t.linesHint}
                        type="button"
                    >
                        <Waypoints aria-hidden="true" size={18} />
                        <span>{t.lines}</span>
                    </button>

                    <span className="sky-map-gap" />

                    {view.isMoved ? (
                        <button
                            aria-label={t.reset}
                            className="sky-map-button"
                            onClick={(event) => {
                                // кнопка исчезнет, фокус отдаём карточке
                                event.currentTarget
                                    .closest<HTMLElement>('.study-card')
                                    ?.focus({ preventScroll: true })
                                view.reset()
                            }}
                            title={t.reset}
                            type="button"
                        >
                            <LocateFixed aria-hidden="true" size={18} />
                        </button>
                    ) : null}

                    <button
                        aria-label={t.zoomOut}
                        className="sky-map-button"
                        onClick={() => zoom(1 / ZOOM_STEP)}
                        title={t.zoomOut}
                        type="button"
                    >
                        <Minus aria-hidden="true" size={18} />
                    </button>

                    <button
                        aria-label={t.zoomIn}
                        className="sky-map-button"
                        onClick={() => zoom(ZOOM_STEP)}
                        title={t.zoomIn}
                        type="button"
                    >
                        <Plus aria-hidden="true" size={18} />
                    </button>
                </div>
            )}
        </div>
    )
}


export default SkyMap
