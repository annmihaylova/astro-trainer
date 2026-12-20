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
    blitzProgressToServerItems,
    blitzStudyCards,
    clearLegacyBlitzStorage,
    getBlitzCardIds,
    localizeBlitzStudyCard,
    loadBlitzCategories,
    loadBlitzLevels,
    saveBlitzCategories,
    saveBlitzLevels,
    serverItemsToBlitzProgress,
} from '../progress/blitzProgress'
import {
    applyBlitzAnswer,
    BLITZ_REQUIRED_STREAK,
    buildBlitzQueue,
    clearBlitzProgress,
    getNextBlitzCheck,
    isBlitzCardLearned,
} from '../progress/blitzRepetition'
import type {
    BlitzCheckState,
    BlitzDeckState,
    BlitzProgressMap,
} from '../progress/blitzRepetition'
import { getProgressErrorMessage } from '../progress/progressSync'
import {
    restoreQueue,
    shuffle,
} from '../progress/spacedRepetition'
import { useLanguage } from '../i18n/language'
import {
    blitzCategoryName,
    useBlitzLevels,
} from '../i18n/localizedData'
import {
    currentText,
    defineText,
    plural,
    useText,
} from '../i18n/text'
import MathFormula from './MathFormula'
import './BlitzFormulaTrainer.css'


const text = defineText({
    ru: {
        noAccount: 'Не удалось определить аккаунт.',
        signIn: 'Необходимо войти в аккаунт.',
        confirmRestart: 'Обнулить прогресс всех карточек '
            + 'выбранной колоды? '
            + 'В профиле они станут не начатыми.',
        deckChoice: 'Выбор колоды',
        whatToLearn: 'Что учить?',
        cardsSelected: (count: number) =>
            plural('ru', count, {
                one: 'карточка выбрана',
                few: 'карточки выбрано',
                many: 'карточек выбрано',
            }),
        level: 'Уровень',
        sections: 'Разделы',
        allSections: 'Все разделы',
        clearAll: 'Снять всё',
        startDeck: 'Начать выбранную колоду',
        syncKicker: 'Синхронизация',
        loadingTitle: 'Загружаем прогресс',
        loadingText: 'Получаем отметки карточек из вашего аккаунта.',
        syncErrorKicker: 'Ошибка синхронизации',
        loadErrorTitle: 'Не удалось загрузить прогресс',
        retry: 'Попробовать снова',
        emptyTitle: 'В колоде нет карточек',
        emptyText: 'Выберите другие разделы или уровни.',
        checkStatus: 'Проверка выученной формулы',
        newStatus: 'Новая формула',
        streak: (streak: number, required: number) =>
            `Серия ${streak} из ${required}`,
        remaining: 'Осталось',
        learned: 'Выучено',
        inDeck: 'В колоде',
        shuffle: 'Перемешать',
        restart: 'Начать заново',
        allLearned: 'Все формулы колоды выучены, '
            + 'дальше идут проверки: после '
            + 'ответа «Не знаю» формула '
            + 'вернётся в очередь.',
        spaceKey: 'Пробел',
        revealHint: ' или клик — показать формулу',
        dontKnowHint: 'не знаю',
        knowHint: 'знаю',
        swipeHint: 'на телефоне — свайп',
        cardAnswerLabel: 'Формула и ответ',
        reveal: 'Показать формулу',
        whichFormula: 'Какая формула:',
        dontKnow: 'Не знаю',
        know: 'Знаю',
    },
    en: {
        noAccount: 'Could not identify your account.',
        signIn: 'Please sign in.',
        confirmRestart: 'Reset progress for all cards '
            + 'in the selected deck? '
            + 'Your profile will show them as not started.',
        deckChoice: 'Deck',
        whatToLearn: 'What to learn?',
        cardsSelected: (count: number) =>
            plural('en', count, {
                one: 'card selected',
                many: 'cards selected',
            }),
        level: 'Level',
        sections: 'Sections',
        allSections: 'All sections',
        clearAll: 'Clear all',
        startDeck: 'Start the selected deck',
        syncKicker: 'Syncing',
        loadingTitle: 'Loading progress',
        loadingText: 'Getting your card marks from your account.',
        syncErrorKicker: 'Sync error',
        loadErrorTitle: 'Could not load progress',
        retry: 'Try again',
        emptyTitle: 'The deck is empty',
        emptyText: 'Choose other sections or levels.',
        checkStatus: 'Checking a learned formula',
        newStatus: 'New formula',
        streak: (streak: number, required: number) =>
            `Streak ${streak} of ${required}`,
        remaining: 'Left',
        learned: 'Learned',
        inDeck: 'In deck',
        shuffle: 'Shuffle',
        restart: 'Start over',
        allLearned: 'You have learned every formula in the deck. '
            + 'Now come the checks: if you answer “Don’t know”, '
            + 'the formula goes back into the queue.',
        spaceKey: 'Space',
        revealHint: ' or click to show the formula',
        dontKnowHint: 'don’t know',
        knowHint: 'know',
        swipeHint: 'swipe on a phone',
        cardAnswerLabel: 'Formula and answer',
        reveal: 'Show formula',
        whichFormula: 'Which formula:',
        dontKnow: 'Don’t know',
        know: 'Know',
    },
})


