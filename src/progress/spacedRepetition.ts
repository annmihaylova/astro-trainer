/*
 * Общая логика интервального повторения
 * для колод Мессье и звёзд.
 *
 * Правила:
 * - у карточки два направления вопроса,
 *   после правильного ответа они меняются,
 *   после ошибки остаются прежними;
 * - одна общая серия на карточку, карточка
 *   выучена после REQUIRED_STREAK правильных
 *   ответов подряд;
 * - ошибка обнуляет серию и возвращает
 *   карточку через одну позицию;
 * - правильный ответ возвращает карточку
 *   через REVIEW_GAPS[серия - 1] позиций.
 *
 * Модуль чистый: без React, сети
 * и localStorage.
 */


export type PromptKind = 'name' | 'position'


export type ItemProgress = {
    streak: number
    correctAnswers: number
    wrongAnswers: number
    learned: boolean
    nextPromptKind: PromptKind
}


export type ProgressMap = Record<
    string,
    ItemProgress
>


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


type LegacyDirectionProgress = {
    streak: number
    correctAnswers: number
    wrongAnswers: number
    learned: boolean
}


export const REQUIRED_STREAK = 16


export const REVIEW_GAPS = [
    5,
    7,
    10,
    15,
    20,
    30,
    40,
    50,
    80,
    120,
] as const


/*
 * После ошибки карточка возвращается
 * через одну позицию.
 */
const WRONG_ANSWER_GAP = 1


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


export function createDefaultProgress(
    nextPromptKind: PromptKind,
): ItemProgress {
    return {
        streak: 0,
        correctAnswers: 0,
        wrongAnswers: 0,
        learned: false,
        nextPromptKind,
    }
}


export function getNextStreak(
    currentStreak: number,
): number {
    return Math.min(
        currentStreak + 1,
        REQUIRED_STREAK,
    )
}


/*
 * Новое состояние карточки после ответа.
 */
export function getAnsweredProgress(
    current: ItemProgress,
    knowsAnswer: boolean,
): ItemProgress {
    const streak =
        knowsAnswer
            ? getNextStreak(
                  current.streak,
              )
            : 0

    return {
        streak,

        correctAnswers:
            current.correctAnswers
            + (knowsAnswer ? 1 : 0),

        wrongAnswers:
            current.wrongAnswers
            + (knowsAnswer ? 0 : 1),

        learned:
            knowsAnswer
            && streak >= REQUIRED_STREAK,

        /*
         * После правильного ответа
         * направление меняется.
         *
         * После ошибки остаётся прежним,
         * чтобы пользователь повторил
         * именно невыученное направление.
         */
        nextPromptKind:
            knowsAnswer
                ? getOppositePromptKind(
                      current.nextPromptKind,
                  )
                : current.nextPromptKind,
    }
}


/*
 * Интервал после правильного ответа:
 * gaps[серия - 1], дальше — последний.
 */
export function getReviewGap(
    gaps: readonly number[],
    streak: number,
): number {
    return gaps[
        Math.min(
            streak - 1,
            gaps.length - 1,
        )
    ]
}


/*
 * Вставляет карточку так, чтобы перед ней
 * было gap карточек (или в конец, если
 * очередь короче).
 */
export function insertAfterGap<T>(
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


/*
 * Убирает первую карточку очереди и, если
 * она ещё не выучена, возвращает её
 * на позицию, зависящую от серии.
 */
export function rescheduleQueueHead<T>(
    queue: readonly T[],
    answered: ItemProgress,
    knowsAnswer: boolean,
): T[] {
    const [head, ...remainingQueue] = queue

    if (
        queue.length === 0
        || answered.learned
    ) {
        return remainingQueue
    }

    return insertAfterGap(
        remainingQueue,
        head,
        knowsAnswer
            ? getReviewGap(
                  REVIEW_GAPS,
                  answered.streak,
              )
            : WRONG_ANSWER_GAP,
    )
}


/*
 * Ответ на первую карточку очереди:
 * обновлённый прогресс и новая очередь.
 */
export function applyAnswer<T>({
    progress,
    queue,
    progressKey,
    current,
    knowsAnswer,
}: {
    progress: ProgressMap
    queue: readonly T[]
    progressKey: string
    current: ItemProgress
    knowsAnswer: boolean
}): {
    progress: ProgressMap
    queue: T[]
} {
    const answered =
        getAnsweredProgress(
            current,
            knowsAnswer,
        )

    return {
        progress: {
            ...progress,
            [progressKey]: answered,
        },

        queue: rescheduleQueueHead(
            queue,
            answered,
            knowsAnswer,
        ),
    }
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
 * name = 8, position = 8 → 16
 * name = 10, position = 0 → 1
 * name = 7, position = 6 → 13
 */
export function migrateLegacyDirections(
    nameProgress:
        LegacyDirectionProgress | undefined,
    positionProgress:
        LegacyDirectionProgress | undefined,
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
