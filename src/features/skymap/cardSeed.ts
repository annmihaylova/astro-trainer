import type { ItemProgress } from '../../progress/spacedRepetition'


// Меняется после каждого ответа, а пока карточка на экране — постоянна.
export function getCardSeed(
    id: string,
    progress: ItemProgress | undefined,
): string {
    return `${id}:${progress?.correctAnswers ?? 0}`
        + `:${progress?.wrongAnswers ?? 0}`
}
