import {
    useEffect,
    useMemo,
    useState,
} from 'react'

import {
    getBlitzProgress,
    saveBlitzProgress,
} from '../api/blitzProgress'
import { getAccessToken } from '../auth/tokenStorage'
import { useAuth } from '../auth/useAuth'
import { blitzFormulaCategories } from '../data/blitzFormulas'
import type {
    BlitzLevel,
} from '../data/blitzFormulas'
import { useProgressSaveQueue } from '../hooks/useProgressSaveQueue'
import {
    blitzProgressToServerItems,
    blitzStudyCards,
    clearLegacyBlitzStorage,
    getBlitzCardIds,
    localizeBlitzStudyCard,
    loadBlitzCategories,
    saveBlitzCategories,
    serverItemsToBlitzProgress,
} from '../progress/blitzProgress'
import {
    getBlitzDifficulty,
    setBlitzLevels,
    useBlitzDifficulty,
} from '../progress/blitzDifficulty'
import { getProgressErrorMessage } from '../progress/progressSync'
import {
    applyAnswer,
    buildQueue,
    clearProgress,
    getNextCheck,
    isCardLearned,
    restoreQueue,
    shuffle,
} from '../progress/spacedRepetition'
import type {
    CardProgressMap,
    CheckState,
    DeckState,
} from '../progress/spacedRepetition'
import { useLanguage } from '../i18n/language'
import {
    currentText,
    defineText,
    useText,
} from '../i18n/text'
import BlitzCard from './BlitzCard'
import { addToPiles, EMPTY_PILES } from './blitzPiles'
import BlitzSettings from './BlitzSettings'
import type { BlitzChoice } from './BlitzSettings'
import TrainerNotice from './trainer/TrainerNotice'
import TrainerScreen from './trainer/TrainerScreen'
import TrainerStatus from './trainer/TrainerStatus'
import './BlitzFormulaTrainer.css'
import './trainer/trainer.css'


const text = defineText({
    ru: {
        title: 'Карточки',
        signIn: 'Войдите снова.',
        empty: 'Выберите формулы в настройках',
    },
    en: {
        title: 'Cards',
        signIn: 'Please sign in again.',
        empty: 'Choose formulas in Settings',
    },
})


/*
 * Тренажёр формул блица.
 *
 * Формула выучена после 8 «знаю» подряд,
 * выученные иногда возвращаются на проверку.
 * Все правила — в progress/spacedRepetition.ts.
 */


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


/*
 * Невыученные карточки выбранных
 * разделов и уровней.
 */
function getUnlearnedCardIds(
    progress: CardProgressMap,
    categories: readonly string[],
    levels: readonly BlitzLevel[],
): string[] {
    return getBlitzCardIds(
        categories,
        levels,
    ).filter(
        (id) =>
            !isCardLearned(progress, id),
    )
}


function BlitzFormulaTrainer() {
    const t = useText(text)
    const language = useLanguage()
    const { user } = useAuth()

    const userId =
        user?.id ?? null

    const [
        categories,
        setCategories,
    ] = useState<string[]>(
        loadBlitzCategories,
    )

    const { hidesGiven, levels } = useBlitzDifficulty()

    const [deck, setDeck] =
        useState<DeckState>({
            progress: {},
            queue: [],
        })

    const [check, setCheck] =
        useState<CheckState>({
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

    // Стопки по бокам: ответы с начала этой колоды.
    const [piles, setPiles] =
        useState(EMPTY_PILES)

    // Номер карточки на столе: одна формула может выпасть подряд.
    const [turn, setTurn] = useState(0)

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
                    currentText(text).signIn,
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
                    getBlitzDifficulty().levels

                const nextDeck: DeckState = {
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
                    getNextCheck(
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

    const currentStreak = currentCard
        ? deck.progress[currentCard.id]?.streak ?? 0
        : 0

    const activeCardIds =
        getBlitzCardIds(
            categories,
            levels,
        )

    const learnedActiveCount =
        activeCardIds.filter(
            (id) =>
                isCardLearned(
                    deck.progress,
                    id,
                ),
        ).length

    function commitDeck(
        nextDeck: DeckState,
        nextCheck: CheckState,
    ) {
        setDeck(nextDeck)
        setCheck(nextCheck)
        persistDeck(nextDeck)
        setIsAnswerVisible(false)
        setTurn(turn + 1)
    }


    function answerCurrent(
        knowsFormula: boolean,
    ) {
        if (!currentCard) {
            return
        }

        const nextDeck =
            applyAnswer(
                deck,
                currentCard.id,
                knowsFormula,
            )

        commitDeck(
            nextDeck,
            getNextCheck(
                nextDeck,
                activeCardIds,
                isCheck
                    ? 0
                    : check.cardsSinceCheck + 1,
                currentCard.id,
            ),
        )

        setPiles(addToPiles(piles, {
            turn,
            card: currentCard,
            streak: currentStreak,
            isCheck,
            isKnown: knowsFormula,
        }))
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
                queue: buildQueue(
                    deck.queue,
                    deck.progress,
                ),
            },
            {
                ...check,
                cardId: null,
            },
        )
        setPiles(EMPTY_PILES)
    }


    function restartDeck() {
        commitDeck(
            {
                progress: clearProgress(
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
        setPiles(EMPTY_PILES)
    }


    // Новая колода: другие разделы или уровни формул.
    function startDeck(
        nextCategories: string[],
        nextLevels: readonly BlitzLevel[],
    ) {
        const nextDeck: DeckState = {
            ...deck,
            queue: buildQueue(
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
            getNextCheck(
                nextDeck,
                getBlitzCardIds(
                    nextCategories,
                    nextLevels,
                ),
                0,
                null,
            ),
        )
        setPiles(EMPTY_PILES)
    }


    // Выбор в настройках действует сразу.
    function changeDeck(next: BlitzChoice) {
        const nextCategories = blitzFormulaCategories.filter(
            (category) => next.categories.includes(category),
        )

        setCategories(nextCategories)
        saveBlitzCategories(nextCategories)
        setBlitzLevels([...next.levels])
        startDeck(nextCategories, next.levels)
    }


    const isReady = !isProgressLoading && !loadError

    return (
        <TrainerScreen
            isReady={isReady}
            learned={learnedActiveCount}
            queueLength={deck.queue.length}
            renderSettings={(close) => (
                <BlitzSettings
                    choice={{ categories, levels }}
                    onChange={changeDeck}
                    onClose={close}
                    onReset={restartDeck}
                    onShuffle={reshuffleRemaining}
                    queueLength={deck.queue.length}
                />
            )}
            saveError={saveError}
            section="blitz"
            title={t.title}
            total={activeCardIds.length}
        >
            {isReady && currentCard ? (
                <BlitzCard
                    card={currentCard}
                    hidesGiven={hidesGiven}
                    isAnswerVisible={isAnswerVisible}
                    isCheck={isCheck}
                    onAnswer={answerCurrent}
                    onReveal={() => setIsAnswerVisible(true)}
                    piles={piles}
                    // сама карточка и две под ней
                    remaining={deck.queue.length - Number(!isCheck)}
                    streak={currentStreak}
                    turn={turn}
                />
            ) : isReady ? (
                <TrainerNotice>
                    <h2>{t.empty}</h2>
                </TrainerNotice>
            ) : (
                <TrainerStatus error={loadError} />
            )}
        </TrainerScreen>
    )
}


export default BlitzFormulaTrainer
