import {
    getReviewGap,
    insertAfterGap,
    shuffle,
} from './spacedRepetition'


/*
 * Интервальное повторение формул блица.
 *
 * Правила:
 * - карточка выучена после
 *   BLITZ_REQUIRED_STREAK «знаю» подряд
 *   и тогда уходит из очереди;
 * - «знаю» на новой карточке сразу даёт
 *   серию BLITZ_FAST_START_STREAK: время
 *   уходит на то, что ещё не выучено;
 * - «знаю» ставит карточку в очередь
 *   на место BLITZ_REVIEW_GAPS[серия - 1]:
 *   интервалы растут медленнее, чем
 *   у Мессье и звёзд;
 * - «не знаю» обнуляет серию и возвращает
 *   карточку через BLITZ_WRONG_ANSWER_GAP;
 * - примерно каждая BLITZ_CHECK_INTERVAL-я
 *   карточка — проверка: случайная выученная
 *   из выбранной колоды. Если очередь пуста,
 *   идут одни проверки, а если в ней осталась
 *   только что показанная карточка, проверка
 *   встаёт между её повторами;
 * - «знаю» на проверке ничего не меняет,
 *   «не знаю» возвращает карточку в очередь
 *   с серией BLITZ_FAILED_CHECK_STREAK.
 *
 * Выученные карточки в очередь не попадают:
 * проверка показывается вместо первой
 * карточки очереди, не трогая её.
 *
 * Модуль чистый: без React, сети
 * и localStorage.
 */


export type BlitzCardProgress = {
    streak: number
    correctAnswers: number
    wrongAnswers: number
    learned: boolean
}


export type BlitzProgressMap = Record<
    string,
    BlitzCardProgress
>


export type BlitzDeckState = {
    progress: BlitzProgressMap
    queue: string[]
}


/*
 * Состояние проверок. Живёт только
 * до перезагрузки страницы.
 */
export type BlitzCheckState = {
    /*
     * Выученная карточка, которую показываем
     * сейчас. null — идёт обычная очередь.
     */
    cardId: string | null

    /*
     * Сколько обычных карточек показано
     * после последней проверки.
     */
    cardsSinceCheck: number
}


/*
 * Совпадает с BLITZ_REQUIRED_STREAK
 * в backend/app/schemas.py.
 */
export const BLITZ_REQUIRED_STREAK = 8


/*
 * Место в очереди, а не точное число карточек:
 * другие возвращённые карточки встают раньше
 * и отодвигают эту. Места подобраны симуляцией
 * на 479 формулах так, чтобы на деле карточка
 * возвращалась примерно через
 * 5, 6, 9, 14, 17, 22 и 35 карточек.
 */
export const BLITZ_REVIEW_GAPS = [
    4,
    5,
    7,
    10,
    11,
    13,
    16,
] as const


export const BLITZ_WRONG_ANSWER_GAP = 3
export const BLITZ_CHECK_INTERVAL = 10
export const BLITZ_FAILED_CHECK_STREAK = 3


/*
 * Совпадает с BLITZ_FAST_START_STREAK
 * в backend/app/schemas.py.
 */
export const BLITZ_FAST_START_STREAK = 4


export function isBlitzCardLearned(
    progress: BlitzProgressMap,
    cardId: string,
): boolean {
    return progress[cardId]?.learned ?? false
}


export function getAnsweredBlitzProgress(
    current: BlitzCardProgress | undefined,
    knowsFormula: boolean,
): BlitzCardProgress {
    const previousStreak =
        current?.streak ?? 0

    let streak: number

    if (!current && knowsFormula) {
        streak = BLITZ_FAST_START_STREAK
    } else if (knowsFormula) {
        streak = Math.min(
            previousStreak + 1,
            BLITZ_REQUIRED_STREAK,
        )
    } else if (current?.learned) {
        streak = BLITZ_FAILED_CHECK_STREAK
    } else {
        streak = 0
    }

    return {
        streak,

        correctAnswers:
            (current?.correctAnswers ?? 0)
            + (knowsFormula ? 1 : 0),

        wrongAnswers:
            (current?.wrongAnswers ?? 0)
            + (knowsFormula ? 0 : 1),

        learned:
            streak >= BLITZ_REQUIRED_STREAK,
    }
}


