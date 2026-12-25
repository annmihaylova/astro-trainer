/*
 * Общая логика интервального повторения
 * для формул блица, Мессье и звёзд.
 *
 * Правила:
 * - карточка выучена после REQUIRED_STREAK
 *   «знаю» подряд и тогда уходит из очереди;
 * - «знаю» на новой карточке сразу даёт
 *   серию FAST_START_STREAK: время уходит
 *   на то, что ещё не выучено;
 * - «знаю» ставит карточку в очередь
 *   на место REVIEW_GAPS[серия - 1];
 * - «не знаю» обнуляет серию и возвращает
 *   карточку через WRONG_ANSWER_GAP;
 * - примерно каждая CHECK_INTERVAL-я
 *   карточка — проверка: случайная выученная
 *   из выбранной колоды. Если очередь пуста,
 *   идут одни проверки, а если в ней осталась
 *   только что показанная карточка, проверка
 *   встаёт между её повторами;
 * - «знаю» на проверке оставляет карточку
 *   выученной, «не знаю» возвращает её
 *   в очередь с серией FAILED_CHECK_STREAK.
 *
 * Выученные карточки в очередь не попадают:
 * проверка показывается вместо первой
 * карточки очереди, не трогая её.
 *
 * У Мессье и звёзд есть два направления
 * вопроса с одной общей серией: после
 * правильного ответа (и на проверке тоже)
 * они меняются, после ошибки остаются
 * прежними.
 *
 * Модуль чистый: без React, сети
 * и localStorage.
 */


export type PromptKind = 'name' | 'position'


export type CardProgress = {
    streak: number
    correctAnswers: number
    wrongAnswers: number
    learned: boolean
}


/*
 * Карточка с двумя направлениями вопроса.
 */
export type ItemProgress = CardProgress & {
    nextPromptKind: PromptKind
}


export type CardProgressMap = Record<
    string,
    CardProgress
>


export type ProgressMap = Record<
    string,
    ItemProgress
>


export type DeckState<
    T extends CardProgress = CardProgress,
> = {
    progress: Record<string, T>
    queue: string[]
}


/*
 * Состояние проверок. Живёт только
 * до перезагрузки страницы.
 */
