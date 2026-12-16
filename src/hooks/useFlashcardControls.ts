import {
    useEffect,
    useEffectEvent,
    useLayoutEffect,
    useRef,
    useState,
} from 'react'
import type {
    CSSProperties,
    RefObject,
    KeyboardEvent as ReactKeyboardEvent,
    MouseEvent as ReactMouseEvent,
    PointerEvent as ReactPointerEvent,
} from 'react'


/*
 * Управление карточкой-флешкартой:
 * - клик / касание карточки — показать ответ;
 * - Пробел или Enter — показать ответ,
 *   ← — «Не знаю», → — «Знаю»;
 * - свайп вправо — «Знаю», влево — «Не знаю»
 *   (только пальцем или стилусом и только
 *   на обратной стороне);
 * - вертикальный жест, начатый на карточке,
 *   целиком отдаётся браузеру, чтобы страница
 *   прокручивалась (Chrome на Android).
 */


type FlashcardControlsOptions = {
    /*
     * Ref элемента карточки (article).
     */
    cardRef: RefObject<HTMLElement | null>

    /*
     * Базовый класс карточки, к нему
     * добавляются классы свайпа.
     */
    cardClassName: string

    /*
     * Префикс классов и CSS-переменных:
     * `${prefix}-swipe-left`, `${prefix}-swipe-right`,
     * `${prefix}-is-dragging`,
     * `${prefix}-swipe-committing`,
     * `--${prefix}-swipe-x`,
     * `--${prefix}-swipe-rotation`.
     */
    classPrefix: string

    canReveal: boolean
    canAnswer: boolean
    onReveal: () => void
    onAnswer: (knowsAnswer: boolean) => void

    /*
     * Свайпы включены. По умолчанию true.
     */
    swipeEnabled?: boolean

    /*
     * 'window' — клавиши работают на всей
     * странице, 'card' — только когда
     * карточка в фокусе. По умолчанию 'card'.
     */
    keyboardScope?: 'window' | 'card'

    /*
     * Карточка улетает за край экрана перед
     * ответом. По умолчанию false.
     */
    animateSwipeCommit?: boolean

    /*
     * После действия страница прокручивается
     * так, чтобы верх карточки остался
     * на месте. По умолчанию false.
     */
    keepCardPosition?: boolean
}


type GestureAxis =
    | 'pending'
    | 'horizontal'


type ActiveGesture = {
    pointerId: number
    startX: number
    startY: number
    currentX: number
    currentY: number
    axis: GestureAxis
}


type SwipeDirection = 'left' | 'right'


type SwipeState = {
    offset: number
    isDragging: boolean
    committing: SwipeDirection | null
}


const SWIPE_THRESHOLD = 72
const GESTURE_LOCK_THRESHOLD = 10
const CLICK_MOVEMENT_LIMIT = 12
const SWIPE_ANIMATION_DURATION = 170

/*
 * Смещение, после которого появляется
 * подпись «Знаю» / «Не знаю».
 */
const SWIPE_FEEDBACK_OFFSET = 16


const IDLE_SWIPE: SwipeState = {
    offset: 0,
    isDragging: false,
    committing: null,
}


function isInteractiveTarget(
    target: EventTarget | null,
): boolean {
    if (!(target instanceof Element)) {
        return false
    }

    return Boolean(
        target.closest(
            'button, a, input, textarea, '
            + 'select, [contenteditable="true"]',
        ),
    )
}


function getSwipeDirection(
    swipe: SwipeState,
): SwipeDirection | null {
    if (swipe.committing) {
        return swipe.committing
    }

    if (swipe.offset < -SWIPE_FEEDBACK_OFFSET) {
        return 'left'
    }

    if (swipe.offset > SWIPE_FEEDBACK_OFFSET) {
        return 'right'
    }

    return null
}


function getSwipeRotation(
    swipe: SwipeState,
): number {
    if (swipe.committing) {
        return swipe.committing === 'right'
            ? 12
            : -12
    }

    return swipe.offset / 30
}


