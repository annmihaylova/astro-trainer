import {
    useEffect,
    useRef,
    useState,
} from 'react'

import {
    clearStarsProgress,
    getStarsProgress,
    saveStarsProgress,
} from '../api/starsProgress'
import type {
    StarsProgressRead,
    StarsStudyMode,
} from '../api/starsProgress'
import { useAuth } from '../auth/useAuth'
import { getAccessToken } from '../auth/tokenStorage'
import {
    mainStars,
    stars,
} from '../data/stars'
import { useFlashcardControls } from '../hooks/useFlashcardControls'
import { useProgressSaveQueue } from '../hooks/useProgressSaveQueue'
import { useTouchLayout } from '../hooks/useTouchLayout'
import { useLanguage } from '../i18n/language'
import { starName } from '../i18n/localizedData'
import {
    currentText,
    defineText,
    plural,
    useText,
} from '../i18n/text'
import {
    createRequestDeduper,
    getAssetUrl,
    getProgressErrorMessage,
    preloadImages,
} from '../progress/progressSync'
import {
    applyTwoSidedAnswer,
    buildQueue,
    clearProgress,
    getAnsweredProgress,
    getNextCheck,
    isCardLearned,
    migrateLegacyDirections,
    progressMapToServerItems,
    REQUIRED_STREAK,
    restoreQueue,
    serverItemsToProgressMap,
    shuffle,
} from '../progress/spacedRepetition'
import type {
    CheckState,
    DeckState,
    ItemProgress,
    ProgressMap,
    PromptKind,
} from '../progress/spacedRepetition'
import './StarsTrainer.css'


type LegacyCardProgress = {
    streak: number
    correctAnswers: number
    wrongAnswers: number
    learned: boolean
}


type LegacyProgressMap = Record<
    string,
    LegacyCardProgress
>


const LEGACY_PROGRESS_STORAGE_KEY =
    'astro-trainer:stars-progress:v1'

const MODE_STORAGE_KEY =
    'astro-trainer:stars-mode:v1'


