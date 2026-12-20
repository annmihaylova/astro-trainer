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
    type Star,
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
    applyAnswer,
    createDefaultProgress,
    getNextStreak,
    migrateLegacyDirections,
    progressMapToServerItems,
    REQUIRED_STREAK,
    restoreQueue,
    serverItemsToProgressMap,
    shuffle,
} from '../progress/spacedRepetition'
import type {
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
        deckDone: 'Колода завершена',
        allLearnedTitle: 'Все звёзды этого режима выучены',
        allLearnedBody: (count: number, streak: number) =>
            `У каждой из ${count} звёзд набрана серия из ${streak}`
            + ' правильных ответов подряд с чередованием направлений.',
        goFullDeck: 'Перейти ко всей колоде',
        startOver: 'Начать заново',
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
        deckDone: 'Deck complete',
        allLearnedTitle: 'You have learned every star in this mode',
        allLearnedBody: (count: number, streak: number) =>
            `Each of the ${count} stars has a streak of ${streak}`
            + ' correct answers in a row, with alternating directions.',
        goFullDeck: 'Go to the full deck',
        startOver: 'Start over',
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


const starsByMode:
    Record<
        StarsStudyMode,
        readonly Star[]
    > = {
        main: mainStars,
        all: stars,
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


function getDefaultProgress(
    starId: string,
): ItemProgress {
    return createDefaultProgress(
        getDefaultPromptKind(starId),
    )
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
    return starsByMode[mode]
        .filter((star) => {
            return !progress[
                star.id
            ]?.learned
        })
        .map((star) => star.id)
}


function buildQueue(
    mode: StarsStudyMode,
    progress: ProgressMap,
): string[] {
    return shuffle(
        getUnlearnedStarIds(
            mode,
            progress,
        ),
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
                        mode,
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

    const [
        progress,
        setProgress,
    ] = useState<ProgressMap>({})

    const [
        queue,
        setQueue,
    ] = useState<string[]>([])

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

                const restoredQueue =
                    restoreServerQueue(
                        studyMode,
                        restoredProgress,
                        serverProgress.queue,
                    )

                if (!isActive) {
                    return
                }

                setProgress(restoredProgress)
                setQueue(restoredQueue)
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


    const activeStars =
        starsByMode[studyMode]

    const currentStarId =
        queue[0]

    const currentStar =
        currentStarId === undefined
            ? undefined
            : starsById.get(
                  currentStarId,
              )

    const currentProgress =
        currentStar
            ? (
                  progress[currentStar.id]
                  ?? getDefaultProgress(
                      currentStar.id,
                  )
              )
            : undefined

    const currentPromptKind =
        currentProgress?.nextPromptKind

    const learnedStarsCount =
        activeStars.filter((star) => {
            return progress[
                star.id
            ]?.learned
        }).length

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
        ...getStarImageUrls(queue[1]),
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
        nextProgress: ProgressMap,
        nextQueue: readonly string[],
    ): void {
        const payload = {
            items:
                progressMapToServerItems(
                    nextProgress,
                    getStarOrder,
                ),

            queue: [
                ...nextQueue,
            ],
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
            || !currentProgress
            || isProgressLoading
        ) {
            return
        }

        const next = applyAnswer({
            progress,
            queue,
            progressKey: currentStar.id,
            current: currentProgress,
            knowsAnswer,
        })

        setProgress(next.progress)
        setQueue(next.queue)
        setIsAnswerVisible(false)

        persistState(
            studyMode,
            next.progress,
            next.queue,
        )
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

        const itemIds =
            activeStars.map(
                (star) => star.id,
            )

        const itemIdSet =
            new Set(itemIds)

        const nextProgress =
            Object.fromEntries(
                Object.entries(progress)
                    .filter(([starId]) => {
                        return !itemIdSet.has(
                            starId,
                        )
                    }),
            ) as ProgressMap

        const nextQueue =
            buildQueue(
                studyMode,
                nextProgress,
            )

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
                itemIds,
                {
                    items:
                        progressMapToServerItems(
                            nextProgress,
                            getStarOrder,
                        ),

                    queue:
                        nextQueue,
                },
            )

            if (!isMountedRef.current) {
                return
            }

            setProgress(nextProgress)
            setQueue(nextQueue)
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


    function reshuffleRemainingStars():
        void {
        const nextQueue =
            shuffle(queue)

        setQueue(nextQueue)
        setIsAnswerVisible(false)

        persistState(
            studyMode,
            progress,
            nextQueue,
        )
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


    if (
        !currentStar
        || !currentProgress
        || !currentPromptKind
    ) {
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

                <div className="stars-complete">
                    <p className="stars-card-kicker">
                        {t.deckDone}
                    </p>

                    <h3>
                        {t.allLearnedTitle}
                    </h3>

                    <p>
                        {t.allLearnedBody(
                            activeStars.length,
                            REQUIRED_STREAK,
                        )}
                    </p>

                    <div className="stars-complete-actions">
                        {studyMode === 'main' ? (
                            <button
                                className={
                                    'btn btn--primary stars-button '
                                    + 'stars-button--primary'
                                }
                                onClick={() => {
                                    void changeStudyMode(
                                        'all',
                                    )
                                }}
                                type="button"
                            >
                                {t.goFullDeck}
                            </button>
                        ) : null}

                        <button
                            className={
                                'btn stars-button '
                                + 'stars-button--secondary'
                            }
                            onClick={() => {
                                void resetProgress()
                            }}
                            type="button"
                        >
                            {t.startOver}
                        </button>
                    </div>
                </div>
            </section>
        )
    }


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
                        {queue.length}
                    </strong>
                </div>

                <div className="stars-stat">
                    <span>
                        {t.learnedStars}
                    </span>

                    <strong>
                        {learnedStarsCount}
                        /
                        {activeStars.length}
                    </strong>
                </div>

                <div className="stars-stat">
                    <span>
                        {t.currentStreak}
                    </span>

                    <strong>
                        {currentProgress.streak}
                        /
                        {REQUIRED_STREAK}
                    </strong>
                </div>

                <div className="stars-toolbar-actions">
                    <button
                        className="btn"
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
                                    {t.dontKnowHint}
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
                                    {t.knowHint(
                                        getNextStreak(
                                            currentProgress
                                                .streak,
                                        ),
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
