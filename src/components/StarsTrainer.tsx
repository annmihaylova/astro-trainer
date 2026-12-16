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
        const modeLabel =
            studyMode === 'main'
                ? (
                      `${mainStars.length} `
                      + 'основным звёздам'
                  )
                : (
                      `всем ${stars.length} `
                      + 'звёздам'
                  )

        const extraWarning =
            studyMode === 'main'
                ? (
                      ' Их прогресс также '
                      + 'исчезнет в полной колоде.'
                  )
                : ''

        const shouldReset =
            window.confirm(
                `Сбросить прогресс по ${modeLabel}?`
                + extraWarning,
            )

        if (!shouldReset) {
            return
        }

        const token =
            getAccessToken()

        if (!token) {
            setSaveError(
                'Необходимо войти в аккаунт.',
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
            aria-label="Выбор колоды"
        >
            <div className="stars-mode-copy">
                <p className="stars-card-kicker">
                    Режим повторения
                </p>

                <h3>
                    Какие звёзды изучать?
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
                        Только основные
                    </strong>

                    <span>
                        {mainStars.length} звёзд
                        {' · '}
                        общий прогресс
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
                        Вся колода
                    </strong>

                    <span>
                        {stars.length} звёзд
                        {' · '}
                        включает основные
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
                        Синхронизация
                    </p>

                    <h3>
                        Загружаем прогресс
                    </h3>

                    <p>
                        Получаем звёзды и очередь
                        из твоего аккаунта.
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
                        Ошибка синхронизации
                    </p>

                    <h3>
                        Не удалось загрузить прогресс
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
                        Попробовать снова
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
                        Ошибка сохранения:
                        {' '}
                        {saveError}
                    </p>
                ) : null}

                <div className="stars-complete">
                    <p className="stars-card-kicker">
                        Колода завершена
                    </p>

                    <h3>
                        Все звёзды этого режима
                        выучены
                    </h3>

                    <p>
                        У каждой из
                        {' '}
                        {activeStars.length}
                        {' '}
                        звёзд набрана серия из
                        {' '}
                        {REQUIRED_STREAK}
                        {' '}
                        правильных ответов подряд
                        с чередованием направлений.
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
                                Перейти ко всей колоде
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
                            Начать заново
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
                    Ошибка сохранения:
                    {' '}
                    {saveError}
                </p>
            ) : null}

            <div className="stars-toolbar">
                <div className="stars-stat">
                    <span>
                        В очереди
                    </span>

                    <strong>
                        {queue.length}
                    </strong>
                </div>

                <div className="stars-stat">
                    <span>
                        Выучено звёзд
                    </span>

                    <strong>
                        {learnedStarsCount}
                        /
                        {activeStars.length}
                    </strong>
                </div>

                <div className="stars-stat">
                    <span>
                        Серия текущей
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
                        Перемешать
                    </button>

                    <button
                        className="btn btn--danger"
                        onClick={() => {
                            void resetProgress()
                        }}
                        type="button"
                    >
                        Сбросить прогресс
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
                                    ? (
                                          'Название → '
                                          + 'обозначение '
                                          + 'и положение'
                                      )
                                    : (
                                          'Положение → '
                                          + 'обозначение '
                                          + 'и название'
                                      )
                            }
                        </p>

                        {
                            currentPromptKind
                            === 'name'
                                ? (
                                      <h3>
                                          {
                                              currentStar
                                                  .name
                                          }
                                      </h3>
                                  )
                                : (
                                      <>
                                          <p className="stars-question-title">
                                              Как называется
                                              эта звезда?
                                          </p>

                                          <div className="stars-position-prompt">
                                              <img
                                                  src={
                                                      positionImageUrl
                                                  }
                                                  alt={
                                                      'Положение звезды '
                                                      + 'на карте неба'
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
                            Показать ответ
                        </button>
                    </div>
                ) : (
                    <div className="stars-answer">
                        <header className="stars-answer-header">
                            <div>
                                <p className="stars-card-kicker">
                                    Ответ
                                </p>

                                <h3>
                                    {currentStar.name}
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
                                        ? 'Основная'
                                        : 'Дополнительная'
                                }
                            </span>
                        </header>

                        <div className="stars-answer-content">
                            <figure className="stars-image-panel">
                                <figcaption>
                                    Положение на карте неба
                                </figcaption>

                                <img
                                    src={
                                        positionImageUrl
                                    }
                                    alt={
                                        `Положение звезды `
                                        + `${currentStar.name} `
                                        + 'на карте неба'
                                    }
                                    decoding="async"
                                />
                            </figure>

                            <dl className="stars-details">
                                <div>
                                    <dt>
                                        Название
                                    </dt>

                                    <dd>
                                        {currentStar.name}
                                    </dd>
                                </div>

                                <div>
                                    <dt>
                                        Обозначение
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
                                Не знаю

                                <span>
                                    Серия обнулится,
                                    направление останется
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
                                Знаю

                                <span>
                                    Серия станет
                                    {' '}
                                    {
                                        getNextStreak(
                                            currentProgress
                                                .streak,
                                        )
                                    }
                                    /
                                    {REQUIRED_STREAK}
                                    , направление сменится
                                </span>
                            </button>
                        </div>
                    </div>
                )}
            </article>

            <p className="stars-source-note">
                В колоду вошли
                {' '}
                {stars.length}
                {' '}
                звёзд из выгруженной выборки
                тестов astroedu. Основные
                {' '}
                {mainStars.length}
                {' '}
                звёзд являются частью полной
                колоды, поэтому их прогресс
                общий для обоих режимов.
            </p>
        </section>
    )
}


export default StarsTrainer