const text = defineText({
    ru: {
        accountUnknown: 'Не удалось определить аккаунт.',
        signInRequired: 'Необходимо войти в аккаунт.',
        resetMain: (count: number) =>
            `Сбросить прогресс по ${count} основным звёздам?`
            + ' Их прогресс также исчезнет в полной колоде.',
        resetAll: (count: number) =>
            `Сбросить прогресс по всем ${count} звёздам?`,
        deckChoice: 'Выбор колоды',
        modeKicker: 'Режим повторения',
        modeQuestion: 'Какие звёзды изучать?',
        mainOnly: 'Только основные',
        starCount: (count: number) =>
            `${count} ${plural('ru', count, {
                one: 'звезда',
                few: 'звезды',
                many: 'звёзд',
            })}`,
        sharedProgress: 'общий прогресс',
        fullDeck: 'Вся колода',
        includesMain: 'включает основные',
        syncKicker: 'Синхронизация',
        loadingTitle: 'Загружаем прогресс',
        loadingBody: 'Получаем звёзды и очередь из вашего аккаунта.',
        syncError: 'Ошибка синхронизации',
        loadFailed: 'Не удалось загрузить прогресс',
        retry: 'Попробовать снова',
        saveError: 'Ошибка сохранения:',
        allLearned:
            'Все звёзды колоды выучены, дальше идут'
            + ' проверки: после ответа «Не знаю» звезда'
            + ' вернётся в очередь.',
        checkStatus: 'Проверка выученной звезды',
        newStatus: 'Новая звезда',
        inQueue: 'В очереди',
        learnedStars: 'Выучено звёзд',
        currentStreak: 'Серия текущей',
        shuffle: 'Перемешать',
        resetProgress: 'Сбросить прогресс',
        promptName: 'Название → обозначение и положение',
        promptPosition: 'Положение → обозначение и название',
        whichStar: 'Как называется эта звезда?',
        showAnswer: 'Показать ответ',
        positionPromptAlt: 'Положение звезды на карте неба',
        answer: 'Ответ',
        mainBadge: 'Основная',
        otherBadge: 'Дополнительная',
        positionCaption: 'Положение на карте неба',
        positionAlt: (name: string) =>
            `Положение звезды ${name} на карте неба`,
        nameLabel: 'Название',
        designationLabel: 'Обозначение',
        dontKnow: 'Не знаю',
        dontKnowHint: 'Серия обнулится, направление останется',
        know: 'Знаю',
        failedCheckHint: (streak: number, required: number) =>
            `Серия станет ${streak}/${required}, направление останется`,
        staysLearnedHint: 'Звезда останется выученной',
        knowHint: (streak: number, required: number) =>
            `Серия станет ${streak}/${required}, направление сменится`,
        sourceNote: (total: number, main: number) =>
            `В колоду вошли ${total} звёзд из выгруженной выборки`
            + ` тестов astroedu. Основные ${main} звёзд входят`
            + ' в полную колоду, поэтому их прогресс общий'
            + ' для обоих режимов.',
    },
    en: {
        accountUnknown: 'Could not identify your account.',
        signInRequired: 'You need to sign in.',
        resetMain: (count: number) =>
            `Reset progress for the ${count} main stars?`
            + ' Their progress in the full deck will be reset too.',
        resetAll: (count: number) =>
            `Reset progress for all ${count} stars?`,
        deckChoice: 'Choose a deck',
        modeKicker: 'Review mode',
        modeQuestion: 'Which stars do you want to study?',
        mainOnly: 'Main stars only',
        starCount: (count: number) =>
            `${count} ${plural('en', count, {
                one: 'star',
                many: 'stars',
            })}`,
        sharedProgress: 'shared progress',
        fullDeck: 'Full deck',
        includesMain: 'includes the main stars',
        syncKicker: 'Syncing',
        loadingTitle: 'Loading your progress',
        loadingBody: 'Fetching your stars and queue from your account.',
        syncError: 'Sync error',
        loadFailed: 'Could not load your progress',
        retry: 'Try again',
        saveError: 'Could not save progress:',
        allLearned:
            'You have learned every star in the deck.'
            + ' Now come the checks: if you answer'
            + ' “I don\'t know”, the star goes back'
            + ' into the queue.',
        checkStatus: 'Checking a learned star',
        newStatus: 'New star',
        inQueue: 'In queue',
        learnedStars: 'Stars learned',
        currentStreak: 'Current streak',
        shuffle: 'Shuffle',
        resetProgress: 'Reset progress',
        promptName: 'Name → designation and position',
        promptPosition: 'Position → designation and name',
        whichStar: 'Which star is this?',
        showAnswer: 'Show answer',
        positionPromptAlt: 'Position of the star on the sky map',
        answer: 'Answer',
        mainBadge: 'Main',
        otherBadge: 'Additional',
        positionCaption: 'Position on the sky map',
        positionAlt: (name: string) =>
            `Position of ${name} on the sky map`,
        nameLabel: 'Name',
        designationLabel: 'Designation',
        dontKnow: 'I don\'t know',
        dontKnowHint: 'The streak resets, the direction stays',
        know: 'I know',
        failedCheckHint: (streak: number, required: number) =>
            `The streak becomes ${streak}/${required}, the direction stays`,
        staysLearnedHint: 'The star stays learned',
        knowHint: (streak: number, required: number) =>
            `The streak becomes ${streak}/${required}, the direction switches`,
        sourceNote: (total: number, main: number) =>
            `The deck has ${total} stars taken from the exported set`
            + ` of astroedu tests. The ${main} main stars are part`
            + ' of the full deck, so their progress is shared'
            + ' between both modes.',
    },
})


const starsById = new Map(
    stars.map((star) => [
        star.id,
        star,
    ]),
)


const starOrderById = new Map(
    stars.map((star, index) => [
        star.id,
        index,
    ]),
)


const starIdsByMode:
    Record<
        StarsStudyMode,
        readonly string[]
    > = {
        main: mainStars.map(
            (star) => star.id,
        ),
        all: stars.map(
            (star) => star.id,
        ),
    }


function getDefaultPromptKind(
    starId: string,
): PromptKind {
    const starOrder =
        starOrderById.get(starId) ?? 0

    return starOrder % 2 === 0
        ? 'name'
        : 'position'
}


function getStarOrder(
    starId: string,
): number {
    return (
        starOrderById.get(starId)
        ?? Number.MAX_SAFE_INTEGER
    )
}


