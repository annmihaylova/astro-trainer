import {
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react'

import {
    getBlitzProgress,
    saveBlitzProgress,
} from '../api/blitzProgress'
import { getAccessToken } from '../auth/tokenStorage'
import { useAuth } from '../auth/useAuth'
import {
    blitzFormulaCategories,
    blitzLevels,
} from '../data/blitzFormulas'
import type {
    BlitzLevel,
} from '../data/blitzFormulas'
import { useFlashcardControls } from '../hooks/useFlashcardControls'
import { useProgressSaveQueue } from '../hooks/useProgressSaveQueue'
import {
    blitzCardIdSet,
    blitzProgressToServerItems,
    blitzStudyCards,
    clearLegacyBlitzStorage,
    getBlitzCardIds,
    loadBlitzCategories,
    loadBlitzLevels,
    readLegacyLearnedCardIds,
    saveBlitzCategories,
    saveBlitzLevels,
    serverItemsToBlitzProgress,
} from '../progress/blitzProgress'
import type {
    BlitzProgressMap,
} from '../progress/blitzProgress'
import { getProgressErrorMessage } from '../progress/progressSync'
import { shuffle } from '../progress/spacedRepetition'
import MathFormula from './MathFormula'
import './BlitzFormulaTrainer.css'


type DeckState = {
    progress: BlitzProgressMap
    queue: string[]
}


const WRONG_CARD_GAP = 4


function deckToServerPayload(
    deck: DeckState,
) {
    return {
        items:
            blitzProgressToServerItems(
                deck.progress,
            ),
        queue: [...deck.queue],
    }
}


function isCardLearned(
    progress: BlitzProgressMap,
    cardId: string,
): boolean {
    return progress[cardId]?.learned ?? false
}


/*
 * Новая очередь: все невыученные карточки
 * выбранных разделов и уровней
 * в случайном порядке.
 */
function buildQueue(
    progress: BlitzProgressMap,
    categories: readonly string[],
    levels: readonly BlitzLevel[],
): string[] {
    return shuffle(
        getBlitzCardIds(
            categories,
            levels,
        ).filter(
            (id) =>
                !isCardLearned(progress, id),
        ),
    )
}


/*
 * Очередь с сервера приводится к текущим
 * разделам и уровням: лишние и выученные
 * карточки убираются, недостающие
 * добавляются в конец.
 */
function normalizeQueue(
    savedQueue: readonly string[],
    progress: BlitzProgressMap,
    categories: readonly string[],
    levels: readonly BlitzLevel[],
): string[] {
    const activeIds =
        getBlitzCardIds(
            categories,
            levels,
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

    const [
        levels,
        setLevels,
    ] = useState<BlitzLevel[]>(
        loadBlitzLevels,
    )

    const [
        selectedLevels,
        setSelectedLevels,
    ] = useState<BlitzLevel[]>(
        () => [...levels],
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

    const {
        saveError,
        setSaveError,
        enqueueSave,
    } = useProgressSaveQueue()

    const isProgressLoading =
        loadResult === null
        || loadResult.userId !== userId

    const loadError =
        isProgressLoading
            ? ''
            : loadResult?.error ?? ''

    const [isAnswerVisible, setIsAnswerVisible] =
        useState(false)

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

    /*
     * Счётчики разделов учитывают выбранные
     * уровни, счётчики уровней — выбранные
     * разделы: числа на кнопках совпадают
     * с тем, что попадёт в колоду.
     */
    const categoryCounts =
        useMemo(
            () => new Map(
                blitzFormulaCategories.map(
                    (category) => [
                        category,
                        blitzStudyCards.filter(
                            (card) =>
                                card.category
                                === category
                                && selectedLevels.includes(
                                    card.level,
                                ),
                        ).length,
                    ]),
            ),
            [selectedLevels],
        )

    const levelCounts =
        useMemo(
            () => new Map(
                blitzLevels.map(
                    (level) => [
                        level.value,
                        blitzStudyCards.filter(
                            (card) =>
                                card.level
                                === level.value
                                && selectedCategories.includes(
                                    card.category,
                                ),
                        ).length,
                    ]),
            ),
            [selectedCategories],
        )


    /*
     * Сохраняет прогресс на сервер. Запросы
     * выстраиваются в цепочку, поэтому
     * порядок PUT сохраняется.
     */
    function persistDeck(
        nextDeck: DeckState,
    ): void {
        const payload =
            deckToServerPayload(nextDeck)

        enqueueSave(
            (token) =>
                saveBlitzProgress(
                    token,
                    payload,
                ),
        )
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
                        loadBlitzLevels(),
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
                    const payload =
                        deckToServerPayload(
                            nextDeck,
                        )

                    enqueueSave(
                        (savedToken) =>
                            saveBlitzProgress(
                                savedToken,
                                payload,
                            ),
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
    }, [
        userId,
        enqueueSave,
        setSaveError,
    ])


    const currentCard =
        !isProgressLoading
        && deck.queue.length > 0
            ? cardsById.get(
                  deck.queue[0],
              ) ?? null
            : null

    const activeCardIds =
        getBlitzCardIds(
            categories,
            levels,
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
        getBlitzCardIds(
            selectedCategories,
            selectedLevels,
        ).length

    /*
     * Пустой выбор (нет разделов, нет уровней
     * или пустое пересечение) не запускается.
     */
    const isSelectionEmpty =
        selectedCardCount === 0

    const allCategoriesSelected =
        selectedCategories.length
        === blitzFormulaCategories.length


    function commitDeck(
        nextDeck: DeckState,
    ) {
        setDeck(nextDeck)
        persistDeck(nextDeck)
        setIsAnswerVisible(false)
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
                + 'карточек выбранной колоды? '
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
                levels,
            ),
        })
    }


    function startSelectedDeck() {
        if (isSelectionEmpty) {
            return
        }

        const nextCategories =
            blitzFormulaCategories.filter(
                (category) =>
                    selectedCategories.includes(
                        category,
                    ),
            )

        const nextLevels =
            blitzLevels
                .map(
                    (level) => level.value,
                )
                .filter(
                    (level) =>
                        selectedLevels.includes(
                            level,
                        ),
                )

        setCategories(nextCategories)
        saveBlitzCategories(nextCategories)

        setLevels(nextLevels)
        saveBlitzLevels(nextLevels)

        commitDeck({
            ...deck,
            queue: buildQueue(
                deck.progress,
                nextCategories,
                nextLevels,
            ),
        })
    }


    function toggleSelectedLevel(
        level: BlitzLevel,
    ) {
        setSelectedLevels(
            (current) =>
                current.includes(level)
                    ? current.filter(
                        (item) =>
                            item !== level,
                    )
                    : [
                        ...current,
                        level,
                    ],
        )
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


    const cardRef =
        useRef<HTMLElement | null>(null)

    const controls = useFlashcardControls({
        cardRef,
        cardClassName:
            'blitz-study-card',
        classPrefix: 'blitz',
        canReveal:
            currentCard !== null
            && !isAnswerVisible,
        canAnswer:
            currentCard !== null
            && isAnswerVisible,
        onReveal: () => {
            setIsAnswerVisible(true)
        },
        onAnswer: answerCurrent,
        keyboardScope: 'card',
    })


    const categoryPicker = (
        <section className="blitz-deck-picker">
            <div className="blitz-deck-picker-header">
                <div>
                    <p className="blitz-card-kicker">
                        Выбор колоды
                    </p>

                    <h3>
                        Что учить?
                    </h3>
                </div>

                <div className="blitz-deck-picker-meta">
                    <strong>
                        {selectedCardCount}
                    </strong>
                    <span>карточек выбрано</span>
                </div>
            </div>

            <p
                className="blitz-deck-picker-label"
                id="blitz-level-options-label"
            >
                Уровень
            </p>

            <div
                aria-labelledby="blitz-level-options-label"
                className="blitz-category-options blitz-level-options"
                role="group"
            >
                {blitzLevels.map(
                    (level) => {
                        const selected =
                            selectedLevels.includes(
                                level.value,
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
                                key={level.value}
                                onClick={() => {
                                    toggleSelectedLevel(
                                        level.value,
                                    )
                                }}
                                type="button"
                            >
                                <span className="blitz-level-option-text">
                                    {level.label}

                                    <small>
                                        {level.hint}
                                    </small>
                                </span>

                                <strong>
                                    {
                                        levelCounts.get(
                                            level.value,
                                        ) ?? 0
                                    }
                                </strong>
                            </button>
                        )
                    },
                )}
            </div>

            <p
                className="blitz-deck-picker-label"
                id="blitz-category-options-label"
            >
                Разделы
            </p>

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
                aria-labelledby="blitz-category-options-label"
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
                className="btn btn--primary blitz-button blitz-button--primary blitz-start-selection"
                disabled={isSelectionEmpty}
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
                        className="btn blitz-button"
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
                        карточки выбранной колоды
                        отмечены как известные.
                    </p>

                    <button
                        className="btn btn--primary blitz-button blitz-button--primary"
                        onClick={restartDeck}
                        type="button"
                    >
                        Начать заново
                    </button>
                </div>
            </section>
        )
    }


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
                        className="btn"
                        onClick={
                            reshuffleRemaining
                        }
                        type="button"
                    >
                        Перемешать
                    </button>

                    <button
                        className="btn"
                        onClick={restartDeck}
                        type="button"
                    >
                        Начать заново
                    </button>
                </div>
            </div>

            {saveErrorNotice}

            <p className="blitz-instructions">
                <span>
                    <kbd>Пробел</kbd>
                    {' '}или клик — показать формулу
                </span>

                <span>
                    <kbd>←</kbd>
                    не знаю
                </span>

                <span>
                    <kbd>→</kbd>
                    знаю
                </span>

                <span>
                    на телефоне — свайп
                </span>
            </p>

            <article
                aria-label={
                    isAnswerVisible
                        ? 'Формула и ответ'
                        : 'Показать формулу'
                }
                ref={cardRef}
                {...controls.cardProps}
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
                                <span>Какая формула:</span>
                                {' '}
                                {currentCard.label}
                            </p>
                        ) : null}

                        <button
                            className="btn btn--primary blitz-button blitz-button--primary"
                            onClick={controls.reveal}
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
                                    <span>Какая формула:</span>
                                    {' '}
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
                                className="btn btn--danger blitz-button blitz-button--wrong"
                                onClick={() => {
                                    controls.answer(false)
                                }}
                                type="button"
                            >
                                Не знаю
                            </button>

                            <button
                                className="btn btn--success blitz-button blitz-button--correct"
                                onClick={() => {
                                    controls.answer(true)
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