/*
 * Ответ на показанную карточку: первую
 * в очереди или выученную (проверка).
 */
export function applyBlitzAnswer(
    deck: BlitzDeckState,
    cardId: string,
    knowsFormula: boolean,
): BlitzDeckState {
    const answered =
        getAnsweredBlitzProgress(
            deck.progress[cardId],
            knowsFormula,
        )

    const queue =
        deck.queue.filter(
            (id) => id !== cardId,
        )

    return {
        progress: {
            ...deck.progress,
            [cardId]: answered,
        },

        queue: answered.learned
            ? queue
            : insertAfterGap(
                  queue,
                  cardId,
                  knowsFormula
                      ? getReviewGap(
                            BLITZ_REVIEW_GAPS,
                            answered.streak,
                        )
                      : BLITZ_WRONG_ANSWER_GAP,
              ),
    }
}


/*
 * Решает, будет ли следующая карточка
 * проверкой. cardsSinceCheck — сколько обычных
 * карточек уже показано после последней
 * проверки, lastCardId — только что отвеченная.
 */
export function getNextBlitzCheck(
    deck: BlitzDeckState,
    activeCardIds: readonly string[],
    cardsSinceCheck: number,
    lastCardId: string | null,
): BlitzCheckState {
    const learnedIds =
        activeCardIds.filter(
            (id) =>
                isBlitzCardLearned(
                    deck.progress,
                    id,
                ),
        )

    /*
     * Пока проверять нечего, счёт не идёт:
     * первая выученная карточка не должна
     * вернуться на проверку сразу же.
     */
    if (learnedIds.length === 0) {
        return {
            cardId: null,
            cardsSinceCheck: 0,
        }
    }

    const isQueueEmpty =
        deck.queue.length === 0

    /*
     * В очереди одна карточка: без проверки
     * она показалась бы два раза подряд.
     */
    const wouldRepeat =
        !isQueueEmpty
        && deck.queue[0] === lastCardId

    if (
        !isQueueEmpty
        && !wouldRepeat
        && cardsSinceCheck
            < BLITZ_CHECK_INTERVAL - 1
    ) {
        return {
            cardId: null,
            cardsSinceCheck,
        }
    }

    const otherIds =
        learnedIds.filter(
            (id) => id !== lastCardId,
        )

    /*
     * Выучена только что показанная карточка:
     * проверим её чуть позже. Если больше
     * показывать нечего, придётся повторить.
     */
    if (
        otherIds.length === 0
        && !isQueueEmpty
    ) {
        return {
            cardId: null,
            cardsSinceCheck,
        }
    }

    const candidates =
        otherIds.length > 0
            ? otherIds
            : learnedIds

    return {
        cardId:
            candidates[
                Math.floor(
                    Math.random()
                    * candidates.length,
                )
            ],
        cardsSinceCheck: 0,
    }
}


/*
 * Новая очередь: сначала начатые формулы,
 * потом новые, и те и другие вперемешку.
 * Если разбросать начатые по всей колоде,
 * они вернутся слишком поздно.
 */
export function buildBlitzQueue(
    unlearnedCardIds: readonly string[],
    progress: BlitzProgressMap,
): string[] {
    const started =
        unlearnedCardIds.filter(
            (id) => id in progress,
        )

    const fresh =
        unlearnedCardIds.filter(
            (id) => !(id in progress),
        )

    return [
        ...shuffle(started),
        ...shuffle(fresh),
    ]
}


/*
 * «Начать заново»: карточки выбранной
 * колоды снова становятся не начатыми.
 */
export function clearBlitzProgress(
    progress: BlitzProgressMap,
    cardIds: readonly string[],
): BlitzProgressMap {
    const cleared = new Set(cardIds)

    return Object.fromEntries(
        Object.entries(progress).filter(
            ([id]) => !cleared.has(id),
        ),
    )
}