function loadStudyMode():
    StarsStudyMode {
    try {
        const savedMode =
            localStorage.getItem(
                MODE_STORAGE_KEY,
            )

        return savedMode === 'all'
            ? 'all'
            : 'main'
    } catch {
        return 'main'
    }
}


function loadLegacyProgress():
    LegacyProgressMap {
    try {
        const savedProgress =
            localStorage.getItem(
                LEGACY_PROGRESS_STORAGE_KEY,
            )

        if (!savedProgress) {
            return {}
        }

        return JSON.parse(
            savedProgress,
        ) as LegacyProgressMap
    } catch {
        return {}
    }
}


function migrateLegacyProgress(
    legacyProgress: LegacyProgressMap,
): ProgressMap {
    const migratedProgress:
        ProgressMap = {}

    for (const star of stars) {
        const starProgress =
            migrateLegacyDirections(
                legacyProgress[
                    `${star.id}-name`
                ],
                legacyProgress[
                    `${star.id}-position`
                ],
                getDefaultPromptKind(
                    star.id,
                ),
            )

        if (starProgress) {
            migratedProgress[star.id] =
                starProgress
        }
    }

    return migratedProgress
}


function getUnlearnedStarIds(
    mode: StarsStudyMode,
    progress: ProgressMap,
): string[] {
    return starIdsByMode[mode].filter(
        (id) => !isCardLearned(progress, id),
    )
}


function restoreServerQueue(
    mode: StarsStudyMode,
    progress: ProgressMap,
    savedQueue: readonly string[],
): string[] {
    return restoreQueue(
        getUnlearnedStarIds(
            mode,
            progress,
        ),
        savedQueue,
    )
}


function arraysAreEqual(
    first: readonly string[],
    second: readonly string[],
): boolean {
    return (
        first.length === second.length
        && first.every(
            (value, index) =>
                value === second[index],
        )
    )
}


function removeLegacyLocalProgress():
    void {
    localStorage.removeItem(
        LEGACY_PROGRESS_STORAGE_KEY,
    )
}


const dedupeInitialization =
    createRequestDeduper<StarsProgressRead>()


function initializeStarsProgress(
    token: string,
    mode: StarsStudyMode,
): Promise<StarsProgressRead> {
    return dedupeInitialization(
        `${token}:${mode}`,
        async () => {
            const serverProgress =
                await getStarsProgress(
                    token,
                    mode,
                )

            if (
                !serverProgress
                    .has_saved_progress
            ) {
                const localProgress =
                    migrateLegacyProgress(
                        loadLegacyProgress(),
                    )

                const localQueue =
                    buildQueue(
                        getUnlearnedStarIds(
                            mode,
                            localProgress,
                        ),
                        localProgress,
                    )

                const migratedProgress =
                    await saveStarsProgress(
                        token,
                        mode,
                        {
                            items:
                                progressMapToServerItems(
                                    localProgress,
                                    getStarOrder,
                                ),

                            queue:
                                localQueue,
                        },
                    )

                removeLegacyLocalProgress()

                return migratedProgress
            }

            removeLegacyLocalProgress()

            const progress =
                serverItemsToProgressMap(
                    serverProgress.items,
                )

            const restoredQueue =
                restoreServerQueue(
                    mode,
                    progress,
                    serverProgress.queue,
                )

            if (
                arraysAreEqual(
                    restoredQueue,
                    serverProgress.queue,
                )
            ) {
                return serverProgress
            }

            return saveStarsProgress(
                token,
                mode,
                {
                    items:
                        serverProgress.items,

                    queue:
                        restoredQueue,
                },
            )
        },
    )
}


function getStarImageUrls(
    starId: string | undefined,
): string[] {
    const star =
        starId === undefined
            ? undefined
            : starsById.get(starId)

    return star
        ? [getAssetUrl(star.image)]
        : []
}