export type CheckState = {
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
 * Формат элемента прогресса на сервере.
 * Совпадает с MessierProgressItem
 * и StarsProgressItem.
 */
export type ServerProgressItem = {
    item_id: string
    streak: number
    correct_answers: number
    wrong_answers: number
    learned: boolean
    next_prompt_kind: PromptKind
}


/*
 * Совпадает с REQUIRED_STREAK
 * в backend/app/schemas.py.
 */
export const REQUIRED_STREAK = 8


/*
 * Место в очереди, а не точное число карточек:
 * другие возвращённые карточки встают раньше
 * и отодвигают эту. Места подобраны симуляцией
 * на 479 формулах так, чтобы на деле карточка
 * возвращалась примерно через
 * 5, 6, 9, 14, 17, 22 и 35 карточек.
 */
export const REVIEW_GAPS = [
    4,
    5,
    7,
    10,
    11,
    13,
    16,
] as const


export const WRONG_ANSWER_GAP = 3
export const CHECK_INTERVAL = 10
export const FAILED_CHECK_STREAK = 3


/*
 * Совпадает с FAST_START_STREAK
 * в backend/app/schemas.py.
 */
export const FAST_START_STREAK = 4


export function shuffle<T>(
    items: readonly T[],
): T[] {
    const result = [...items]

    for (
        let index = result.length - 1;
        index > 0;
        index -= 1
    ) {
        const randomIndex = Math.floor(
            Math.random() * (index + 1),
        )

        const temporary = result[index]

        result[index] =
            result[randomIndex]

        result[randomIndex] =
            temporary
    }

    return result
}


export function getOppositePromptKind(
    promptKind: PromptKind,
): PromptKind {
    return promptKind === 'name'
        ? 'position'
        : 'name'
}


export function isCardLearned(
    progress: CardProgressMap,
    cardId: string,
): boolean {
    return progress[cardId]?.learned ?? false
}


/*
 * Новое состояние карточки после ответа.
 * current — undefined, если на карточку
 * ещё не отвечали.
 */
export function getAnsweredProgress(
    current: CardProgress | undefined,
    knowsAnswer: boolean,
): CardProgress {
    const previousStreak =
        current?.streak ?? 0

    let streak: number

    if (!current && knowsAnswer) {
        streak = FAST_START_STREAK
    } else if (knowsAnswer) {
        streak = Math.min(
            previousStreak + 1,
            REQUIRED_STREAK,
        )
    } else if (current?.learned) {
        streak = FAILED_CHECK_STREAK
    } else {
        streak = 0
    }

    return {
        streak,

        correctAnswers:
            (current?.correctAnswers ?? 0)
            + (knowsAnswer ? 1 : 0),

        wrongAnswers:
            (current?.wrongAnswers ?? 0)
            + (knowsAnswer ? 0 : 1),

        learned:
            streak >= REQUIRED_STREAK,
    }
}


/*
 * Место карточки в очереди после «знаю».
 */
function getReviewGap(
    streak: number,
): number {
    return REVIEW_GAPS[
        Math.min(
            streak - 1,
            REVIEW_GAPS.length - 1,
        )
    ]
}


/*
 * Вставляет карточку так, чтобы перед ней
 * было gap карточек (или в конец, если
 * очередь короче).
 */
function insertAfterGap<T>(
    queue: readonly T[],
    item: T,
    gap: number,
): T[] {
    const result = [...queue]

    result.splice(
        Math.min(gap, result.length),
        0,
        item,
    )

    return result
}


function placeAnsweredCard<
    T extends CardProgress,
>(
    deck: DeckState<T>,
    cardId: string,
    answered: T,
    knowsAnswer: boolean,
): DeckState<T> {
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
                  knowsAnswer
                      ? getReviewGap(
                            answered.streak,
                        )
                      : WRONG_ANSWER_GAP,
              ),
    }
}


/*
 * Ответ на показанную карточку: первую
 * в очереди или выученную (проверка).
 */
export function applyAnswer(
    deck: DeckState,
    cardId: string,
    knowsAnswer: boolean,
): DeckState {
    return placeAnsweredCard(
        deck,
        cardId,
        getAnsweredProgress(
            deck.progress[cardId],
            knowsAnswer,
        ),
        knowsAnswer,
    )
}


/*
 * То же для карточки с двумя направлениями.
 * promptKind — направление, которое сейчас
 * показано.
 *
 * После ошибки оно остаётся прежним, чтобы
 * повторить именно невыученное направление.
 */
export function applyTwoSidedAnswer(
    deck: DeckState<ItemProgress>,
    cardId: string,
    promptKind: PromptKind,
    knowsAnswer: boolean,
): DeckState<ItemProgress> {
    return placeAnsweredCard(
        deck,
        cardId,
        {
            ...getAnsweredProgress(
                deck.progress[cardId],
                knowsAnswer,
            ),

            nextPromptKind:
                knowsAnswer
                    ? getOppositePromptKind(
                          promptKind,
                      )
                    : promptKind,
        },
        knowsAnswer,
    )
}


/*
 * Решает, будет ли следующая карточка
 * проверкой. cardsSinceCheck — сколько обычных
 * карточек уже показано после последней
 * проверки, lastCardId — только что отвеченная.
 */
