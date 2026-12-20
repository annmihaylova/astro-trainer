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
                'Сбросить весь прогресс по объектам Мессье?',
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
                    Синхронизация
                </p>

                <h3>
                    Загружаем прогресс
                </h3>

                <p>
                    Получаем карточки и очередь
                    из вашего аккаунта.
                </p>
            </section>
        )
    }


    if (loadError) {
        return (
            <section className="messier-complete">
                <p className="messier-card-kicker">
                    Ошибка синхронизации
                </p>

                <h3>
                    Не удалось загрузить прогресс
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
                    Попробовать снова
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
                    Колода завершена
                </p>

                <h3>
                    Все объекты выучены
                </h3>

                <p>
                    У каждого из{' '}
                    {messierObjects.length}{' '}
                    объектов набрана серия
                    из {REQUIRED_STREAK}{' '}
                    правильных ответов подряд
                    с чередованием двух
                    направлений.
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
                    Начать заново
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
                        Объектов в очереди
                    </span>

                    <strong>
                        {queue.length}
                    </strong>
                </div>


                <div className="messier-stat">
                    <span>
                        Выучено объектов
                    </span>

                    <strong>
                        {learnedObjectsCount}
                        /{messierObjects.length}
                    </strong>
                </div>


                <div className="messier-stat">
                    <span>
                        Серия объекта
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
                        Перемешать
                    </button>

                    <button
                        className="btn btn--danger"
                        onClick={
                            resetProgress
                        }
                        type="button"
                    >
                        Сбросить прогресс
                    </button>
                </div>
            </div>


            <p className="messier-training-note">
                Направления чередуются
                автоматически. Объект считается
                выученным после серии из{' '}
                {REQUIRED_STREAK} правильных
                ответов подряд.
            </p>

            {saveError ? (
                <p className="messier-training-note messier-training-note--error">
                    Ошибка сохранения: {saveError}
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
                                ? (
                                    'Название → объект и положение'
                                )
                                : (
                                    'Положение на карте → название'
                                )}
                        </p>


                        {currentPromptKind
                            === 'name' ? (
                            <>
                                <h3>
                                    {currentObject.title}
                                </h3>

                                <p className="messier-question-hint">
                                    Вспомните внешний вид
                                    объекта и его положение
                                    на карте неба.
                                </p>
                            </>
                        ) : (
                            <>
                                <p className="messier-question-title">
                                    Какой это объект
                                    Мессье?
                                </p>

                                {positionImageUrl ? (
                                    <img
                                        alt="
                                            Положение объекта
                                            Мессье на карте неба
                                        "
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
                                        Карта положения
                                        отсутствует.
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
                            Показать ответ
                        </button>
                    </div>
                ) : (
                    <div className="messier-answer">
                        <header className="messier-answer-header">
                            <div>
                                <p className="messier-card-kicker">
                                    Ответ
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
                                        Изображение объекта
                                    </figcaption>

                                    {objectImageUrl ? (
                                        <img
                                            alt={
                                                `Объект ${currentObject.title}`
                                            }
                                            decoding="async"
                                            src={
                                                objectImageUrl
                                            }
                                        />
                                    ) : (
                                        <div className="messier-missing-image">
                                            Фотография
                                            отсутствует
                                        </div>
                                    )}
                                </figure>


                                <figure className="messier-image-panel">
                                    <figcaption>
                                        Положение на карте
                                        неба
                                    </figcaption>

                                    {positionImageUrl ? (
                                        <img
                                            alt={
                                                `Положение ${currentObject.title} на карте неба`
                                            }
                                            decoding="async"
                                            src={
                                                positionImageUrl
                                            }
                                        />
                                    ) : (
                                        <div className="messier-missing-image">
                                            Карта положения
                                            отсутствует
                                        </div>
                                    )}
                                </figure>
                            </div>


                            <dl className="messier-details">
                                <div>
                                    <dt>
                                        Созвездие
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
                                        Прямое восхождение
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
                                        Склонение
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
                                Не знаю

                                <span>
                                    Серия обнулится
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
                                Знаю

                                <span>
                                    Серия станет{' '}
                                    {getNextStreak(
                                        currentProgress
                                            .streak,
                                    )}
                                    /{REQUIRED_STREAK}
                                </span>
                            </button>
                        </div>
                    </div>
                )}
            </article>


            <p className="messier-source-note">
                Карточки сделаны Сашей лапочкой
            </p>
        </section>
    )
}


export default MessierTrainer
