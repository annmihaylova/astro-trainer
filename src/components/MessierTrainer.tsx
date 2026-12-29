import {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from 'react'
import type { CSSProperties } from 'react'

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
import {
    constellationIau,
    constellationName,
} from '../data/constellations'
import { messierObjects } from '../data/messierObjects'
import type { MessierObject } from '../data/messierObjects'
import { vectorFromRaDec } from '../features/skycharts/math'
import { parseAngle } from '../features/skycharts/parseAngle'
import {
    createProjection,
    frameCamera,
} from '../features/skymap/camera'
import type { SkyCamera } from '../features/skymap/camera'
import { getCardSeed } from '../features/skymap/cardSeed'
import {
    useConstellationRegion,
} from '../features/skymap/constellationRegion'
import { getMessierLayout } from '../features/skymap/messierLayout'
import { messierPhotoSizes } from '../features/skymap/messierPhotoSizes'
import SkyMap from '../features/skymap/SkyMap'
import {
    setSkyLevel,
    useSkySettings,
} from '../features/skymap/skySettings'
import { useBox } from '../features/skymap/useBox'
import { useSkyView } from '../features/skymap/useSkyView'
import {
    useSafeArea,
    useViewportSize,
} from '../features/skymap/useViewportSize'
import { useProgressSaveQueue } from '../hooks/useProgressSaveQueue'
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
    getNextCheck,
    isCardLearned,
    migrateLegacyDirections,
    progressMapToServerItems,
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
import StreakPips from './trainer/StreakPips'
import StudyCard from './trainer/StudyCard'
import SkyLookOptions from './trainer/SkyLookOptions'
import TrainerScreen from './trainer/TrainerScreen'
import TrainerSettings from './trainer/TrainerSettings'
import TrainerStatus from './trainer/TrainerStatus'
import './trainer/trainer.css'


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
        title: 'Мессье',
        signInRequired: 'Войдите снова.',
        resetConfirm: 'Сбросить весь прогресс по объектам Мессье?',
        namePrompt: 'Как он выглядит и где находится?',
        whichObject: 'Какой это объект Мессье?',
        positionPromptAlt: 'Положение объекта Мессье на карте неба',
        objectAlt: (title: string) => `Объект ${title}`,
        positionAlt: (title: string) =>
            `Положение ${title} на карте неба`,
    },
    en: {
        title: 'Messier',
        signInRequired: 'Please sign in again.',
        resetConfirm: 'Reset all progress on Messier objects?',
        namePrompt: 'What does it look like, and where is it?',
        whichObject: 'Which Messier object is this?',
        positionPromptAlt: 'Position of a Messier object on the sky map',
        objectAlt: (title: string) => `Object ${title}`,
        positionAlt: (title: string) =>
            `Position of ${title} on the sky map`,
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

    return object.objectImage
        ? [getAssetUrl(object.objectImage)]
        : []
}