function StarsTrainer() {
    const { user } = useAuth()

    const userId =
        user?.id ?? null

    const isTouchLayout =
        useTouchLayout()

    const language = useLanguage()

    const t = useText(text)

    const [
        studyMode,
        setStudyMode,
    ] = useState<StarsStudyMode>(
        () => loadStudyMode(),
    )

    const [deck, setDeck] =
        useState<DeckState<ItemProgress>>({
            progress: {},
            queue: [],
        })

    const [check, setCheck] =
        useState<CheckState>({
            cardId: null,
            cardsSinceCheck: 0,
        })

    const [
        isAnswerVisible,
        setIsAnswerVisible,
    ] = useState(false)

    /*
     * Результат загрузки привязан к паре
     * «аккаунт + режим»: пока для текущей
     * пары результата нет, прогресс
     * считается загружающимся.
     */
    const [
        loadResult,
        setLoadResult,
    ] = useState<{
        key: string
        error: string
    } | null>(null)

    /*
     * Ожидание смены режима или сброса.
     */
    const [
        isBusy,
        setIsBusy,
    ] = useState(false)

    const loadKey =
        `${userId}:${studyMode}`

    const isProgressLoading =
        isBusy
        || loadResult?.key !== loadKey

    const loadError =
        loadResult?.key === loadKey
            ? loadResult.error
            : ''

    const {
        saveError,
        setSaveError,
        enqueueSave,
        waitForPendingSaves,
        isMountedRef,
    } = useProgressSaveQueue()


    useEffect(() => {
        try {
            localStorage.setItem(
                MODE_STORAGE_KEY,
                studyMode,
            )
        } catch {
            // Режим просто не сохранится
            // между открытиями страницы.
        }
    }, [studyMode])


    useEffect(() => {
        let isActive = true

        const key =
            `${userId}:${studyMode}`

        function finishLoading(
            error: string,
        ) {
            if (!isActive) {
                return
            }

            setLoadResult({
                key,
                error,
            })

            setSaveError('')
        }

        async function loadAccountProgress() {
            if (userId === null) {
                finishLoading(
                    currentText(text).accountUnknown,
                )

                return
            }

            const token =
                getAccessToken()

            if (!token) {
                finishLoading(
                    currentText(text).signInRequired,
                )

                return
            }

            try {
                const serverProgress =
                    await initializeStarsProgress(
                        token,
                        studyMode,
                    )

                const restoredProgress =
                    serverItemsToProgressMap(
                        serverProgress.items,
                    )

                const restoredDeck = {
                    progress: restoredProgress,
                    queue: restoreServerQueue(
                        studyMode,
                        restoredProgress,
                        serverProgress.queue,
                    ),
                }

                if (!isActive) {
                    return
                }

                setDeck(restoredDeck)

                setCheck(
                    getNextCheck(
                        restoredDeck,
                        starIdsByMode[studyMode],
                        0,
                        null,
                    ),
                )

                setIsAnswerVisible(false)

                finishLoading('')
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
        studyMode,
        setSaveError,
    ])


    const activeStarIds =
        starIdsByMode[studyMode]

    /*
     * Проверка выученной звезды показывается
     * вместо первой карточки очереди.
     */
    const currentStarId =
        check.cardId
        ?? deck.queue[0]

    const currentStar =
        currentStarId === undefined
            ? undefined
            : starsById.get(
                  currentStarId,
              )

    const isCheck =
        check.cardId !== null

    /*
     * undefined — на карточку
     * ещё не отвечали.
     */
    const currentProgress:
        ItemProgress | undefined =
            currentStarId === undefined
                ? undefined
                : deck.progress[currentStarId]

    const currentPromptKind =
        currentStar
            ? (
                  currentProgress?.nextPromptKind
                  ?? getDefaultPromptKind(
                      currentStar.id,
                  )
              )
            : undefined

    const learnedStarsCount =
        activeStarIds.filter(
            (id) =>
                isCardLearned(
                    deck.progress,
                    id,
                ),
        ).length

    const hasCurrentCard =
        !isProgressLoading
        && !loadError
        && currentStar !== undefined


    /*
     * Картинки текущей карточки и следующей
     * в очереди загружаются заранее.
     */
    const preloadKey = [
        ...getStarImageUrls(currentStarId),
        ...getStarImageUrls(
            deck.queue[isCheck ? 0 : 1],
        ),
    ].join('\n')


    useEffect(() => {
        if (preloadKey) {
            preloadImages(
                preloadKey.split('\n'),
            )
        }
    }, [preloadKey])


    function persistState(
        mode: StarsStudyMode,
        nextDeck: DeckState<ItemProgress>,
    ): void {
        const payload = {
            items:
                progressMapToServerItems(
                    nextDeck.progress,
                    getStarOrder,
                ),

            queue: nextDeck.queue,
        }

        enqueueSave(
            (token) =>
                saveStarsProgress(
                    token,
                    mode,
                    payload,
                ),
        )
    }


    async function changeStudyMode(
        nextMode: StarsStudyMode,
    ): Promise<void> {
        if (
            nextMode === studyMode
            || isProgressLoading
        ) {
            return
        }

        setIsBusy(true)
        setIsAnswerVisible(false)

        await waitForPendingSaves()

        if (isMountedRef.current) {
            setStudyMode(nextMode)
            setIsBusy(false)
        }
    }


    function answerCurrentStar(
        knowsAnswer: boolean,
    ): void {
        if (
            !currentStar
            || !currentPromptKind
            || isProgressLoading
        ) {
            return
        }

        const nextDeck =
            applyTwoSidedAnswer(
                deck,
                currentStar.id,
                currentPromptKind,
                knowsAnswer,
            )

        setDeck(nextDeck)

        setCheck(
            getNextCheck(
                nextDeck,
                activeStarIds,
                isCheck
                    ? 0
                    : check.cardsSinceCheck + 1,
                currentStar.id,
            ),
        )

        setIsAnswerVisible(false)

        persistState(studyMode, nextDeck)
    }


    const cardRef =
        useRef<HTMLElement | null>(null)

    const controls = useFlashcardControls({
        cardRef,
        cardClassName:
            'stars-study-card',
        classPrefix: 'flashcard',
        canReveal:
            hasCurrentCard
            && !isAnswerVisible,
        canAnswer:
            hasCurrentCard
            && isAnswerVisible,
        onReveal: () => {
            setIsAnswerVisible(true)
        },
        onAnswer: answerCurrentStar,
        swipeEnabled: isTouchLayout,
        keyboardScope: 'window',
        animateSwipeCommit: true,
        keepCardPosition: true,
    })


    async function resetProgress():
        Promise<void> {
        const shouldReset =
            window.confirm(
                studyMode === 'main'
                    ? t.resetMain(mainStars.length)
                    : t.resetAll(stars.length),
            )

        if (!shouldReset) {
            return
        }

        const token =
            getAccessToken()

        if (!token) {
            setSaveError(
                t.signInRequired,
            )

            return
        }

        const nextDeck = {
            progress: clearProgress(
                deck.progress,
                activeStarIds,
            ),
            queue: shuffle(activeStarIds),
        }

        setIsBusy(true)
        setIsAnswerVisible(false)

        try {
            await waitForPendingSaves()

            // Сброс и новое состояние сохраняются
            // одним запросом: раньше при ошибке
            // второго запроса очередь терялась.
            await clearStarsProgress(
                token,
                studyMode,
                activeStarIds,
                {
                    items:
                        progressMapToServerItems(
                            nextDeck.progress,
                            getStarOrder,
                        ),

                    queue:
                        nextDeck.queue,
                },
            )

            if (!isMountedRef.current) {
                return
            }

            setDeck(nextDeck)

            setCheck({
                cardId: null,
                cardsSinceCheck: 0,
            })

            setSaveError('')
        } catch (error) {
            if (isMountedRef.current) {
                setSaveError(
                    getProgressErrorMessage(
                        error,
                    ),
                )
            }
        } finally {
            if (isMountedRef.current) {
                setIsBusy(false)
            }
        }
    }


    /*
     * Если сейчас показана проверка, она
     * уступает место первой карточке
     * перемешанной очереди.
     */
    function reshuffleRemainingStars():
        void {
        const nextDeck = {
            ...deck,
            queue: buildQueue(
                deck.queue,
                deck.progress,
            ),
        }

        setDeck(nextDeck)

        setCheck({
            ...check,
            cardId: null,
        })

        setIsAnswerVisible(false)

        persistState(studyMode, nextDeck)
    }


    const modePicker = (
        <div
            className="stars-mode-picker"
            aria-label={t.deckChoice}
        >
            <div className="stars-mode-copy">
                <p className="stars-card-kicker">
                    {t.modeKicker}
                </p>

                <h3>
                    {t.modeQuestion}
                </h3>
            </div>

            <div
                className="stars-mode-options"
                role="group"
            >
                <button
                    aria-pressed={
                        studyMode === 'main'
                    }
                    className={
                        studyMode === 'main'
                            ? (
                                  'stars-mode-option '
                                  + 'stars-mode-option--active'
                              )
                            : 'stars-mode-option'
                    }
                    disabled={isProgressLoading}
                    onClick={() => {
                        void changeStudyMode(
                            'main',
                        )
                    }}
                    type="button"
                >
                    <strong>
                        {t.mainOnly}
                    </strong>

                    <span>
                        {t.starCount(mainStars.length)}
                        {' · '}
                        {t.sharedProgress}
                    </span>
                </button>

                <button
                    aria-pressed={
                        studyMode === 'all'
                    }
                    className={
                        studyMode === 'all'
                            ? (
                                  'stars-mode-option '
                                  + 'stars-mode-option--active'
                              )
                            : 'stars-mode-option'
                    }
                    disabled={isProgressLoading}
                    onClick={() => {
                        void changeStudyMode(
                            'all',
                        )
                    }}
                    type="button"
                >
                    <strong>
                        {t.fullDeck}
                    </strong>

                    <span>
                        {t.starCount(stars.length)}
                        {' · '}
                        {t.includesMain}
                    </span>
                </button>
            </div>
        </div>
    )


    if (isProgressLoading) {
        return (
            <section className="stars-trainer">
                {modePicker}

                <div className="stars-complete">
                    <p className="stars-card-kicker">
                        {t.syncKicker}
                    </p>

                    <h3>
                        {t.loadingTitle}
                    </h3>

                    <p>
                        {t.loadingBody}
                    </p>
                </div>
            </section>
        )
    }


    if (loadError) {
        return (
            <section className="stars-trainer">
                {modePicker}

                <div className="stars-complete">
                    <p className="stars-card-kicker">
                        {t.syncError}
                    </p>

                    <h3>
                        {t.loadFailed}
                    </h3>

                    <p>
                        {loadError}
                    </p>

                    <button
                        className={
                            'btn stars-button '
                            + 'stars-button--secondary'
                        }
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


    /*
     * Колода не заканчивается: когда всё
     * выучено, идут проверки. Условие
     * нужно только для типов.
     */
    if (
        !currentStar
        || !currentPromptKind
    ) {
        return null
    }


    const streakAfterCorrect =
        getAnsweredProgress(
            currentProgress,
            true,
        ).streak

    const streakAfterWrong =
        getAnsweredProgress(
            currentProgress,
            false,
        ).streak

    /*
     * Статус виден только вместе с ответом:
     * до него «новая» или «проверка»
     * были бы подсказкой.
     */
    const cardStatus =
        isCheck || !currentProgress
            ? (
                <p className="stars-card-status">
                    {isCheck
                        ? t.checkStatus
                        : t.newStatus}
                </p>
            )
            : null

    const positionImageUrl =
        getAssetUrl(
            currentStar.image,
        )


    return (
        <section className="stars-trainer">
            {modePicker}

            {saveError ? (
                <p className="stars-source-note stars-source-note--error">
                    {t.saveError}
                    {' '}
                    {saveError}
                </p>
            ) : null}

            <div className="stars-toolbar">
                <div className="stars-stat">
                    <span>
                        {t.inQueue}
                    </span>

                    <strong>
                        {deck.queue.length}
                    </strong>
                </div>

                <div className="stars-stat">
                    <span>
                        {t.learnedStars}
                    </span>

                    <strong>
                        {learnedStarsCount}
                        /
                        {activeStarIds.length}
                    </strong>
                </div>

                <div className="stars-stat">
                    <span>
                        {t.currentStreak}
                    </span>

                    <strong>
                        {/* До ответа серия была бы подсказкой. */}
                        {isAnswerVisible
                            ? `${currentProgress?.streak ?? 0}/${REQUIRED_STREAK}`
                            : '–'}
                    </strong>
                </div>

                <div className="stars-toolbar-actions">
                    <button
                        className="btn"
                        disabled={
                            deck.queue.length === 0
                        }
                        onClick={
                            reshuffleRemainingStars
                        }
                        type="button"
                    >
                        {t.shuffle}
                    </button>

                    <button
                        className="btn btn--danger"
                        onClick={() => {
                            void resetProgress()
                        }}
                        type="button"
                    >
                        {t.resetProgress}
                    </button>
                </div>
            </div>

            {deck.queue.length === 0 ? (
                <p className="stars-deck-learned">
                    {t.allLearned}
                </p>
            ) : null}

            <article
                aria-live="polite"
                ref={cardRef}
                {...controls.cardProps}
            >
                {!isAnswerVisible ? (
                    <div className="stars-question">
                        <p className="stars-card-kicker">
                            {
                                currentPromptKind
                                === 'name'
                                    ? t.promptName
                                    : t.promptPosition
                            }
                        </p>

                        {
                            currentPromptKind
                            === 'name'
                                ? (
                                      <h3>
                                          {starName(
                                              currentStar,
                                              language,
                                          )}
                                      </h3>
                                  )
                                : (
                                      <>
                                          <p className="stars-question-title">
                                              {t.whichStar}
                                          </p>

                                          <div className="stars-position-prompt">
                                              <img
                                                  src={
                                                      positionImageUrl
                                                  }
                                                  alt={
                                                      t.positionPromptAlt
                                                  }
                                                  decoding="async"
                                              />
                                          </div>
                                      </>
                                  )
                        }

                        <button
                            className={
                                'btn btn--primary stars-button '
                                + 'stars-button--primary'
                            }
                            onClick={controls.reveal}
                            type="button"
                        >
                            {t.showAnswer}
                        </button>
                    </div>
                ) : (
                    <div className="stars-answer">
                        <header className="stars-answer-header">
                            <div>
                                <p className="stars-card-kicker">
                                    {t.answer}
                                </p>

                                {cardStatus}

                                <h3>
                                    {starName(
                                        currentStar,
                                        language,
                                    )}
                                </h3>
                            </div>

                            <span
                                className={
                                    currentStar.group
                                    === 'main'
                                        ? (
                                              'stars-group-badge '
                                              + 'stars-group-badge--main'
                                          )
                                        : 'stars-group-badge'
                                }
                            >
                                {
                                    currentStar.group
                                    === 'main'
                                        ? t.mainBadge
                                        : t.otherBadge
                                }
                            </span>
                        </header>

                        <div className="stars-answer-content">
                            <figure className="stars-image-panel">
                                <figcaption>
                                    {t.positionCaption}
                                </figcaption>

                                <img
                                    src={
                                        positionImageUrl
                                    }
                                    alt={
                                        t.positionAlt(
                                            starName(
                                                currentStar,
                                                language,
                                            ),
                                        )
                                    }
                                    decoding="async"
                                />
                            </figure>

                            <dl className="stars-details">
                                <div>
                                    <dt>
                                        {t.nameLabel}
                                    </dt>

                                    <dd>
                                        {starName(
                                            currentStar,
                                            language,
                                        )}
                                    </dd>
                                </div>

                                <div>
                                    <dt>
                                        {t.designationLabel}
                                    </dt>

                                    <dd>
                                        {
                                            currentStar
                                                .designation
                                        }
                                    </dd>
                                </div>

                            </dl>
                        </div>

                        <div className="stars-answer-actions">
                            <button
                                className={
                                    'btn btn--danger stars-button '
                                    + 'stars-button--wrong'
                                }
                                onClick={() => {
                                    controls.answer(
                                        false,
                                    )
                                }}
                                type="button"
                            >
                                {t.dontKnow}

                                <span>
                                    {isCheck
                                        ? t.failedCheckHint(
                                              streakAfterWrong,
                                              REQUIRED_STREAK,
                                          )
                                        : t.dontKnowHint}
                                </span>
                            </button>

                            <button
                                className={
                                    'btn btn--success stars-button '
                                    + 'stars-button--correct'
                                }
                                onClick={() => {
                                    controls.answer(
                                        true,
                                    )
                                }}
                                type="button"
                            >
                                {t.know}

                                <span>
                                    {isCheck
                                        ? t.staysLearnedHint
                                        : t.knowHint(
                                              streakAfterCorrect,
                                              REQUIRED_STREAK,
                                          )}
                                </span>
                            </button>
                        </div>
                    </div>
                )}
            </article>

            <p className="stars-source-note">
                {t.sourceNote(
                    stars.length,
                    mainStars.length,
                )}
            </p>
        </section>
    )
}


export default StarsTrainer
