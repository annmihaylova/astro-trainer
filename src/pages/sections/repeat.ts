import { indexProgressItems } from '../../progress/deckOverview'
import { REQUIRED_STREAK } from '../../progress/spacedRepetition'


type ProgressItem = {
    item_id: string
    streak: number
    correct_answers: number
    wrong_answers: number
    learned: boolean
}

export type RepeatItem = {
    id: string
    streak: number
    wrongAnswers: number
}

export type RepeatList = {
    items: RepeatItem[]
    // среди них есть карточки, которых ещё не было
    isNew: boolean
}


/*
 * Что повторить: сначала невыученное, в нём первым уже виденное,
 * где больше ошибок и короче серия. При равенстве остаётся порядок
 * колоды.
 */
export function pickToRepeat(
    ids: readonly string[],
    progress: readonly ProgressItem[],
    count: number,
): RepeatList {
    const byId = indexProgressItems(progress)
    const cards = ids.map((id) => {
        const item = byId.get(id)
        const streak = item?.streak ?? 0

        return {
            id,
            streak,
            wrongAnswers: item?.wrong_answers ?? 0,
            isSeen: item !== undefined,
            isLearned: Boolean(item?.learned) || streak >= REQUIRED_STREAK,
        }
    })
    const items = cards
        .sort((first, second) => (
            Number(first.isLearned) - Number(second.isLearned)
            || Number(second.isSeen) - Number(first.isSeen)
            || second.wrongAnswers - first.wrongAnswers
            || first.streak - second.streak
        ))
        .slice(0, count)

    return {
        items,
        isNew: items.some(({ isSeen }) => !isSeen),
    }
}
