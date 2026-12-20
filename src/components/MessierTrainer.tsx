import {
    useEffect,
    useRef,
    useState,
} from 'react'

import {
    clearMessierProgress,
    getMessierProgress,
    saveMessierProgress,
} from '../api/messierProgress'
import type {
    MessierProgressRead,
} from '../api/messierProgress'
import { useAuth } from '../auth/useAuth'
import {
    getAccessToken,
} from '../auth/tokenStorage'
import { messierObjects } from '../data/messierObjects'
import type { MessierObject } from '../data/messierObjects'
import { useFlashcardControls } from '../hooks/useFlashcardControls'
import { useProgressSaveQueue } from '../hooks/useProgressSaveQueue'
import { useTouchLayout } from '../hooks/useTouchLayout'
import {
    currentText,
    defineText,
    useText,
} from '../i18n/text'
import { getMessierProgressKey } from '../progress/messierProgress'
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
import './MessierTrainer.css'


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


const STORAGE_KEY =
    'astro-trainer:messier-progress:v4'

const QUEUE_STORAGE_KEY =
    'astro-trainer:messier-queue:v1'

const LEGACY_STORAGE_KEY =
    'astro-trainer:messier-progress:v3'


const text = defineText({
    ru: {
        accountUnknown: 'Не удалось определить аккаунт.',
        signInRequired: 'Необходимо войти в аккаунт.',
        resetConfirm: 'Сбросить весь прогресс по объектам Мессье?',
        syncKicker: 'Синхронизация',
        loadingTitle: 'Загружаем прогресс',
        loadingBody: 'Получаем карточки и очередь из вашего аккаунта.',
        syncError: 'Ошибка синхронизации',
        loadFailed: 'Не удалось загрузить прогресс',
        retry: 'Попробовать снова',
        deckDone: 'Колода завершена',
        allLearnedTitle: 'Все объекты выучены',
        allLearnedBody: (count: number, streak: number) =>
            `У каждого из ${count} объектов набрана серия`
            + ` из ${streak} правильных ответов подряд`
            + ' с чередованием двух направлений.',
        startOver: 'Начать заново',
        inQueue: 'Объектов в очереди',
        learnedObjects: 'Выучено объектов',
        objectStreak: 'Серия объекта',
        shuffle: 'Перемешать',
        resetProgress: 'Сбросить прогресс',
        trainingNote: (streak: number) =>
            'Направления чередуются автоматически.'
            + ` Объект считается выученным после серии из ${streak}`
            + ' правильных ответов подряд.',
        saveError: 'Ошибка сохранения:',
        promptName: 'Название → объект и положение',
        promptPosition: 'Положение на карте → название',
        nameHint:
            'Вспомните внешний вид объекта и его положение'
            + ' на карте неба.',
        whichObject: 'Какой это объект Мессье?',
        positionPromptAlt: 'Положение объекта Мессье на карте неба',
        noPositionMapHint: 'Карта положения отсутствует.',
        showAnswer: 'Показать ответ',
        answer: 'Ответ',
        objectImageCaption: 'Изображение объекта',
        objectAlt: (title: string) => `Объект ${title}`,
        noPhoto: 'Фотография отсутствует',
        positionCaption: 'Положение на карте неба',
        positionAlt: (title: string) =>
            `Положение ${title} на карте неба`,
        noPositionMap: 'Карта положения отсутствует',
        constellation: 'Созвездие',
        rightAscension: 'Прямое восхождение',
        declination: 'Склонение',
        dontKnow: 'Не знаю',
        dontKnowHint: 'Серия обнулится',
        know: 'Знаю',
        knowHint: (streak: number, required: number) =>
            `Серия станет ${streak}/${required}`,
    },
    en: {
        accountUnknown: 'Could not identify your account.',
        signInRequired: 'You need to sign in.',
        resetConfirm: 'Reset all your progress on Messier objects?',
        syncKicker: 'Syncing',
        loadingTitle: 'Loading your progress',
        loadingBody: 'Fetching your cards and queue from your account.',
        syncError: 'Sync error',
        loadFailed: 'Could not load your progress',
        retry: 'Try again',
        deckDone: 'Deck complete',
        allLearnedTitle: 'You have learned every object',
        allLearnedBody: (count: number, streak: number) =>
            `Each of the ${count} objects has a streak`
            + ` of ${streak} correct answers in a row`
            + ' across both alternating directions.',
        startOver: 'Start over',
        inQueue: 'Objects in queue',
        learnedObjects: 'Objects learned',
        objectStreak: 'Object streak',
        shuffle: 'Shuffle',
        resetProgress: 'Reset progress',
        trainingNote: (streak: number) =>
            'Directions alternate automatically.'
            + ` An object counts as learned after ${streak}`
            + ' correct answers in a row.',
        saveError: 'Could not save progress:',
        promptName: 'Name → object and position',
        promptPosition: 'Position on the map → name',
        nameHint:
            'Recall what the object looks like and where it is'
            + ' on the sky map.',
        whichObject: 'Which Messier object is this?',
        positionPromptAlt: 'Position of the Messier object on the sky map',
        noPositionMapHint: 'No position map for this object.',
        showAnswer: 'Show answer',
        answer: 'Answer',
        objectImageCaption: 'Object image',
        objectAlt: (title: string) => `Image of ${title}`,
        noPhoto: 'No photo available',
        positionCaption: 'Position on the sky map',
        positionAlt: (title: string) =>
            `Position of ${title} on the sky map`,
        noPositionMap: 'No position map available',
        constellation: 'Constellation',
        rightAscension: 'Right ascension',
        declination: 'Declination',
        dontKnow: 'I don\'t know',
        dontKnowHint: 'The streak resets',
        know: 'I know',
        knowHint: (streak: number, required: number) =>
            `The streak becomes ${streak}/${required}`,
    },
})


