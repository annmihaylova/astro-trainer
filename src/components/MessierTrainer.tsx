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
import { constellationLabel } from '../data/constellationNames'
import { messierObjects } from '../data/messierObjects'
import type { MessierObject } from '../data/messierObjects'
import { useFlashcardControls } from '../hooks/useFlashcardControls'
import { useProgressSaveQueue } from '../hooks/useProgressSaveQueue'
import { useTouchLayout } from '../hooks/useTouchLayout'
import { useLanguage } from '../i18n/language'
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
    applyTwoSidedAnswer,
    buildQueue,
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
        allLearned:
            'Все объекты выучены, дальше идут проверки:'
            + ' после ответа «Не знаю» объект вернётся'
            + ' в очередь.',
        checkStatus: 'Проверка выученного объекта',
        newStatus: 'Новый объект',
        inQueue: 'Объектов в очереди',
        learnedObjects: 'Выучено объектов',
        objectStreak: 'Серия объекта',
        shuffle: 'Перемешать',
        resetProgress: 'Сбросить прогресс',
        trainingNote: (streak: number) =>
            'Направления чередуются автоматически.'
            + ` Объект считается выученным после серии из ${streak}`
            + ' правильных ответов подряд, а потом иногда'
            + ' возвращается на проверку.',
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
        streakHint: (streak: number, required: number) =>
            `Серия станет ${streak}/${required}`,
        staysLearnedHint: 'Объект останется выученным',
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
        allLearned:
            'You have learned every object.'
            + ' Now come the checks: if you answer'
            + ' “I don\'t know”, the object goes back'
            + ' into the queue.',
        checkStatus: 'Checking a learned object',
        newStatus: 'New object',
        inQueue: 'Objects in queue',
        learnedObjects: 'Objects learned',
        objectStreak: 'Object streak',
        shuffle: 'Shuffle',
        resetProgress: 'Reset progress',
        trainingNote: (streak: number) =>
            'Directions alternate automatically.'
            + ` An object counts as learned after ${streak}`
            + ' correct answers in a row and then comes back'
            + ' for a check from time to time.',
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
        streakHint: (streak: number, required: number) =>
            `The streak becomes ${streak}/${required}`,
        staysLearnedHint: 'The object stays learned',
    },
})


const getProgressKey =
    getMessierProgressKey


const objectsById = new Map(
    messierObjects.map((object) => [
        getProgressKey(object.number),
        object,
    ]),
)


const objectIds =
    messierObjects.map(
        (object) =>
            getProgressKey(object.number),
    )


function getDefaultPromptKind(
    objectNumber: number,
): PromptKind {
    return objectNumber % 2 === 0
        ? 'position'
        : 'name'
}