/*
 * Тренажёр формул блица.
 *
 * Формула выучена после 8 «знаю» подряд,
 * выученные иногда возвращаются на проверку.
 * Все правила — в progress/blitzRepetition.ts.
 */


function deckToServerPayload(
    deck: BlitzDeckState,
) {
    return {
        items:
            blitzProgressToServerItems(
                deck.progress,
            ),
        queue: [...deck.queue],
    }
}


/*
 * Невыученные карточки выбранных
 * разделов и уровней.
 */
function getUnlearnedCardIds(
    progress: BlitzProgressMap,
    categories: readonly string[],
    levels: readonly BlitzLevel[],
): string[] {
    return getBlitzCardIds(
        categories,
        levels,
    ).filter(
        (id) =>
            !isBlitzCardLearned(progress, id),
    )
}


function BlitzFormulaTrainer() {
    const t = useText(text)
    const language = useLanguage()
    const levelOptions = useBlitzLevels()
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
        useState<BlitzDeckState>({
            progress: {},
            queue: [],
        })

    const [check, setCheck] =
        useState<BlitzCheckState>({
            cardId: null,
            cardsSinceCheck: 0,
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
                        localizeBlitzStudyCard(
                            card,
                            language,
                        ),
                    ]),
            ),
            [language],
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
        nextDeck: BlitzDeckState,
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
                    currentText(text).noAccount,
                )

                return
            }

            const token =
                getAccessToken()

            if (!token) {
                finishLoading(
                    currentText(text).signIn,
                )

                return
            }

            try {
                const serverProgress =
                    await getBlitzProgress(
                        token,
                    )

                const progress =
                    serverItemsToBlitzProgress(
                        serverProgress.items,
                    )

                const savedCategories =
                    loadBlitzCategories()

                const savedLevels =
                    loadBlitzLevels()

                const nextDeck: BlitzDeckState = {
                    progress,
                    queue: restoreQueue(
                        getUnlearnedCardIds(
                            progress,
                            savedCategories,
                            savedLevels,
                        ),
                        serverProgress.queue,
                    ),
                }

                if (!isActive) {
                    return
                }

                setDeck(nextDeck)

                setCheck(
                    getNextBlitzCheck(
                        nextDeck,
                        getBlitzCardIds(
                            savedCategories,
                            savedLevels,
                        ),
                        0,
                        null,
                    ),
                )

                setIsAnswerVisible(false)
                finishLoading('')

                if (
                    !serverProgress
                        .has_saved_progress
                ) {
                    /*
                     * Старые локальные ключи с отметками
                     * «знаю» больше не нужны: удаляем их
                     * после первого сохранения.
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


    /*
     * Проверка выученной формулы показывается
     * вместо первой карточки очереди.
     */
    const currentCardId =
        check.cardId
        ?? deck.queue[0]

    const currentCard =
        !isProgressLoading
        && currentCardId !== undefined
            ? cardsById.get(
                  currentCardId,
              ) ?? null
            : null

    const isCheck =
        check.cardId !== null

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
                isBlitzCardLearned(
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
        nextDeck: BlitzDeckState,
        nextCheck: BlitzCheckState,
    ) {
        setDeck(nextDeck)
        setCheck(nextCheck)
        persistDeck(nextDeck)
        setIsAnswerVisible(false)
    }


    function answerCurrent(
        knowsFormula: boolean,
    ) {
        if (!currentCard) {
            return
        }

        const nextDeck =
            applyBlitzAnswer(
                deck,
                currentCard.id,
                knowsFormula,
            )

        commitDeck(
            nextDeck,
            getNextBlitzCheck(
                nextDeck,
                activeCardIds,
                isCheck
                    ? 0
                    : check.cardsSinceCheck + 1,
                currentCard.id,
            ),
        )
    }


    /*
     * Если сейчас показана проверка, она
     * уступает место первой карточке
     * перемешанной очереди.
     */
    function reshuffleRemaining() {
        commitDeck(
            {
                ...deck,
                queue: buildBlitzQueue(
                    deck.queue,
                    deck.progress,
                ),
            },
            {
                ...check,
                cardId: null,
            },
        )
    }


    function restartDeck() {
        const shouldRestart =
            window.confirm(
                t.confirmRestart,
            )

        if (!shouldRestart) {
            return
        }

        commitDeck(
            {
                progress: clearBlitzProgress(
                    deck.progress,
                    activeCardIds,
                ),
                queue: shuffle(activeCardIds),
            },
            {
                cardId: null,
                cardsSinceCheck: 0,
            },
        )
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

        const nextDeck: BlitzDeckState = {
            ...deck,
            queue: buildBlitzQueue(
                getUnlearnedCardIds(
                    deck.progress,
                    nextCategories,
                    nextLevels,
                ),
                deck.progress,
            ),
        }

        commitDeck(
            nextDeck,
            getNextBlitzCheck(
                nextDeck,
                getBlitzCardIds(
                    nextCategories,
                    nextLevels,
                ),
                0,
                null,
            ),
        )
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
                        {t.deckChoice}
                    </p>

                    <h3>
                        {t.whatToLearn}
                    </h3>
                </div>

                <div className="blitz-deck-picker-meta">
                    <strong>
                        {selectedCardCount}
                    </strong>
                    <span>{t.cardsSelected(selectedCardCount)}</span>
                </div>
            </div>

            <p
                className="blitz-deck-picker-label"
                id="blitz-level-options-label"
            >
                {t.level}
            </p>

            <div
                aria-labelledby="blitz-level-options-label"
                className="blitz-category-options blitz-level-options"
                role="group"
            >
                {levelOptions.map(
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
                {t.sections}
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
                    {t.allSections}
                </button>

                <button
                    className="blitz-filter-control"
                    onClick={() => {
                        setSelectedCategories([])
                    }}
                    type="button"
                >
                    {t.clearAll}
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
                                    {blitzCategoryName(category, language)}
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
                {t.startDeck}
            </button>
        </section>
    )


    if (isProgressLoading) {
        return (
            <section className="blitz-trainer">
                <div className="blitz-complete">
                    <p className="blitz-card-kicker">
                        {t.syncKicker}
                    </p>

                    <h2>
                        {t.loadingTitle}
                    </h2>

                    <p>
                        {t.loadingText}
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
                        {t.syncErrorKicker}
                    </p>

                    <h2>
                        {t.loadErrorTitle}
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
                        {t.retry}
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


    /*
     * Обычно колода не заканчивается: когда
     * всё выучено, идут проверки. Сюда попадаем,
     * только если в выборе совсем нет карточек.
     */
    if (!currentCard) {
        return (
            <section className="blitz-trainer">
                {categoryPicker}

                {saveErrorNotice}

                <div className="blitz-complete">
                    <h2>
                        {t.emptyTitle}
                    </h2>

                    <p>
                        {t.emptyText}
                    </p>
                </div>
            </section>
        )
    }


    const currentStreak =
        deck.progress[currentCard.id]
            ?.streak ?? 0

    const isNewCard =
        currentCard !== null
        && !(currentCard.id in deck.progress)

    const cardStatus = (
        <p className="blitz-card-status">
            {isCheck
                ? t.checkStatus
                : isNewCard
                    ? t.newStatus
                    : t.streak(
                        currentStreak,
                        BLITZ_REQUIRED_STREAK,
                    )}
        </p>
    )


    return (
        <section className="blitz-trainer">
            {categoryPicker}

            <div className="blitz-toolbar">
                <div className="blitz-stat">
                    <span>{t.remaining}</span>
                    <strong>
                        {deck.queue.length}
                    </strong>
                </div>

                <div className="blitz-stat">
                    <span>{t.learned}</span>
                    <strong>
                        {learnedActiveCount}
                    </strong>
                </div>

                <div className="blitz-stat">
                    <span>{t.inDeck}</span>
                    <strong>
                        {activeCardCount}
                    </strong>
                </div>

                <div className="blitz-toolbar-actions">
                    <button
                        className="btn"
                        disabled={
                            deck.queue.length === 0
                        }
                        onClick={
                            reshuffleRemaining
                        }
                        type="button"
                    >
                        {t.shuffle}
                    </button>

                    <button
                        className="btn"
                        onClick={restartDeck}
                        type="button"
                    >
                        {t.restart}
                    </button>
                </div>
            </div>

            {saveErrorNotice}

            {deck.queue.length === 0 ? (
                <p className="blitz-deck-learned">
                    {t.allLearned}
                </p>
            ) : null}

            <p className="blitz-instructions">
                <span>
                    <kbd>{t.spaceKey}</kbd>
                    {t.revealHint}
                </span>

                <span>
                    <kbd>←</kbd>
                    {t.dontKnowHint}
                </span>

                <span>
                    <kbd>→</kbd>
                    {t.knowHint}
                </span>

                <span>
                    {t.swipeHint}
                </span>
            </p>

            <article
                aria-label={
                    isAnswerVisible
                        ? t.cardAnswerLabel
                        : t.reveal
                }
                ref={cardRef}
                {...controls.cardProps}
            >
                {!isAnswerVisible ? (
                    <div className="blitz-question">
                        <p className="blitz-card-kicker">
                            {blitzCategoryName(currentCard.category, language)}
                        </p>

                        {cardStatus}

                        <h2>
                            {currentCard.title}
                        </h2>

                        {currentCard.label ? (
                            <p className="blitz-card-target">
                                <span>{t.whichFormula}</span>
                                {' '}
                                {currentCard.label}
                            </p>
                        ) : null}

                        <button
                            className="btn btn--primary blitz-button blitz-button--primary"
                            onClick={controls.reveal}
                            type="button"
                        >
                            {t.reveal}
                        </button>
                    </div>
                ) : (
                    <div className="blitz-answer">
                        <header className="blitz-answer-header">
                            <p className="blitz-card-kicker">
                                {blitzCategoryName(currentCard.category, language)}
                            </p>

                            {cardStatus}

                            <h2>
                                {currentCard.title}
                            </h2>

                            {currentCard.label ? (
                                <p className="blitz-card-target blitz-card-target--answer">
                                    <span>{t.whichFormula}</span>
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
                                {t.dontKnow}
                            </button>

                            <button
                                className="btn btn--success blitz-button blitz-button--correct"
                                onClick={() => {
                                    controls.answer(true)
                                }}
                                type="button"
                            >
                                {t.know}
                            </button>
                        </div>
                    </div>
                )}
            </article>
        </section>
    )
}


export default BlitzFormulaTrainer