const objectsByNumber = new Map(
    messierObjects.map((object) => [
        object.number,
        object,
    ]),
)


const getProgressKey =
    getMessierProgressKey


function getDefaultPromptKind(
    objectNumber: number,
): PromptKind {
    return objectNumber % 2 === 0
        ? 'position'
        : 'name'
}


function getDefaultProgress(
    objectNumber: number,
): ItemProgress {
    return createDefaultProgress(
        getDefaultPromptKind(
            objectNumber,
        ),
    )
}


function getUnlearnedObjectNumbers(
    progress: ProgressMap,
): number[] {
    return messierObjects
        .filter((object) => {
            return !progress[
                getProgressKey(
                    object.number,
                )
            ]?.learned
        })
        .map(
            (object) =>
                object.number,
        )
}


function migrateLegacyProgress(
    legacyProgress: LegacyProgressMap,
): ProgressMap {
    const migratedProgress: ProgressMap = {}

    for (const object of messierObjects) {
        const objectProgress =
            migrateLegacyDirections(
                legacyProgress[
                    `m${object.number}-name`
                ],
                legacyProgress[
                    `m${object.number}-position`
                ],
                getDefaultPromptKind(
                    object.number,
                ),
            )

        if (objectProgress) {
            migratedProgress[
                getProgressKey(
                    object.number,
                )
            ] = objectProgress
        }
    }

    return migratedProgress
}


/*
 * Прогресс из старых версий, которые
 * хранили его в localStorage. Переносится
 * на сервер при первом входе.
 */
function loadProgress(): ProgressMap {
    try {
        const savedProgress =
            localStorage.getItem(
                STORAGE_KEY,
            )

        if (savedProgress) {
            return JSON.parse(
                savedProgress,
            ) as ProgressMap
        }

        const legacySavedProgress =
            localStorage.getItem(
                LEGACY_STORAGE_KEY,
            )

        if (!legacySavedProgress) {
            return {}
        }

        const migratedProgress =
            migrateLegacyProgress(
                JSON.parse(
                    legacySavedProgress,
                ) as LegacyProgressMap,
            )

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(
                migratedProgress,
            ),
        )

        return migratedProgress
    } catch {
        return {}
    }
}


function buildQueue(
    progress: ProgressMap,
): number[] {
    return shuffle(
        getUnlearnedObjectNumbers(
            progress,
        ),
    )
}


function loadQueue(
    progress: ProgressMap,
): number[] {
    const unlearnedObjectNumbers =
        getUnlearnedObjectNumbers(
            progress,
        )

    try {
        const savedQueue =
            localStorage.getItem(
                QUEUE_STORAGE_KEY,
            )

        if (!savedQueue) {
            return shuffle(
                unlearnedObjectNumbers,
            )
        }

        const parsedQueue: unknown =
            JSON.parse(savedQueue)

        if (!Array.isArray(parsedQueue)) {
            return shuffle(
                unlearnedObjectNumbers,
            )
        }

        return restoreQueue(
            unlearnedObjectNumbers,
            parsedQueue.filter(
                (value): value is number =>
                    typeof value === 'number'
                    && Number.isInteger(value),
            ),
        )
    } catch {
        return shuffle(
            unlearnedObjectNumbers,
        )
    }
}


