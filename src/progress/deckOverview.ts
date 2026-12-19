import { REQUIRED_STREAK } from './spacedRepetition'


export type DeckProgressOverview = {
    total: number
    learned: number
    inProgress: number
    notStarted: number
    requiredStreak: number
    inProgressStreakCounts:
        number[]
}


type OverviewProgressItem = {
    item_id: string
    streak: number
    correct_answers: number
    wrong_answers: number
    learned: boolean
}


export function indexProgressItems<
    T extends OverviewProgressItem,
>(
    items: readonly T[],
): Map<string, T> {
    return new Map(
        items.map((item) => [
            item.item_id,
            item,
        ]),
    )
}


/*
 * Сводка по колоде для полосы прогресса
 * в профиле. requiredStreak — серия, после
 * которой карточка выучена: 16 у Мессье
 * и звёзд, у блица своя.
 */
export function buildDeckOverview(
    itemIds: readonly string[],
    progressByItemId:
        ReadonlyMap<
            string,
            OverviewProgressItem
        >,
    requiredStreak = REQUIRED_STREAK,
): DeckProgressOverview {
    const inProgressStreakCounts =
        Array.from(
            {
                length:
                    requiredStreak - 1,
            },
            () => 0,
        )

    let learned = 0
    let inProgress = 0

    for (const itemId of itemIds) {
        const progress =
            progressByItemId.get(itemId)

        if (
            progress?.learned
            || (
                progress?.streak
                ?? 0
            ) >= requiredStreak
        ) {
            learned += 1
            continue
        }

        if (
            progress
            && (
                progress.correct_answers > 0
                || progress.wrong_answers > 0
                || progress.streak > 0
            )
        ) {
            inProgress += 1

            /*
             * После ошибки streak может быть 0,
             * но карточка уже начата. В полосе
             * показываем её как самый светлый
             * уровень, то есть как серию 1.
             */
            const visualStreak = Math.min(
                requiredStreak - 1,
                Math.max(
                    1,
                    progress.streak,
                ),
            )

            inProgressStreakCounts[
                visualStreak - 1
            ] += 1
        }
    }

    const total = itemIds.length

    return {
        total,
        learned,
        inProgress,

        notStarted:
            total
            - learned
            - inProgress,

        requiredStreak,

        inProgressStreakCounts,
    }
}
