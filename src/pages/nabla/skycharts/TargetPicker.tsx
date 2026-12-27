import { Check } from 'lucide-react'
import { useLayoutEffect, useRef, useState } from 'react'
import type {
    KeyboardEvent as ReactKeyboardEvent,
    PointerEvent as ReactPointerEvent,
    ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import { withTextGlyphs } from '../../../features/skycharts/exerciseLabels'
import type {
    SkyChartTaskItemEvaluation,
} from '../../../features/skycharts/exerciseEvaluation'
import {
    TaskItemCorrection,
    TaskItemMark,
} from '../../../features/skycharts/TaskItemResult'
import { defineText, useText } from '../../../i18n/text'
import { isTargetDone } from './pointTargets'
import type { PointTarget } from './pointTargets'

const text = defineText({
    ru: {
        absent: 'Нет на карте',
        space: 'Пробел',
        remove: 'Убрать',
        next: 'Дальше',
        done: 'Всё отмечено',
        placed: 'отмечено',
    },
    en: {
        absent: 'Not on the chart',
        space: 'Space',
        remove: 'Remove',
        next: 'Next',
        done: 'All marked',
        placed: 'marked',
    },
})

const DRAG_THRESHOLD_PX = 6

type ChipDrag = {
    onStart: (targetId: string) => void
    // false — здесь отметку не поставить
    onMove: (clientX: number, clientY: number, isTouch: boolean) => boolean
    onEnd: (
        targetId: string,
        // null — жест прервали
        place: { x: number, y: number, isTouch: boolean } | null,
    ) => void
}

type TargetPickerProps = {
    targets: readonly PointTarget[]
    activeTarget: PointTarget | null
    // Итоги проверки по id пункта; null — проверки ещё не было.
    results: ReadonlyMap<string, SkyChartTaskItemEvaluation> | null
    drag: ChipDrag
    onSelect: (targetId: string) => void
    onToggleAbsent: () => void
    onRemove: () => void
    // Есть, если у отметки надо заполнить что-то ещё.
    onNext?: () => void
    // Поля текущего пункта: обозначение звезды.
    children?: ReactNode
}

/*
 * Пункты задания плитками. Текущий ставится нажатием на карту,
 * потом сам сменяется следующим. Плитку можно и перетащить.
 */
function TargetPicker({
    targets,
    activeTarget,
    results,
    drag,
    onSelect,
    onToggleAbsent,
    onRemove,
    onNext,
    children,
}: TargetPickerProps) {
    const t = useText(text)
    const chipsRef = useRef<HTMLDivElement | null>(null)
    const gestureRef = useRef<{
        pointerId: number
        targetId: string
        previousId: string | undefined
        startX: number
        startY: number
        isDragging: boolean
    } | null>(null)
    // После перетаскивания браузер пришлёт ещё и нажатие.
    const skipsClickRef = useRef(false)
    // Плитка в пути, пока под пальцем не карта.
    const [flying, setFlying] = useState<{
        label: string
        x: number
        y: number
    } | null>(null)
    const activeId = activeTarget?.id
    const result = activeId ? results?.get(activeId) : undefined

    // Лента плиток на телефоне сама подвигается к текущей.
    useLayoutEffect(() => {
        const chips = chipsRef.current
        const chip = chips?.querySelector<HTMLElement>('[aria-current]')

        if (chips && chip && chips.scrollWidth > chips.clientWidth) {
            chips.scrollTo({
                left: chip.offsetLeft
                    - (chips.clientWidth - chip.offsetWidth) / 2,
                behavior: 'smooth',
            })
        }
    }, [activeId])

    function handlePointerDown(
        event: ReactPointerEvent<HTMLButtonElement>,
        targetId: string,
    ) {
        skipsClickRef.current = false

        if (results
            || !event.isPrimary
            || event.button !== 0
            || event.ctrlKey) {
            return
        }

        gestureRef.current = {
            pointerId: event.pointerId,
            targetId,
            previousId: activeId,
            startX: event.clientX,
            startY: event.clientY,
            isDragging: false,
        }
    }

    function handlePointerMove(
        event: ReactPointerEvent<HTMLButtonElement>,
        target: PointTarget,
    ) {
        const gesture = gestureRef.current

        if (gesture?.pointerId !== event.pointerId) {
            return
        }

        if (!gesture.isDragging) {
            const deltaX = Math.abs(event.clientX - gesture.startX)
            const deltaY = Math.abs(event.clientY - gesture.startY)

            if (Math.hypot(deltaX, deltaY) < DRAG_THRESHOLD_PX) {
                return
            }

            // Пальцем вдоль ленты её листают, поперёк — тянут плитку.
            if (
                event.pointerType === 'touch'
                && (deltaX > deltaY) === (
                    getComputedStyle(event.currentTarget).touchAction
                    === 'pan-x'
                )
            ) {
                gestureRef.current = null
                return
            }

            gesture.isDragging = true
            skipsClickRef.current = true
            event.currentTarget.setPointerCapture(event.pointerId)
            drag.onStart(target.id)
        }

        const isOverChart = drag.onMove(
            event.clientX,
            event.clientY,
            event.pointerType !== 'mouse',
        )

        setFlying(isOverChart ? null : {
            label: target.label,
            x: event.clientX,
            y: event.clientY,
        })
    }

    function handlePointerEnd(
        event: ReactPointerEvent<HTMLButtonElement>,
        isCancelled: boolean,
    ) {
        const gesture = gestureRef.current

        if (gesture?.pointerId !== event.pointerId) {
            return
        }

        gestureRef.current = null
        setFlying(null)

        if (gesture.isDragging) {
            if (isCancelled && gesture.previousId) {
                onSelect(gesture.previousId)
            }

            drag.onEnd(gesture.targetId, isCancelled ? null : {
                x: event.clientX,
                y: event.clientY,
                isTouch: event.pointerType !== 'mouse',
            })
        }
    }

    function handleChipsKeyDown(event: ReactKeyboardEvent<HTMLElement>) {
        const step = event.key === 'ArrowRight'
            ? 1
            : event.key === 'ArrowLeft' ? -1 : 0
        const chips = [...event.currentTarget.querySelectorAll('button')]
        const index = chips.findIndex(
            (chip) => chip === document.activeElement,
        )

        if (step && index >= 0) {
            event.preventDefault()
            chips[(index + step + chips.length) % chips.length].focus()
        }
    }

    return (
        <div className="skychart-task-panel skychart-targets">
            <p
                aria-live="polite"
                className={activeTarget
                    ? 'skychart-target-name'
                    : 'skychart-target-name skychart-target-name--done'}
            >
                {activeTarget ? (
                    <>
                        <span>{activeTarget.name}</span>
                        {result ? <TaskItemMark status={result.status} /> : null}
                    </>
                ) : results ? null : (
                    <>
                        <Check aria-hidden="true" size={18} />
                        {t.done}
                    </>
                )}
            </p>

            {children}

            {results ? <TaskItemCorrection item={result} /> : (
                <div
                    className="skychart-target-actions"
                    // место под кнопками не схлопывается
                    style={activeTarget ? undefined : { visibility: 'hidden' }}
                >
                    {activeTarget && activeTarget.markerCount > 0 ? (
                        <button
                            className="btn"
                            onClick={onRemove}
                            type="button"
                        >
                            {t.remove}
                        </button>
                    ) : (
                        <button
                            aria-pressed={activeTarget?.absent ?? false}
                            className="btn skychart-absent-button"
                            onClick={onToggleAbsent}
                            type="button"
                        >
                            {t.absent}
                            <kbd aria-hidden="true">{t.space}</kbd>
                        </button>
                    )}

                    {onNext && activeTarget && isTargetDone(activeTarget) ? (
                        <button
                            className="btn"
                            onClick={onNext}
                            type="button"
                        >
                            {t.next}
                        </button>
                    ) : null}
                </div>
            )}

            <div
                className="skychart-target-chips"
                onKeyDown={handleChipsKeyDown}
                ref={chipsRef}
            >
                {targets.map((target) => {
                    const status = results?.get(target.id)?.status
                    const isDone = isTargetDone(target)

                    return (
                        <button
                            aria-current={target.id === activeId
                                ? 'true'
                                : undefined}
                            aria-label={[
                                target.name,
                                target.absent
                                    ? t.absent
                                    : isDone ? t.placed : '',
                            ].filter(Boolean).join(', ')}
                            className={[
                                'skychart-chip',
                                target.absent ? 'skychart-chip--absent' : '',
                                isDone && !target.lacksDesignation
                                    ? 'skychart-chip--done'
                                    : '',
                                status ? `skychart-chip--${status}` : '',
                            ].filter(Boolean).join(' ')}
                            key={target.id}
                            onClick={(event) => {
                                const isAfterDrag = skipsClickRef.current
                                    && event.detail > 0

                                skipsClickRef.current = false

                                if (!isAfterDrag) {
                                    onSelect(target.id)
                                }
                            }}
                            onPointerCancel={(event) => (
                                handlePointerEnd(event, true)
                            )}
                            onPointerDown={(event) => (
                                handlePointerDown(event, target.id)
                            )}
                            onPointerMove={(event) => (
                                handlePointerMove(event, target)
                            )}
                            onPointerUp={(event) => (
                                handlePointerEnd(event, false)
                            )}
                            type="button"
                        >
                            <span>{withTextGlyphs(target.label)}</span>

                            {target.markerTotal > 1 ? (
                                <span
                                    aria-hidden="true"
                                    className="skychart-chip-dots"
                                >
                                    {Array.from(
                                        { length: target.markerTotal },
                                        (_, index) => (
                                            <i
                                                className={
                                                    index < target.markerCount
                                                        ? 'is-on'
                                                        : undefined
                                                }
                                                key={index}
                                            />
                                        ),
                                    )}
                                </span>
                            ) : null}
                        </button>
                    )
                })}
            </div>

            {flying ? createPortal(
                <span
                    aria-hidden="true"
                    className="skychart-chip skychart-chip--flying"
                    style={{ left: flying.x, top: flying.y }}
                >
                    {withTextGlyphs(flying.label)}
                </span>,
                document.body,
            ) : null}
        </div>
    )
}

export default TargetPicker