function getObjectOrder(
    itemId: string,
): number {
    return Number(itemId.slice(1))
}


function restoreServerQueue(
    progress: ProgressMap,
    savedQueue: readonly string[],
): number[] {
    return restoreQueue(
        getUnlearnedObjectNumbers(
            progress,
        ),
        savedQueue.map(getObjectOrder),
    )
}


function removeLegacyLocalProgress(): void {
    localStorage.removeItem(
        STORAGE_KEY,
    )

    localStorage.removeItem(
        QUEUE_STORAGE_KEY,
    )

    localStorage.removeItem(
        LEGACY_STORAGE_KEY,
    )
}


const dedupeInitialization =
    createRequestDeduper<MessierProgressRead>()


function initializeMessierProgress(
    token: string,
): Promise<MessierProgressRead> {
    return dedupeInitialization(
        token,
        async () => {
            const serverProgress =
                await getMessierProgress(
                    token,
                )

            if (
                serverProgress
                    .has_saved_progress
            ) {
                removeLegacyLocalProgress()

                return serverProgress
            }

            const localProgress =
                loadProgress()

            const localQueue =
                loadQueue(localProgress)

            const migratedProgress =
                await saveMessierProgress(
                    token,
                    {
                        items:
                            progressMapToServerItems(
                                localProgress,
                                getObjectOrder,
                            ),

                        queue:
                            localQueue.map(
                                getProgressKey,
                            ),
                    },
                )

            removeLegacyLocalProgress()

            return migratedProgress
        },
    )
}


function getObjectImageUrls(
    object: MessierObject | undefined,
): string[] {
    if (!object) {
        return []
    }

    return [
        object.positionImage,
        object.objectImage,
    ]
        .filter(
            (path): path is string =>
                Boolean(path),
        )
        .map(getAssetUrl)
}