export function getNextCheck(
    deck: DeckState,
    activeCardIds: readonly string[],
    cardsSinceCheck: number,
    lastCardId: string | null,
): CheckState {
    const learnedIds =
        activeCardIds.filter(
            (id) =>
                isCardLearned(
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
            < CHECK_INTERVAL - 1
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
 * Новая очередь: сначала начатые карточки,
 * потом новые, и те и другие вперемешку.
 * Если разбросать начатые по всей колоде,
 * они вернутся слишком поздно.
 */
export function buildQueue(
    unlearnedCardIds: readonly string[],
    progress: CardProgressMap,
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
 * «Начать заново»: выбранные карточки
 * снова становятся не начатыми.
 */
export function clearProgress<
    T extends CardProgress,
>(
    progress: Record<string, T>,
    cardIds: readonly string[],
): Record<string, T> {
    const cleared = new Set(cardIds)

    return Object.fromEntries(
        Object.entries(progress).filter(
            ([id]) => !cleared.has(id),
        ),
    )
}


/*
 * Очередь из сохранённой: остаются только
 * разрешённые (невыученные) карточки без
 * повторов, недостающие добавляются в конец
 * в случайном порядке.
 */
export function restoreQueue<T>(
    unlearnedItems: readonly T[],
    savedQueue: readonly T[],
): T[] {
    const allowedItems =
        new Set(unlearnedItems)

    const restoredQueue: T[] = []
    const restoredItems = new Set<T>()

    for (const item of savedQueue) {
        if (
            !allowedItems.has(item)
            || restoredItems.has(item)
        ) {
            continue
        }

        restoredQueue.push(item)
        restoredItems.add(item)
    }

    const missingItems =
        unlearnedItems.filter(
            (item) =>
                !restoredItems.has(item),
        )

    return [
        ...restoredQueue,
        ...shuffle(missingItems),
    ]
}


export function serverItemsToProgressMap(
    items: readonly ServerProgressItem[],
): ProgressMap {
    const result: ProgressMap = {}

    for (const item of items) {
        result[item.item_id] = {
            streak: item.streak,
            correctAnswers:
                item.correct_answers,
            wrongAnswers:
                item.wrong_answers,
            learned: item.learned,
            nextPromptKind:
                item.next_prompt_kind,
        }
    }

    return result
}


/*
 * getOrder задаёт порядок элементов
 * в запросе (по номеру объекта или
 * по порядку звёзд в колоде).
 */
export function progressMapToServerItems(
    progress: ProgressMap,
    getOrder: (itemId: string) => number,
): ServerProgressItem[] {
    return Object.entries(progress)
        .map((
            [itemId, itemProgress],
        ) => ({
            item_id: itemId,
            streak:
                itemProgress.streak,
            correct_answers:
                itemProgress
                    .correctAnswers,
            wrong_answers:
                itemProgress
                    .wrongAnswers,
            learned:
                itemProgress.learned,
            next_prompt_kind:
                itemProgress
                    .nextPromptKind,
        }))
        .sort((firstItem, secondItem) => {
            return (
                getOrder(firstItem.item_id)
                - getOrder(secondItem.item_id)
            )
        })
}


/*
 * Перенос старого формата, где у каждого
 * направления была своя серия.
 *
 * Считаем максимально возможную
 * чередующуюся серию из старых
 * независимых серий.
 *
 * Например:
 * name = 4, position = 4 → 8
 * name = 10, position = 0 → 1
 * name = 3, position = 2 → 5
 */
export function migrateLegacyDirections(
    nameProgress:
        CardProgress | undefined,
    positionProgress:
        CardProgress | undefined,
    defaultPromptKind: PromptKind,
): ItemProgress | null {
    if (
        !nameProgress
        && !positionProgress
    ) {
        return null
    }

    const nameStreak =
        nameProgress?.streak ?? 0

    const positionStreak =
        positionProgress?.streak ?? 0

    const completedPairs = Math.min(
        nameStreak,
        positionStreak,
    )

    const hasExtraAnswer =
        nameStreak === positionStreak
            ? 0
            : 1

    const streak = Math.min(
        REQUIRED_STREAK,
        completedPairs * 2
            + hasExtraAnswer,
    )

    let nextPromptKind: PromptKind

    if (nameStreak < positionStreak) {
        nextPromptKind = 'name'
    } else if (
        positionStreak < nameStreak
    ) {
        nextPromptKind = 'position'
    } else {
        nextPromptKind = defaultPromptKind
    }

    return {
        streak,
        correctAnswers:
            (nameProgress?.correctAnswers ?? 0)
            + (positionProgress?.correctAnswers ?? 0),
        wrongAnswers:
            (nameProgress?.wrongAnswers ?? 0)
            + (positionProgress?.wrongAnswers ?? 0),
        learned:
            streak >= REQUIRED_STREAK,
        nextPromptKind,
    }
}