function getUnlearnedObjectIds(
    progress: ProgressMap,
): string[] {
    return objectIds.filter(
        (id) => !isCardLearned(progress, id),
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


/*
 * Старая локальная очередь хранила
 * номера объектов, а не их id.
 */
function loadQueue(
    progress: ProgressMap,
): string[] {
    const unlearnedObjectIds =
        getUnlearnedObjectIds(progress)

    try {
        const savedQueue: unknown =
            JSON.parse(
                localStorage.getItem(
                    QUEUE_STORAGE_KEY,
                ) ?? 'null',
            )

        if (!Array.isArray(savedQueue)) {
            return buildQueue(
                unlearnedObjectIds,
                progress,
            )
        }

        return restoreQueue(
            unlearnedObjectIds,
            savedQueue
                .filter(
                    (value): value is number =>
                        typeof value === 'number',
                )
                .map(getProgressKey),
        )
    } catch {
        return buildQueue(
            unlearnedObjectIds,
            progress,
        )
    }
}


function getObjectOrder(
    itemId: string,
): number {
    return Number(itemId.slice(1))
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

                        queue: localQueue,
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

    const language = useLanguage()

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

                const restoredDeck = {
                    progress: restoredProgress,
                    queue: restoreQueue(
                        getUnlearnedObjectIds(
                            restoredProgress,
                        ),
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
                        objectIds,
                        0,
                        null,
                    ),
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
                    deck.progress,
                    getObjectOrder,
                ),

            queue: deck.queue,
        }

        enqueueSave(
            (token) =>
                saveMessierProgress(
                    token,
                    payload,
                ),
        )
    }, [
        deck,
        hasLoadedServerProgress,
        userId,
        enqueueSave,
    ])


    /*
     * Проверка выученного объекта показывается
     * вместо первой карточки очереди.
     */
    const currentObjectId =
        check.cardId
        ?? deck.queue[0]


    const currentObject =
        currentObjectId === undefined
            ? undefined
            : objectsById.get(
                  currentObjectId,
              )


    const isCheck =
        check.cardId !== null


    /*
     * undefined — на карточку
     * ещё не отвечали.
     */
    const currentProgress:
        ItemProgress | undefined =
            currentObjectId === undefined
                ? undefined
                : deck.progress[
                      currentObjectId
                  ]


    const currentPromptKind =
        currentObject
            ? (
                  currentProgress?.nextPromptKind
                  ?? getDefaultPromptKind(
                      currentObject.number,
                  )
              )
            : undefined


    const learnedObjectsCount =
        objectIds.filter(
            (id) =>
                isCardLearned(
                    deck.progress,
                    id,
                ),
        ).length


    const hasCurrentCard =
        !isProgressLoading
        && !loadError
        && currentObject !== undefined


    /*
     * Картинки текущей карточки и следующей
     * в очереди загружаются заранее.
     */
    const nextObjectId =
        deck.queue[isCheck ? 0 : 1]

    const preloadKey = [
        ...getObjectImageUrls(
            currentObject,
        ),
        ...getObjectImageUrls(
            nextObjectId === undefined
                ? undefined
                : objectsById.get(
                      nextObjectId,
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
            currentObjectId === undefined
            || !currentPromptKind
        ) {
            return
        }

        const nextDeck =
            applyTwoSidedAnswer(
                deck,
                currentObjectId,
                currentPromptKind,
                knowsAnswer,
            )

        setDeck(nextDeck)

        setCheck(
            getNextCheck(
                nextDeck,
                objectIds,
                isCheck
                    ? 0
                    : check.cardsSinceCheck + 1,
                currentObjectId,
            ),
        )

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

            setDeck({
                progress: {},
                queue: shuffle(objectIds),
            })

            setCheck({
                cardId: null,
                cardsSinceCheck: 0,
            })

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


    /*
     * Если сейчас показана проверка, она
     * уступает место первой карточке
     * перемешанной очереди.
     */
    function reshuffleRemainingObjects() {
        setDeck({
            ...deck,
            queue: buildQueue(
                deck.queue,
                deck.progress,
            ),
        })

        setCheck({
            ...check,
            cardId: null,
        })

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


    /*
     * Колода не заканчивается: когда всё
     * выучено, идут проверки. Условие
     * нужно только для типов.
     */
    if (
        !currentObject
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
                <p className="messier-card-status">
                    {isCheck
                        ? t.checkStatus
                        : t.newStatus}
                </p>
            )
            : null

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
                        {deck.queue.length}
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
                        {/* До ответа серия была бы подсказкой. */}
                        {isAnswerVisible
                            ? `${currentProgress?.streak ?? 0}/${REQUIRED_STREAK}`
                            : '–'}
                    </strong>
                </div>


                <div className="messier-toolbar-actions">
                    <button
                        className="btn"
                        disabled={
                            deck.queue.length === 0
                        }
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

            {deck.queue.length === 0 ? (
                <p className="messier-training-note">
                    {t.allLearned}
                </p>
            ) : null}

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

                                {cardStatus}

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
                                        {constellationLabel(
                                            currentObject
                                                .constellation,
                                            language,
                                        )}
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
                                    {isCheck
                                        ? t.streakHint(
                                              streakAfterWrong,
                                              REQUIRED_STREAK,
                                          )
                                        : t.dontKnowHint}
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
                                    {isCheck
                                        ? t.staysLearnedHint
                                        : t.streakHint(
                                              streakAfterCorrect,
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
