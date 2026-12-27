import {
    useEffect,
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
import homeSky from '../data/homeSky.json'
import {
    mainStars,
    stars,
} from '../data/stars'
import type { Star } from '../data/stars'
import SkyMap from '../features/skymap/SkyMap'
import {
    setSkyLevel,
    useSkySettings,
} from '../features/skymap/skySettings'
import { useSkyView } from '../features/skymap/useSkyView'
import { useProgressSaveQueue } from '../hooks/useProgressSaveQueue'
import { useLanguage } from '../i18n/language'
import { starName } from '../i18n/localizedData'
import {
    currentText,
    defineText,
    useText,
} from '../i18n/text'
import {
    createRequestDeduper,
    getAssetUrl,
    getProgressErrorMessage,
} from '../progress/progressSync'
import { loadStarsMode, saveStarsMode } from '../progress/starsProgress'
import {
    applyTwoSidedAnswer,
    buildQueue,
    clearProgress,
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
import { getCardSeed } from '../features/skymap/cardSeed'
import StreakPips from './trainer/StreakPips'
import StudyCard from './trainer/StudyCard'
import DeckOptions from './trainer/DeckOptions'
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


const LEGACY_PROGRESS_STORAGE_KEY =
    'astro-trainer:stars-progress:v1'

const text = defineText({
    ru: {
        title: 'Звёзды',
        signInRequired: 'Войдите снова.',
        resetMain: (count: number) =>
            `Сбросить прогресс по ${count} основным звёздам?`,
        resetMainNote: 'В полной колоде он тоже пропадёт.',
        resetAll: (count: number) =>
            `Сбросить прогресс по всем ${count} звёздам?`,
        mainDeck: 'Основные',
        fullDeck: 'Все',
        namePrompt: 'Где она находится?',
        whichStar: 'Как называется эта звезда?',
        positionPromptAlt: 'Положение звезды на карте неба',
        positionAlt: (name: string) =>
            `Положение звезды ${name} на карте неба`,
    },
    en: {
        title: 'Stars',
        signInRequired: 'Please sign in again.',
        resetMain: (count: number) =>
            `Reset progress for the ${count} main stars?`,
        resetMainNote: 'It will be reset in the full deck too.',
        resetAll: (count: number) =>
            `Reset progress for all ${count} stars?`,
        mainDeck: 'Main',
        fullDeck: 'All',
        namePrompt: 'Where is it?',
        whichStar: 'Which star is this?',
        positionPromptAlt: 'Position of the star on the sky map',
        positionAlt: (name: string) =>
            `Position of ${name} on the sky map`,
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


// Координаты готовит scripts/build-home-sky.py: [α, δ, блеск].
const starPlaces =
    homeSky as unknown as Record<
        string,
        readonly [number, number, number]
    >


function StarsTrainer() {
    const { user } = useAuth()

    const userId =
        user?.id ?? null

    const t = useText(text)

    const [
        studyMode,
        setStudyMode,
    ] = useState<StarsStudyMode>(
        loadStarsMode,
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


    useEffect(() => saveStarsMode(studyMode), [studyMode])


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


    async function resetProgress():
        Promise<void> {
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


    const isReady = !isProgressLoading && !loadError
    const { level } = useSkySettings()

    return (
        <TrainerScreen
            isReady={isReady}
            learned={learnedStarsCount}
            queueLength={deck.queue.length}
            renderSettings={(close) => (
                <TrainerSettings
                    isDisabled={!isReady}
                    onClose={close}
                    onReset={() => void resetProgress()}
                    onShuffle={reshuffleRemainingStars}
                    queueLength={deck.queue.length}
                    resetNote={studyMode === 'main'
                        ? t.resetMainNote
                        : undefined}
                    resetTitle={studyMode === 'main'
                        ? t.resetMain(mainStars.length)
                        : t.resetAll(stars.length)}
                >
                    <SkyLookOptions onChange={setSkyLevel} value={level} />

                    <DeckOptions
                        isOn={(mode) => studyMode === mode}
                        onToggle={(mode) => void changeStudyMode(mode)}
                        options={(['main', 'all'] as const).map((mode) => ({
                            value: mode,
                            label: mode === 'main' ? t.mainDeck : t.fullDeck,
                            count: starIdsByMode[mode].length,
                        }))}
                        title={t.title}
                    />
                </TrainerSettings>
            )}
            saveError={saveError}
            section="nabla"
            title={t.title}
            total={activeStarIds.length}
        >
            {isReady && currentStar && currentPromptKind ? (
                <StarCard
                    isAnswerVisible={isAnswerVisible}
                    isCheck={isCheck}
                    onAnswer={answerCurrentStar}
                    onReveal={() => setIsAnswerVisible(true)}
                    progress={currentProgress}
                    promptKind={currentPromptKind}
                    star={currentStar}
                />
            ) : (
                <TrainerStatus error={loadError} />
            )}
        </TrainerScreen>
    )
}


/*
 * Карточка звезды. Вид карты зависит от числа ответов,
 * поэтому при каждом повторе небо немного другое.
 */
function StarCard({
    star,
    promptKind,
    progress,
    isCheck,
    isAnswerVisible,
    onReveal,
    onAnswer,
}: {
    star: Star
    promptKind: PromptKind
    progress: ItemProgress | undefined
    isCheck: boolean
    isAnswerVisible: boolean
    onReveal: () => void
    onAnswer: (knowsAnswer: boolean) => void
}) {
    const t = useText(text)
    const language = useLanguage()
    const name = starName(star, language)
    const [raDeg, decDeg] = starPlaces[star.id]
    const view = useSkyView(
        { raDeg, decDeg },
        getCardSeed(star.id, progress),
        promptKind === 'name',
        isAnswerVisible,
    )

    return (
        <StudyCard
            answer={(
                <header className="sky-panel study-answer-header">
                    <h2>
                        {name}
                        {' '}
                        <small>{star.designation}</small>
                    </h2>

                    <StreakPips
                        isCheck={isCheck}
                        streak={progress?.streak ?? 0}
                    />
                </header>
            )}
            backdrop={(
                <SkyMap
                    ariaLabel={isAnswerVisible
                        ? t.positionAlt(name)
                        : t.positionPromptAlt}
                    canPanWithFinger={!isAnswerVisible}
                    fallbackImage={getAssetUrl(star.image)}
                    isConcealed={promptKind === 'name' && !isAnswerVisible}
                    kind="star"
                    view={view}
                />
            )}
            isAnswerVisible={isAnswerVisible}
            onAnswer={onAnswer}
            onReveal={onReveal}
            question={promptKind === 'name' ? (
                <>
                    <p className="study-term">{name}</p>
                    <p className="study-prompt">{t.namePrompt}</p>
                </>
            ) : (
                <p className="sky-panel sky-prompt">{t.whichStar}</p>
            )}
            scheme={view.look === 'chart' ? 'light' : 'dark'}
        />
    )
}


export default StarsTrainer