function MessierTrainer() {
    const { user } = useAuth()

    const userId =
        user?.id ?? null

    const isTouchLayout =
        useTouchLayout()

    const t = useText(text)

    const [progress, setProgress] =
        useState<ProgressMap>({})

    const [queue, setQueue] =
        useState<number[]>([])

    const [
        isAnswerVisible,
        setIsAnswerVisible,
    ] = useState(false)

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
        waitForPendingSaves,
    } = useProgressSaveQueue()

    const isProgressLoading =
        loadResult === null
        || loadResult.userId !== userId

    const loadError =
        isProgressLoading
            ? ''
            : loadResult?.error ?? ''

    const hasLoadedServerProgress =
        !isProgressLoading
        && !loadError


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
                    await initializeMessierProgress(
                        token,
                    )

                const restoredProgress =
                    serverItemsToProgressMap(
                        serverProgress.items,
                    )

                const restoredQueue =
                    restoreServerQueue(
                        restoredProgress,
                        serverProgress.queue,
                    )

                if (!isActive) {
                    return
                }

                setProgress(
                    restoredProgress,
                )

                setQueue(
                    restoredQueue,
                )

                setIsAnswerVisible(
                    false,
                )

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
    }, [userId, setSaveError])


    useEffect(() => {
        if (
            !hasLoadedServerProgress
            || userId === null
        ) {
            return
        }

        /*
         * Сохраняем сразу, без отложенного
         * таймера: иначе ответ, данный прямо
         * перед уходом со страницы, терялся.
         */
        const payload = {
            items:
                progressMapToServerItems(
                    progress,
                    getObjectOrder,
                ),

            queue:
                queue.map(
                    getProgressKey,
                ),
        }

        enqueueSave(
            (token) =>
                saveMessierProgress(
                    token,
                    payload,
                ),
        )
    }, [
        progress,
        queue,
        hasLoadedServerProgress,
        userId,
        enqueueSave,
    ])


    const currentObjectNumber =
        queue[0]


    const currentObject =
        currentObjectNumber === undefined
            ? undefined
            : objectsByNumber.get(
                  currentObjectNumber,
              )


    const currentProgress =
        currentObject
            ? (
                  progress[
                      getProgressKey(
                          currentObject.number,
                      )
                  ]
                  ?? getDefaultProgress(
                      currentObject.number,
                  )
              )
            : undefined


    const currentPromptKind =
        currentProgress?.nextPromptKind


    const learnedObjectsCount =
        messierObjects.filter(
            (object) =>
                progress[
                    getProgressKey(
                        object.number,
                    )
                ]?.learned,
        ).length


    const hasCurrentCard =
        !isProgressLoading
        && !loadError
        && currentObject !== undefined


    /*
     * Картинки текущей карточки и следующей
     * в очереди загружаются заранее.
     */
    const nextObjectNumber =
        queue[1]

    const preloadKey = [
        ...getObjectImageUrls(
            currentObject,
        ),
        ...getObjectImageUrls(
            nextObjectNumber === undefined
                ? undefined
                : objectsByNumber.get(
                      nextObjectNumber,
                  ),
        ),
    ].join('\n')


    useEffect(() => {
        if (preloadKey) {
            preloadImages(
                preloadKey.split('\n'),
            )
        }
    }, [preloadKey])


    function answerCurrentObject(
        knowsAnswer: boolean,
    ) {
        if (
            !currentObject
            || !currentProgress
        ) {
            return
        }

        const next = applyAnswer({
            progress,
            queue,
            progressKey:
                getProgressKey(
                    currentObject.number,
                ),
            current: currentProgress,
            knowsAnswer,
        })

        setProgress(next.progress)
        setQueue(next.queue)

        setIsAnswerVisible(
            false,
        )
    }


    const cardRef =
        useRef<HTMLElement | null>(null)

    const controls = useFlashcardControls({
        cardRef,
        cardClassName:
            'messier-study-card',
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
        onAnswer: answerCurrentObject,
        swipeEnabled: isTouchLayout,
        keyboardScope: 'window',
        animateSwipeCommit: true,
        keepCardPosition: true,
    })


    async function resetProgress() {
        const shouldReset =
            window.confirm(
                t.resetConfirm,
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

        try {
            /*
             * Ждём завершения предыдущего
             * сохранения, чтобы старый PUT
             * не восстановил данные после DELETE.
             */
            await waitForPendingSaves()

            await clearMessierProgress(
                token,
            )

            setProgress({})

            setQueue(
                buildQueue({}),
            )

            setIsAnswerVisible(
                false,
            )

            setSaveError('')
        } catch (error) {
            setSaveError(
                getProgressErrorMessage(
                    error,
                ),
            )
        }
    }


    function reshuffleRemainingObjects() {
        setQueue(
            (previousQueue) =>
                shuffle(
                    previousQueue,
                ),
        )

        setIsAnswerVisible(
            false,
        )
    }


    if (isProgressLoading) {
        return (
            <section className="messier-complete">
                <p className="messier-card-kicker">
                    {t.syncKicker}
                </p>

                <h3>
                    {t.loadingTitle}
                </h3>

                <p>
                    {t.loadingBody}
                </p>
            </section>
        )
    }


    if (loadError) {
        return (
            <section className="messier-complete">
                <p className="messier-card-kicker">
                    {t.syncError}
                </p>

                <h3>
                    {t.loadFailed}
                </h3>

                <p>
                    {loadError}
                </p>

                <button
                    className="
                        btn
                        messier-button
                        messier-button--secondary
                    "
                    onClick={() => {
                        window.location.reload()
                    }}
                    type="button"
                >
                    {t.retry}
                </button>
            </section>
        )
    }


    if (
        !currentObject
        || !currentProgress
        || !currentPromptKind
    ) {
        return (
            <section className="messier-complete">
                <p className="messier-card-kicker">
                    {t.deckDone}
                </p>

                <h3>
                    {t.allLearnedTitle}
                </h3>

                <p>
                    {t.allLearnedBody(
                        messierObjects.length,
                        REQUIRED_STREAK,
                    )}
                </p>

                <button
                    className="
                        btn
                        messier-button
                        messier-button--secondary
                    "
                    onClick={resetProgress}
                    type="button"
                >
                    {t.startOver}
                </button>
            </section>
        )
    }


    const objectImageUrl =
        currentObject.objectImage
            ? getAssetUrl(
                  currentObject.objectImage,
              )
            : null

    const positionImageUrl =
        currentObject.positionImage
            ? getAssetUrl(
                  currentObject.positionImage,
              )
            : null


    return (
        <section className="messier-trainer">
            <div className="messier-toolbar">
                <div className="messier-stat">
                    <span>
                        {t.inQueue}
                    </span>

                    <strong>
                        {queue.length}
                    </strong>
                </div>


                <div className="messier-stat">
                    <span>
                        {t.learnedObjects}
                    </span>

                    <strong>
                        {learnedObjectsCount}
                        /{messierObjects.length}
                    </strong>
                </div>


                <div className="messier-stat">
                    <span>
                        {t.objectStreak}
                    </span>

                    <strong>
                        {currentProgress.streak}
                        /{REQUIRED_STREAK}
                    </strong>
                </div>


                <div className="messier-toolbar-actions">
                    <button
                        className="btn"
                        onClick={
                            reshuffleRemainingObjects
                        }
                        type="button"
                    >
                        {t.shuffle}
                    </button>

                    <button
                        className="btn btn--danger"
                        onClick={
                            resetProgress
                        }
                        type="button"
                    >
                        {t.resetProgress}
                    </button>
                </div>
            </div>


            <p className="messier-training-note">
                {t.trainingNote(REQUIRED_STREAK)}
            </p>

            {saveError ? (
                <p className="messier-training-note messier-training-note--error">
                    {t.saveError} {saveError}
                </p>
            ) : null}


            <article
                aria-live="polite"
                ref={cardRef}
                {...controls.cardProps}
            >
                {!isAnswerVisible ? (
                    <div className="messier-question">
                        <p className="messier-card-kicker">
                            {currentPromptKind
                                === 'name'
                                ? t.promptName
                                : t.promptPosition}
                        </p>


                        {currentPromptKind
                            === 'name' ? (
                            <>
                                <h3>
                                    {currentObject.title}
                                </h3>

                                <p className="messier-question-hint">
                                    {t.nameHint}
                                </p>
                            </>
                        ) : (
                            <>
                                <p className="messier-question-title">
                                    {t.whichObject}
                                </p>

                                {positionImageUrl ? (
                                    <img
                                        alt={t.positionPromptAlt}
                                        className="
                                            messier-position-prompt
                                        "
                                        decoding="async"
                                        src={
                                            positionImageUrl
                                        }
                                    />
                                ) : (
                                    <p className="messier-question-hint">
                                        {t.noPositionMapHint}
                                    </p>
                                )}
                            </>
                        )}


                        <button
                            className="
                                btn
                                btn--primary
                                messier-button
                                messier-button--primary
                            "
                            onClick={controls.reveal}
                            type="button"
                        >
                            {t.showAnswer}
                        </button>
                    </div>
                ) : (
                    <div className="messier-answer">
                        <header className="messier-answer-header">
                            <div>
                                <p className="messier-card-kicker">
                                    {t.answer}
                                </p>

                                <h3>
                                    {currentObject.title}
                                </h3>
                            </div>
                        </header>


                        <div className="messier-answer-content">
                            <div className="messier-visuals">
                                <figure className="messier-image-panel">
                                    <figcaption>
                                        {t.objectImageCaption}
                                    </figcaption>

                                    {objectImageUrl ? (
                                        <img
                                            alt={
                                                t.objectAlt(currentObject.title)
                                            }
                                            decoding="async"
                                            src={
                                                objectImageUrl
                                            }
                                        />
                                    ) : (
                                        <div className="messier-missing-image">
                                            {t.noPhoto}
                                        </div>
                                    )}
                                </figure>


                                <figure className="messier-image-panel">
                                    <figcaption>
                                        {t.positionCaption}
                                    </figcaption>

                                    {positionImageUrl ? (
                                        <img
                                            alt={
                                                t.positionAlt(currentObject.title)
                                            }
                                            decoding="async"
                                            src={
                                                positionImageUrl
                                            }
                                        />
                                    ) : (
                                        <div className="messier-missing-image">
                                            {t.noPositionMap}
                                        </div>
                                    )}
                                </figure>
                            </div>


                            <dl className="messier-details">
                                <div>
                                    <dt>
                                        {t.constellation}
                                    </dt>

                                    <dd>
                                        {
                                            currentObject
                                                .constellation
                                        }
                                    </dd>
                                </div>

                                <div>
                                    <dt>
                                        {t.rightAscension}
                                    </dt>

                                    <dd>
                                        {
                                            currentObject
                                                .rightAscension
                                        }
                                    </dd>
                                </div>

                                <div>
                                    <dt>
                                        {t.declination}
                                    </dt>

                                    <dd>
                                        {
                                            currentObject
                                                .declination
                                        }
                                    </dd>
                                </div>
                            </dl>
                        </div>


                        <div className="messier-answer-actions">
                            <button
                                className="
                                    btn
                                    btn--danger
                                    messier-button
                                    messier-button--wrong
                                "
                                onClick={() =>
                                    controls.answer(
                                        false,
                                    )
                                }
                                type="button"
                            >
                                {t.dontKnow}

                                <span>
                                    {t.dontKnowHint}
                                </span>
                            </button>


                            <button
                                className="
                                    btn
                                    btn--success
                                    messier-button
                                    messier-button--correct
                                "
                                onClick={() =>
                                    controls.answer(
                                        true,
                                    )
                                }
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
        </section>
    )
}


export default MessierTrainer