function MessierTrainer() {
    const { user } = useAuth()

    const userId =
        user?.id ?? null

    const t = useText(text)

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
                    currentText(text).signInRequired,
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


    async function resetProgress() {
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


    const isReady = !isProgressLoading && !loadError
    const { level } = useSkySettings()

    return (
        <TrainerScreen
            isReady={isReady}
            learned={learnedObjectsCount}
            queueLength={deck.queue.length}
            renderSettings={(close) => (
                <TrainerSettings
                    onClose={close}
                    onReset={() => void resetProgress()}
                    onShuffle={reshuffleRemainingObjects}
                    queueLength={deck.queue.length}
                    resetTitle={t.resetConfirm}
                >
                    <SkyLookOptions onChange={setSkyLevel} value={level} />
                </TrainerSettings>
            )}
            saveError={saveError}
            section="nabla"
            title={t.title}
            total={messierObjects.length}
        >
            {isReady && currentObject && currentPromptKind ? (
                <MessierCard
                    isAnswerVisible={isAnswerVisible}
                    isCheck={isCheck}
                    object={currentObject}
                    onAnswer={answerCurrentObject}
                    onReveal={() => setIsAnswerVisible(true)}
                    progress={currentProgress}
                    promptKind={currentPromptKind}
                />
            ) : (
                <TrainerStatus error={loadError} />
            )}
        </TrainerScreen>
    )
}


// «M42 (Orion Nebula)» — номер и собственное имя, если оно есть.
function splitTitle(title: string) {
    const [, number = title, name = ''] =
        /^(M\d+)\s*(?:\((?:The )?(.+)\))?$/.exec(title) ?? []

    return { number, name }
}


/*
 * Карточка объекта. Вид карты зависит от числа ответов,
 * поэтому при каждом повторе небо немного другое. Объект сразу
 * стоит там, где его не закроет фото: при ответе небо не сдвигается.
 */
function MessierCard({
    object,
    promptKind,
    progress,
    isCheck,
    isAnswerVisible,
    onReveal,
    onAnswer,
}: {
    object: MessierObject
    promptKind: PromptKind
    progress: ItemProgress | undefined
    isCheck: boolean
    isAnswerVisible: boolean
    onReveal: () => void
    onAnswer: (knowsAnswer: boolean) => void
}) {
    const t = useText(text)
    const language = useLanguage()
    const { number, name } = splitTitle(object.title)
    const { width, height } = useViewportSize()
    const safeArea = useSafeArea()
    const [photoWidth, photoHeight] =
        messierPhotoSizes[object.number] ?? [1, 1]
    const layout = useMemo(
        () => getMessierLayout(
            { width, height },
            photoWidth / photoHeight,
            safeArea,
        ),
        [height, photoHeight, photoWidth, safeArea, width],
    )
    const [panelRef, panelBox] = useBox<HTMLElement>()
    const region = useConstellationRegion(object.constellation)
    const raDeg = parseAngle(object.rightAscension) * 15
    const decDeg = parseAngle(object.declination)

    const frame = useCallback((camera: SkyCamera) => {
        const target = vectorFromRaDec(raDeg, decDeg)
        const part = region?.parts.find(({ contains }) => contains(target))

        return frameCamera(
            camera,
            { width, height },
            target,
            part?.rings[0] ?? [],
            layout.free,
        )
    }, [decDeg, height, layout, raDeg, region, width])

    const view = useSkyView(
        { raDeg, decDeg },
        getCardSeed(getProgressKey(object.number), progress),
        promptKind === 'name',
        isAnswerVisible,
        frame,
    )

    // Объект увели за край или под фото: ответ показывает его снова.
    function reveal() {
        const point = createProjection(view.camera, { width, height })
            .project(vectorFromRaDec(raDeg, decDeg))
        const { left, top, width: freeWidth, height: freeHeight } = layout.free

        if (
            !point
            || point.x < left
            || point.y < top
            || point.x > left + freeWidth
            || point.y > top + freeHeight
        ) {
            view.reset()
        }

        onReveal()
    }

    return (
        <StudyCard
            answer={(
                <figure
                    className="sky-panel messier-answer"
                    ref={panelRef}
                    style={{
                        '--photo-width': `${layout.photoWidth}px`,
                    } as CSSProperties}
                >
                    {object.objectImage ? (
                        <img
                            alt={t.objectAlt(number)}
                            decoding="async"
                            height={photoHeight}
                            src={getAssetUrl(object.objectImage)}
                            width={photoWidth}
                        />
                    ) : null}

                    <figcaption>
                        {name}

                        <StreakPips
                            isCheck={isCheck}
                            streak={progress?.streak ?? 0}
                        />
                    </figcaption>
                </figure>
            )}
            backdrop={(
                <SkyMap
                    answer={isAnswerVisible ? {
                        label: (
                            <>
                                <h2>{number}</h2>
                                <dl>
                                    <dt>α</dt>
                                    <dd>{object.rightAscension}</dd>
                                    <dt>δ</dt>
                                    <dd>{object.declination}</dd>
                                </dl>
                            </>
                        ),
                        constellation: constellationName(
                            constellationIau(object.constellation)
                                ?? object.constellation,
                            language,
                        ),
                        region: region ?? null,
                        open: layout.open,
                        cover: panelBox,
                    } : undefined}
                    ariaLabel={isAnswerVisible
                        ? t.positionAlt(number)
                        : t.positionPromptAlt}
                    canPanWithFinger={!isAnswerVisible}
                    fallbackImage={object.positionImage
                        ? getAssetUrl(object.positionImage)
                        : null}
                    isConcealed={promptKind === 'name' && !isAnswerVisible}
                    isWaiting={region === undefined}
                    kind="messier"
                    view={view}
                />
            )}
            isAnswerVisible={isAnswerVisible}
            onAnswer={onAnswer}
            onReveal={reveal}
            question={promptKind === 'name' ? (
                <>
                    <p className="study-term">{object.title}</p>
                    <p className="study-prompt">{t.namePrompt}</p>
                </>
            ) : (
                <p className="sky-panel sky-prompt">{t.whichObject}</p>
            )}
            scheme={view.look === 'chart' ? 'light' : 'dark'}
        />
    )
}


export default MessierTrainer