export function useFlashcardControls(
    options: FlashcardControlsOptions,
) {
    const {
        cardRef,
        cardClassName,
        classPrefix,
        swipeEnabled = true,
        keyboardScope = 'card',
        animateSwipeCommit = false,
        keepCardPosition = false,
    } = options

    /*
     * Последние колбэки и флаги: нужны
     * в таймере анимации свайпа, который
     * срабатывает уже после нового рендера.
     */
    const latestOptionsRef =
        useRef(options)

    const gestureRef =
        useRef<ActiveGesture | null>(null)

    const suppressClickUntilRef =
        useRef(0)

    const isCommittingRef =
        useRef(false)

    const swipeTimerRef =
        useRef<number | null>(null)

    const shouldRestoreFocusRef =
        useRef(false)

    const [swipe, setSwipe] =
        useState<SwipeState>(IDLE_SWIPE)


    useLayoutEffect(() => {
        latestOptionsRef.current = options
    })


    useEffect(() => {
        return () => {
            if (swipeTimerRef.current !== null) {
                window.clearTimeout(
                    swipeTimerRef.current,
                )

                swipeTimerRef.current = null
            }

            isCommittingRef.current = false
        }
    }, [])


    /*
     * Кнопка, по которой кликнули, исчезает
     * вместе со стороной карточки, и фокус
     * уходит на <body>. Тогда стрелки
     * перестают работать — возвращаем фокус
     * самой карточке.
     */
    useEffect(() => {
        if (!shouldRestoreFocusRef.current) {
            return
        }

        shouldRestoreFocusRef.current = false

        const card = cardRef.current

        if (
            card
            && !card.contains(
                document.activeElement,
            )
        ) {
            card.focus({
                preventScroll: true,
            })
        }
    })


    function preserveCardPosition(
        topBeforeAction: number,
    ) {
        window.requestAnimationFrame(() => {
            window.requestAnimationFrame(() => {
                const card = cardRef.current

                if (!card) {
                    return
                }

                const pageShift =
                    card.getBoundingClientRect().top
                    - topBeforeAction

                if (Math.abs(pageShift) > 1) {
                    window.scrollBy({
                        top: pageShift,
                        left: 0,
                        behavior: 'auto',
                    })
                }

                const cardRectangle =
                    card.getBoundingClientRect()

                if (
                    cardRectangle.top < 8
                    || cardRectangle.bottom
                        > window.innerHeight - 8
                ) {
                    card.scrollIntoView({
                        block: 'nearest',
                        behavior: 'auto',
                    })
                }
            })
        })
    }


    function runCardAction(
        action: () => void,
        fromButton: boolean,
    ) {
        const card = cardRef.current

        const topBeforeAction =
            card?.getBoundingClientRect().top

        const activeElement =
            document.activeElement

        /*
         * Safari не фокусирует кнопку по клику,
         * поэтому для кнопок внутри карточки
         * фокус возвращается и с <body>.
         */
        if (
            card
            && (
                card.contains(activeElement)
                || (
                    fromButton
                    && (
                        activeElement === null
                        || activeElement
                            === document.body
                    )
                )
            )
        ) {
            shouldRestoreFocusRef.current = true
        }

        action()

        if (
            keepCardPosition
            && topBeforeAction !== undefined
        ) {
            preserveCardPosition(
                topBeforeAction,
            )
        }
    }


    function reveal(
        fromButton = false,
    ): boolean {
        const current =
            latestOptionsRef.current

        if (!current.canReveal) {
            return false
        }

        runCardAction(
            current.onReveal,
            fromButton,
        )

        return true
    }


    function answer(
        knowsAnswer: boolean,
        fromButton = false,
    ): boolean {
        const current =
            latestOptionsRef.current

        if (!current.canAnswer) {
            return false
        }

        runCardAction(
            () => {
                current.onAnswer(knowsAnswer)
            },
            fromButton,
        )

        return true
    }


    function handleKeyDown(
        event:
            | KeyboardEvent
            | ReactKeyboardEvent<HTMLElement>,
    ) {
        if (
            event.repeat
            || event.altKey
            || event.ctrlKey
            || event.metaKey
            || isInteractiveTarget(
                event.target,
            )
        ) {
            return
        }

        if (
            event.code === 'Space'
            || event.code === 'Enter'
        ) {
            if (reveal()) {
                event.preventDefault()
            }

            return
        }

        if (event.code === 'ArrowLeft') {
            if (answer(false)) {
                event.preventDefault()
            }

            return
        }

        if (
            event.code === 'ArrowRight'
            && answer(true)
        ) {
            event.preventDefault()
        }
    }


    const onWindowKeyDown = useEffectEvent(
        (event: KeyboardEvent) => {
            handleKeyDown(event)
        },
    )


    useEffect(() => {
        if (keyboardScope !== 'window') {
            return
        }

        function listener(
            event: KeyboardEvent,
        ) {
            onWindowKeyDown(event)
        }

        window.addEventListener(
            'keydown',
            listener,
        )

        return () => {
            window.removeEventListener(
                'keydown',
                listener,
            )
        }
    }, [keyboardScope])


    function commitSwipe(
        card: HTMLElement,
        knowsAnswer: boolean,
    ) {
        if (isCommittingRef.current) {
            return
        }

        suppressClickUntilRef.current =
            Date.now() + 450

        if (!animateSwipeCommit) {
            setSwipe(IDLE_SWIPE)
            answer(knowsAnswer)

            return
        }

        isCommittingRef.current = true

        const exitDistance =
            Math.max(
                window.innerWidth,
                card.offsetWidth,
            ) * 1.15

        setSwipe({
            offset: knowsAnswer
                ? exitDistance
                : -exitDistance,
            isDragging: false,
            committing: knowsAnswer
                ? 'right'
                : 'left',
        })

        swipeTimerRef.current =
            window.setTimeout(() => {
                setSwipe(IDLE_SWIPE)
                answer(knowsAnswer)
                isCommittingRef.current = false
                swipeTimerRef.current = null
            }, SWIPE_ANIMATION_DURATION)
    }


    function handleClick(
        event: ReactMouseEvent<HTMLElement>,
    ) {
        if (
            Date.now()
            < suppressClickUntilRef.current
        ) {
            event.preventDefault()
            return
        }

        if (
            isInteractiveTarget(event.target)
            || !latestOptionsRef.current
                .canReveal
        ) {
            return
        }

        event.preventDefault()
        reveal()
    }


    function handlePointerDown(
        event: ReactPointerEvent<HTMLElement>,
    ) {
        if (
            !swipeEnabled
            || event.pointerType === 'mouse'
            || isInteractiveTarget(
                event.target,
            )
            || isCommittingRef.current
        ) {
            return
        }

        gestureRef.current = {
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            currentX: event.clientX,
            currentY: event.clientY,
            axis: 'pending',
        }

        /*
         * Не захватываем pointer сразу.
         * Иначе Chrome на Android может
         * не передать вертикальный жест
         * прокрутке страницы. Захватим его
         * только после явного движения
         * по горизонтали.
         */
    }


    function handlePointerMove(
        event: ReactPointerEvent<HTMLElement>,
    ) {
        const gesture = gestureRef.current

        if (
            !gesture
            || gesture.pointerId
                !== event.pointerId
        ) {
            return
        }

        gesture.currentX = event.clientX
        gesture.currentY = event.clientY

        const horizontalMovement =
            event.clientX - gesture.startX

        const verticalMovement =
            event.clientY - gesture.startY

        const absoluteHorizontalMovement =
            Math.abs(horizontalMovement)

        const absoluteVerticalMovement =
            Math.abs(verticalMovement)

        if (gesture.axis === 'pending') {
            if (
                Math.max(
                    absoluteHorizontalMovement,
                    absoluteVerticalMovement,
                ) < GESTURE_LOCK_THRESHOLD
            ) {
                return
            }

            /*
             * Вертикальное движение целиком
             * отдаём браузеру. Никакого
             * preventDefault и pointer capture:
             * страница нормально прокручивается,
             * даже если палец начал жест прямо
             * на карточке.
             */
            if (
                absoluteVerticalMovement
                >= absoluteHorizontalMovement
            ) {
                setSwipe(IDLE_SWIPE)
                gestureRef.current = null
                return
            }

            /*
             * Свайп оценивает ответ только
             * после открытия обратной стороны.
             * На стороне вопроса горизонтальный
             * жест ничего не блокирует.
             */
            if (
                !latestOptionsRef.current
                    .canAnswer
            ) {
                gestureRef.current = null
                return
            }

            gesture.axis = 'horizontal'

            try {
                event.currentTarget
                    .setPointerCapture(
                        event.pointerId,
                    )
            } catch {
                // Не все мобильные браузеры
                // поддерживают pointer capture.
            }
        }

        if (gesture.axis !== 'horizontal') {
            return
        }

        event.preventDefault()

        const maximumMovement =
            Math.min(
                event.currentTarget
                    .offsetWidth * 0.42,
                210,
            )

        setSwipe({
            offset: Math.max(
                -maximumMovement,
                Math.min(
                    maximumMovement,
                    horizontalMovement,
                ),
            ),
            isDragging: true,
            committing: null,
        })
    }


    function finishPointerGesture(
        event: ReactPointerEvent<HTMLElement>,
        wasCancelled: boolean,
    ) {
        const gesture = gestureRef.current

        if (
            !gesture
            || gesture.pointerId
                !== event.pointerId
        ) {
            return
        }

        gestureRef.current = null

        const card = event.currentTarget

        try {
            if (
                card.hasPointerCapture(
                    event.pointerId,
                )
            ) {
                card.releasePointerCapture(
                    event.pointerId,
                )
            }
        } catch {
            // Захват мог уже завершиться
            // после pointercancel.
        }

        const horizontalMovement =
            gesture.currentX - gesture.startX

        const verticalMovement =
            gesture.currentY - gesture.startY

        const isHorizontalSwipe =
            gesture.axis === 'horizontal'
            && !wasCancelled
            && Math.abs(horizontalMovement)
                >= SWIPE_THRESHOLD
            && Math.abs(horizontalMovement)
                > Math.abs(verticalMovement) * 1.2

        if (
            isHorizontalSwipe
            && latestOptionsRef.current
                .canAnswer
        ) {
            commitSwipe(
                card,
                horizontalMovement > 0,
            )

            return
        }

        if (
            Math.hypot(
                horizontalMovement,
                verticalMovement,
            ) > CLICK_MOVEMENT_LIMIT
        ) {
            suppressClickUntilRef.current =
                Date.now() + 320
        }

        setSwipe(IDLE_SWIPE)
    }


    const swipeDirection =
        getSwipeDirection(swipe)

    const className = [
        cardClassName,
        swipe.isDragging
            ? `${classPrefix}-is-dragging`
            : '',
        swipeDirection
            ? `${classPrefix}-swipe-${swipeDirection}`
            : '',
        swipe.committing
            ? `${classPrefix}-swipe-committing`
            : '',
    ]
        .filter(Boolean)
        .join(' ')

    const style = {
        [`--${classPrefix}-swipe-x`]:
            `${swipe.offset}px`,
        [`--${classPrefix}-swipe-rotation`]:
            `${getSwipeRotation(swipe)}deg`,
    } as CSSProperties


    return {
        cardProps: {
            className,
            style,
            tabIndex: 0,
            onClick: handleClick,
            onKeyDown:
                keyboardScope === 'card'
                    ? handleKeyDown
                    : undefined,
            onPointerDown: handlePointerDown,
            onPointerMove: handlePointerMove,
            onPointerUp: (
                event: ReactPointerEvent<HTMLElement>,
            ) => {
                finishPointerGesture(
                    event,
                    false,
                )
            },
            onPointerCancel: (
                event: ReactPointerEvent<HTMLElement>,
            ) => {
                finishPointerGesture(
                    event,
                    true,
                )
            },
        },

        /*
         * Для настоящих кнопок внутри карточки:
         * то же действие, что и жест, плюс
         * возврат фокуса на карточку.
         */
        reveal: () => {
            reveal(true)
        },

        answer: (knowsAnswer: boolean) => {
            answer(knowsAnswer, true)
        },
    }
}
