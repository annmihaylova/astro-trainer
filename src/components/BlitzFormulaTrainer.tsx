import {
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react'
import type {
    PointerEvent as ReactPointerEvent,
    MouseEvent as ReactMouseEvent,
    KeyboardEvent as ReactKeyboardEvent,
    CSSProperties,
} from 'react'

import {
    getBlitzProgress,
    saveBlitzProgress,
} from '../api/blitzProgress'
import { ApiError } from '../api/client'
import { getAccessToken } from '../auth/tokenStorage'
import { useAuth } from '../auth/useAuth'
import { blitzFormulaCategories } from '../data/blitzFormulas'
import {
    blitzCardIdSet,
    blitzProgressToServerItems,
    blitzStudyCards,
    clearLegacyBlitzStorage,
    getBlitzCardIdsForCategories,
    loadBlitzCategories,
    readLegacyLearnedCardIds,
    saveBlitzCategories,
    serverItemsToBlitzProgress,
} from '../progress/blitzProgress'
import type {
    BlitzProgressMap,
} from '../progress/blitzProgress'
import MathFormula from './MathFormula'
import './BlitzFormulaTrainer.css'


type DeckState = {
    progress: BlitzProgressMap
    queue: string[]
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


const SWIPE_THRESHOLD = 72
const GESTURE_LOCK_THRESHOLD = 10
const WRONG_CARD_GAP = 4


function shuffle<T>(items: readonly T[]): T[] {
    const result = [...items]

    for (
        let i = result.length - 1;
        i > 0;
        i -= 1
    ) {
        const j = Math.floor(
            Math.random() * (i + 1),
        )

        ;[
            result[i],
            result[j],
        ] = [
            result[j],
            result[i],
        ]
    }

    return result
}


function isCardLearned(
    progress: BlitzProgressMap,
    cardId: string,
): boolean {
    return progress[cardId]?.learned ?? false
}


/*
 * Новая очередь: все невыученные карточки
 * выбранных разделов в случайном порядке.
 */
function buildQueue(
    progress: BlitzProgressMap,
    categories: readonly string[],
): string[] {
    return shuffle(
        getBlitzCardIdsForCategories(
            categories,
        ).filter(
            (id) =>
                !isCardLearned(progress, id),
        ),
    )
}


/*
 * Очередь с сервера приводится к текущим
 * разделам: лишние и выученные карточки
 * убираются, недостающие добавляются в конец.
 */
function normalizeQueue(
    savedQueue: readonly string[],
    progress: BlitzProgressMap,
    categories: readonly string[],
): string[] {
    const activeIds =
        getBlitzCardIdsForCategories(
            categories,
        )

    const activeIdSet =
        new Set(activeIds)

    const queue = [
        ...new Set(
            savedQueue.filter(
                (id) =>
                    blitzCardIdSet.has(id)
                    && activeIdSet.has(id)
                    && !isCardLearned(
                        progress,
                        id,
                    ),
            ),
        ),
    ]

    const queued =
        new Set(queue)

    return [
        ...queue,
        ...shuffle(
            activeIds.filter(
                (id) =>
                    !queued.has(id)
                    && !isCardLearned(
                        progress,
                        id,
                    ),
            ),
        ),
    ]
}


/*
 * Карточки, отмеченные в старых локальных
 * версиях, добавляются в прогресс аккаунта,
 * если сервер о них ещё не знает.
 */
function mergeLegacyProgress(
    progress: BlitzProgressMap,
): {
    progress: BlitzProgressMap
    changed: boolean
} {
    const legacyIds =
        readLegacyLearnedCardIds()
            .filter(
                (id) => !(id in progress),
            )

    if (legacyIds.length === 0) {
        return {
            progress,
            changed: false,
        }
    }

    const merged = { ...progress }

    for (const id of legacyIds) {
        merged[id] = {
            correctAnswers: 1,
            wrongAnswers: 0,
            learned: true,
        }
    }

    return {
        progress: merged,
        changed: true,
    }
}


function getProgressErrorMessage(
    error: unknown,
): string {
    if (error instanceof ApiError) {
        return error.message
    }

    return (
        'Не удалось связаться с сервером. '
        + 'Проверь, запущен ли backend.'
    )
}


function isInteractiveTarget(
    target: EventTarget,
): boolean {
    return (
        target instanceof Element
        && Boolean(
            target.closest(
                'button, a, input, select, textarea',
            ),
        )
    )
}


function BlitzFormulaTrainer() {
    const { user } = useAuth()

    const userId =
        user?.id ?? null

    const [
        categories,
        setCategories,
    ] = useState<string[]>(
        loadBlitzCategories,
    )

    const [
        selectedCategories,
        setSelectedCategories,
    ] = useState<string[]>(
        () => [...categories],
    )

    const [deck, setDeck] =
        useState<DeckState>({
            progress: {},
            queue: [],
        })

    /*
     * Результат загрузки привязан к userId:
     * пока для текущего аккаунта результата
     * нет, прогресс считается загружающимся.
     */
    const [
        loadResult,
        setLoadResult,
    ] = useState<{
        userId: number | null
        error: string
    } | null>(null)

    const [
        saveError,
        setSaveError,
    ] = useState('')

    const isProgressLoading =
        loadResult === null
        || loadResult.userId !== userId

    const loadError =
        isProgressLoading
            ? ''
            : loadResult?.error ?? ''

    const saveChainRef =
        useRef<Promise<void>>(
            Promise.resolve(),
        )

    const isMountedRef =
        useRef(true)

    const [isAnswerVisible, setIsAnswerVisible] =
        useState(false)

    const [swipeX, setSwipeX] =
        useState(0)

    const [isDragging, setIsDragging] =
        useState(false)

    const activeGesture =
        useRef<ActiveGesture | null>(null)

    const cardsById =
        useMemo(
            () => new Map(
                blitzStudyCards.map(
                    (card) => [
                        card.id,
                        card,
                    ]),
            ),
            [],
        )

    const categoryCounts =
        useMemo(
            () => new Map(
                blitzFormulaCategories.map(
                    (category) => [
                        category,
                        blitzStudyCards.filter(
                            (card) =>
                                card.category
                                === category,
                        ).length,
                    ]),
            ),
            [],
        )



    useEffect(() => {
        /*
         * StrictMode в dev монтирует эффект
         * дважды, поэтому флаг нужно
         * возвращать в true при каждом запуске.
         */
        isMountedRef.current = true

        return () => {
            isMountedRef.current = false
        }
    }, [])


    /*
     * Сохраняет прогресс на сервер. Запросы
     * выстраиваются в цепочку, поэтому
     * порядок PUT сохраняется.
     */
    function persistDeck(
        nextDeck: DeckState,
        onSaved?: () => void,
    ): void {
        const token =
            getAccessToken()

        if (!token) {
            setSaveError(
                'Не удалось сохранить: '
                + 'сессия завершена.',
            )

            return
        }

        const payload = {
            items:
                blitzProgressToServerItems(
                    nextDeck.progress,
                ),
            queue: [...nextDeck.queue],
        }

        saveChainRef.current =
            saveChainRef.current
                .catch(() => undefined)
                .then(async () => {
                    await saveBlitzProgress(
                        token,
                        payload,
                    )

                    onSaved?.()

                    if (isMountedRef.current) {
                        setSaveError('')
                    }
                })
                .catch((error) => {
                    if (isMountedRef.current) {
                        setSaveError(
                            getProgressErrorMessage(
                                error,
                            ),
                        )
                    }
                })
    }


    useEffect(() => {
        let isActive = true

        function finishLoading(
            error: string,
        ) {
            if (!isActive) {
                return
            }

            setLoadResult({
                userId,
                error,
            })

            setSaveError('')
        }

        async function loadAccountProgress() {
            if (userId === null) {
                finishLoading(
                    'Не удалось определить аккаунт.',
                )

                return
            }

            const token =
                getAccessToken()

            if (!token) {
                finishLoading(
                    'Необходимо войти в аккаунт.',
                )

                return
            }

            try {
                const serverProgress =
                    await getBlitzProgress(
                        token,
                    )

                const merged =
                    mergeLegacyProgress(
                        serverItemsToBlitzProgress(
                            serverProgress.items,
                        ),
                    )

                const nextDeck: DeckState = {
                    progress:
                        merged.progress,
                    queue: normalizeQueue(
                        serverProgress.queue,
                        merged.progress,
                        loadBlitzCategories(),
                    ),
                }

                if (!isActive) {
                    return
                }

                setDeck(nextDeck)
                setIsAnswerVisible(false)
                finishLoading('')

                if (
                    merged.changed
                    || !serverProgress
                        .has_saved_progress
                ) {
                    /*
                     * Старые локальные ключи удаляем
                     * только после успешного сохранения,
                     * чтобы не потерять прогресс.
                     */
                    persistDeck(
                        nextDeck,
                        clearLegacyBlitzStorage,
                    )
                }
            } catch (error) {
                finishLoading(
                    getProgressErrorMessage(
                        error,
                    ),
                )
            }
        }

        void loadAccountProgress()

        return () => {
            isActive = false
        }
    }, [userId])


    const currentCard =
        !isProgressLoading
        && deck.queue.length > 0
            ? cardsById.get(
                  deck.queue[0],
              ) ?? null
            : null

    const activeCardIds =
        getBlitzCardIdsForCategories(
            categories,
        )

    const activeCardCount =
        activeCardIds.length

    const learnedActiveCount =
        activeCardIds.filter(
            (id) =>
                isCardLearned(
                    deck.progress,
                    id,
                ),
        ).length

    const selectedCardCount =
        getBlitzCardIdsForCategories(
            selectedCategories,
        ).length

    const allCategoriesSelected =
        selectedCategories.length
        === blitzFormulaCategories.length


    function commitDeck(
        nextDeck: DeckState,
    ) {
        setDeck(nextDeck)
        persistDeck(nextDeck)
        setIsAnswerVisible(false)
        setSwipeX(0)
        setIsDragging(false)
    }


    function answerCurrent(
        knowsFormula: boolean,
    ) {
        if (!currentCard) {
            return
        }

        const previous =
            deck.progress[currentCard.id]

        const nextProgress: BlitzProgressMap = {
            ...deck.progress,
            [currentCard.id]: {
                correctAnswers:
                    (previous?.correctAnswers ?? 0)
                    + (knowsFormula ? 1 : 0),
                wrongAnswers:
                    (previous?.wrongAnswers ?? 0)
                    + (knowsFormula ? 0 : 1),
                learned:
                    knowsFormula
                    || (previous?.learned ?? false),
            },
        }

        const remaining =
            deck.queue.slice(1)

        if (!knowsFormula) {
            remaining.splice(
                Math.min(
                    WRONG_CARD_GAP,
                    remaining.length,
                ),
                0,
                currentCard.id,
            )
        }

        commitDeck({
            progress: nextProgress,
            queue: remaining,
        })
    }


    function reshuffleRemaining() {
        commitDeck({
            ...deck,
            queue: shuffle(deck.queue),
        })
    }


    function restartDeck() {
        const shouldRestart =
            window.confirm(
                'Снять отметки «знаю» со всех '
                + 'карточек выбранных разделов? '
                + 'В профиле они станут невыученными.',
            )

        if (!shouldRestart) {
            return
        }

        const nextProgress: BlitzProgressMap = {
            ...deck.progress,
        }

        for (const id of activeCardIds) {
            const previous =
                nextProgress[id]

            if (previous?.learned) {
                nextProgress[id] = {
                    ...previous,
                    learned: false,
                }
            }
        }

        commitDeck({
            progress: nextProgress,
            queue: buildQueue(
                nextProgress,
                categories,
            ),
        })
    }


    function startSelectedDeck() {
        if (
            selectedCategories.length === 0
        ) {
            return
        }

        const nextCategories =
            blitzFormulaCategories.filter(
                (category) =>
                    selectedCategories.includes(
                        category,
                    ),
            )

        setCategories(nextCategories)
        saveBlitzCategories(nextCategories)

        commitDeck({
            ...deck,
            queue: buildQueue(
                deck.progress,
                nextCategories,
            ),
        })
    }


    function toggleSelectedCategory(
        category: string,
    ) {
        setSelectedCategories(
            (current) =>
                current.includes(category)
                    ? current.filter(
                        (item) =>
                            item !== category,
                    )
                    : [
                        ...current,
                        category,
                    ],
        )
    }


    function handleCardClick(
        event: ReactMouseEvent<HTMLElement>,
    ) {
        if (
            isAnswerVisible
            || isInteractiveTarget(
                event.target,
            )
        ) {
            return
        }

        setIsAnswerVisible(true)
    }


    function handleCardKeyDown(
        event: ReactKeyboardEvent<HTMLElement>,
    ) {
        if (
            event.altKey
            || event.ctrlKey
            || event.metaKey
            || event.repeat
            || isInteractiveTarget(
                event.target,
            )
        ) {
            return
        }

        if (
            !isAnswerVisible
            && (
                event.code === 'Space'
                || event.code === 'Enter'
            )
        ) {
            event.preventDefault()
            setIsAnswerVisible(true)
            return
        }

        if (
            isAnswerVisible
            && event.code === 'ArrowLeft'
        ) {
            event.preventDefault()
            answerCurrent(false)
            return
        }

        if (
            isAnswerVisible
            && event.code === 'ArrowRight'
        ) {
            event.preventDefault()
            answerCurrent(true)
        }
    }


    function handlePointerDown(
        event: ReactPointerEvent<HTMLElement>,
    ) {
        if (
            event.pointerType === 'mouse'
            || isInteractiveTarget(
                event.target,
            )
        ) {
            return
        }

        activeGesture.current = {
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            currentX: event.clientX,
            currentY: event.clientY,
            axis: 'pending',
        }
    }


    function handlePointerMove(
        event: ReactPointerEvent<HTMLElement>,
    ) {
        const gesture =
            activeGesture.current

        if (
            !gesture
            || gesture.pointerId
                !== event.pointerId
        ) {
            return
        }

        gesture.currentX = event.clientX
        gesture.currentY = event.clientY

        const dx =
            event.clientX - gesture.startX

        const dy =
            event.clientY - gesture.startY

        if (gesture.axis === 'pending') {
            if (
                Math.max(
                    Math.abs(dx),
                    Math.abs(dy),
                ) < GESTURE_LOCK_THRESHOLD
            ) {
                return
            }

            if (
                Math.abs(dy)
                >= Math.abs(dx)
            ) {
                activeGesture.current = null
                return
            }

            if (!isAnswerVisible) {
                activeGesture.current = null
                return
            }

            gesture.axis = 'horizontal'
            setIsDragging(true)

            try {
                event.currentTarget
                    .setPointerCapture(
                        event.pointerId,
                    )
            } catch {
                // Pointer capture не обязателен.
            }
        }

        if (
            gesture.axis !== 'horizontal'
        ) {
            return
        }

        event.preventDefault()

        const maxSwipe =
            Math.min(
                event.currentTarget
                    .offsetWidth * 0.42,
                210,
            )

        setSwipeX(
            Math.max(
                -maxSwipe,
                Math.min(
                    maxSwipe,
                    dx,
                ),
            ),
        )
    }


    function finishPointer(
        event: ReactPointerEvent<HTMLElement>,
        cancelled: boolean,
    ) {
        const gesture =
            activeGesture.current

        if (
            !gesture
            || gesture.pointerId
                !== event.pointerId
        ) {
            return
        }

        activeGesture.current = null

        try {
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
        } catch {
            // Захват мог завершиться сам.
        }

        const dx =
            gesture.currentX
            - gesture.startX

        const dy =
            gesture.currentY
            - gesture.startY

        const shouldCommit =
            !cancelled
            && gesture.axis === 'horizontal'
            && Math.abs(dx)
                >= SWIPE_THRESHOLD
            && Math.abs(dx)
                > Math.abs(dy) * 1.2

        setSwipeX(0)
        setIsDragging(false)

        if (shouldCommit) {
            answerCurrent(dx > 0)
        }
    }


    const categoryPicker = (
        <section className="blitz-deck-picker">
            <div className="blitz-deck-picker-header">
                <div>
                    <p className="blitz-card-kicker">
                        Выбор колоды
                    </p>

                    <h3>
                        Какие разделы учить?
                    </h3>
                </div>

                <div className="blitz-deck-picker-meta">
                    <strong>
                        {selectedCardCount}
                    </strong>
                    <span>карточек выбрано</span>
                </div>
            </div>

            <div className="blitz-deck-picker-actions">
                <button
                    className={
                        allCategoriesSelected
                            ? (
                                'blitz-filter-control '
                                + 'blitz-filter-control--active'
                            )
                            : 'blitz-filter-control'
                    }
                    onClick={() => {
                        setSelectedCategories(
                            [...blitzFormulaCategories],
                        )
                    }}
                    type="button"
                >
                    Все разделы
                </button>

                <button
                    className="blitz-filter-control"
                    onClick={() => {
                        setSelectedCategories([])
                    }}
                    type="button"
                >
                    Снять всё
                </button>
            </div>

            <div
                aria-label="Разделы формул"
                className="blitz-category-options"
                role="group"
            >
                {blitzFormulaCategories.map(
                    (category) => {
                        const selected =
                            selectedCategories.includes(
                                category,
                            )

                        return (
                            <button
                                aria-pressed={selected}
                                className={
                                    selected
                                        ? (
                                            'blitz-category-option '
                                            + 'blitz-category-option--active'
                                        )
                                        : 'blitz-category-option'
                                }
                                key={category}
                                onClick={() => {
                                    toggleSelectedCategory(
                                        category,
                                    )
                                }}
                                type="button"
                            >
                                <span>
                                    {category}
                                </span>

                                <strong>
                                    {
                                        categoryCounts.get(
                                            category,
                                        ) ?? 0
                                    }
                                </strong>
                            </button>
                        )
                    },
                )}
            </div>

            <button
                className="blitz-button blitz-button--primary blitz-start-selection"
                disabled={
                    selectedCategories.length === 0
                }
                onClick={startSelectedDeck}
                type="button"
            >
                Начать выбранную колоду
            </button>
        </section>
    )


    if (isProgressLoading) {
        return (
            <section className="blitz-trainer">
                <div className="blitz-complete">
                    <p className="blitz-card-kicker">
                        Синхронизация
                    </p>

                    <h2>
                        Загружаем прогресс
                    </h2>

                    <p>
                        Получаем отметки карточек
                        из твоего аккаунта.
                    </p>
                </div>
            </section>
        )
    }


    if (loadError) {
        return (
            <section className="blitz-trainer">
                <div className="blitz-complete">
                    <p className="blitz-card-kicker">
                        Ошибка синхронизации
                    </p>

                    <h2>
                        Не удалось загрузить прогресс
                    </h2>

                    <p>
                        {loadError}
                    </p>

                    <button
                        className="blitz-button blitz-button--primary"
                        onClick={() => {
                            window.location.reload()
                        }}
                        type="button"
                    >
                        Попробовать снова
                    </button>
                </div>
            </section>
        )
    }


    const saveErrorNotice = saveError
        ? (
            <p
                className="blitz-save-error"
                role="alert"
            >
                {saveError}
            </p>
        )
        : null


    if (!currentCard) {
        return (
            <section className="blitz-trainer">
                {categoryPicker}

                {saveErrorNotice}

                <div className="blitz-complete">
                    <p className="blitz-card-kicker">
                        Проход завершён
                    </p>

                    <h2>
                        Выбранная колода пройдена
                    </h2>

                    <p>
                        Все
                        {' '}
                        {activeCardCount}
                        {' '}
                        карточки выбранных разделов
                        отмечены как известные.
                    </p>

                    <button
                        className="blitz-button blitz-button--primary"
                        onClick={restartDeck}
                        type="button"
                    >
                        Начать заново
                    </button>
                </div>
            </section>
        )
    }


    const swipeClass =
        swipeX < -16
            ? ' blitz-swipe-left'
            : swipeX > 16
                ? ' blitz-swipe-right'
                : ''


    return (
        <section className="blitz-trainer">
            {categoryPicker}

            <div className="blitz-toolbar">
                <div className="blitz-stat">
                    <span>Осталось</span>
                    <strong>
                        {deck.queue.length}
                    </strong>
                </div>

                <div className="blitz-stat">
                    <span>Знаю</span>
                    <strong>
                        {learnedActiveCount}
                    </strong>
                </div>

                <div className="blitz-stat">
                    <span>В колоде</span>
                    <strong>
                        {activeCardCount}
                    </strong>
                </div>

                <div className="blitz-toolbar-actions">
                    <button
                        onClick={
                            reshuffleRemaining
                        }
                        type="button"
                    >
                        Перемешать
                    </button>

                    <button
                        onClick={restartDeck}
                        type="button"
                    >
                        Начать заново
                    </button>
                </div>
            </div>

            {saveErrorNotice}

            <p className="blitz-instructions">
                Клик или пробел — показать формулу.
                На обратной стороне: ← не знаю,
                → знаю. На телефоне можно свайпать.
            </p>

            <article
                aria-label={
                    isAnswerVisible
                        ? 'Формула и ответ'
                        : 'Показать формулу'
                }
                className={
                    'blitz-study-card'
                    + swipeClass
                    + (
                        isDragging
                            ? ' blitz-is-dragging'
                            : ''
                    )
                }
                onClick={handleCardClick}
                onKeyDown={handleCardKeyDown}
                onPointerCancel={(event) => {
                    finishPointer(
                        event,
                        true,
                    )
                }}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={(event) => {
                    finishPointer(
                        event,
                        false,
                    )
                }}
                style={{
                    '--blitz-swipe-x':
                        `${swipeX}px`,
                    '--blitz-swipe-rotation':
                        `${swipeX / 30}deg`,
                } as CSSProperties}
                tabIndex={0}
            >
                {!isAnswerVisible ? (
                    <div className="blitz-question">
                        <p className="blitz-card-kicker">
                            {currentCard.category}
                        </p>

                        <h2>
                            {currentCard.title}
                        </h2>

                        {currentCard.label ? (
                            <p className="blitz-card-target">
                                {currentCard.label}
                            </p>
                        ) : null}

                        <button
                            className="blitz-button blitz-button--primary"
                            onClick={() => {
                                setIsAnswerVisible(true)
                            }}
                            type="button"
                        >
                            Показать формулу
                        </button>
                    </div>
                ) : (
                    <div className="blitz-answer">
                        <header className="blitz-answer-header">
                            <p className="blitz-card-kicker">
                                {currentCard.category}
                            </p>

                            <h2>
                                {currentCard.title}
                            </h2>

                            {currentCard.label ? (
                                <p className="blitz-card-target blitz-card-target--answer">
                                    {currentCard.label}
                                </p>
                            ) : null}
                        </header>

                        <div className="blitz-formula-list">
                            <div className="blitz-formula-panel">
                                <MathFormula
                                    tex={currentCard.tex}
                                />
                            </div>
                        </div>

                        {currentCard.note ? (
                            <p className="blitz-formula-note">
                                {currentCard.note}
                            </p>
                        ) : null}

                        {currentCard.details ? (
                            <ul className="blitz-formula-details">
                                {currentCard.details.map(
                                    (detail) => (
                                        <li key={detail}>
                                            {detail}
                                        </li>
                                    ),
                                )}
                            </ul>
                        ) : null}

                        <div className="blitz-answer-actions">
                            <button
                                className="blitz-button blitz-button--wrong"
                                onClick={() => {
                                    answerCurrent(false)
                                }}
                                type="button"
                            >
                                Не знаю
                            </button>

                            <button
                                className="blitz-button blitz-button--correct"
                                onClick={() => {
                                    answerCurrent(true)
                                }}
                                type="button"
                            >
                                Знаю
                            </button>
                        </div>
                    </div>
                )}
            </article>
        </section>
    )
}


export default BlitzFormulaTrainer
