import type { BlitzStudyCard } from '../progress/blitzProgress'


// Отложенная карточка: остаётся такой, какой её отложили.
export type BlitzDiscard = {
    turn: number
    card: BlitzStudyCard
    streak: number
    isCheck: boolean
    isKnown: boolean
    // какой по счёту легла в свою стопку
    order: number
}

export type BlitzPiles = {
    unknown: number
    known: number
    // верхние карточки обеих стопок, от старых к новым
    cards: readonly BlitzDiscard[]
}

export const EMPTY_PILES: BlitzPiles = { unknown: 0, known: 0, cards: [] }


// Как карточка ложится в стопку: поворот и сдвиг, как у брошенных рукой.
const POSES = [
    { angle: -3, x: 0, y: 0 },
    { angle: 4, x: 3, y: -3 },
    { angle: -7, x: -4, y: 2 },
    { angle: 1.5, x: 2, y: 4 },
] as const

export function getPose({ order, isKnown }: BlitzDiscard) {
    const { angle, x, y } = POSES[order % POSES.length]
    const side = isKnown ? 1 : -1

    return { angle: angle * side, x: x * side, y }
}


/*
 * Новая карточка сверху. Под ней остаётся ещё по одной в каждом
 * положении, поэтому нижняя пропадает незаметно: в точно таком же
 * положении только что легла новая.
 */
export function addToPiles(
    piles: BlitzPiles,
    discard: Omit<BlitzDiscard, 'order'>,
): BlitzPiles {
    const pile = discard.isKnown ? 'known' : 'unknown'
    const order = piles[pile]

    return {
        ...piles,
        [pile]: order + 1,
        cards: [
            ...piles.cards.filter((item) => (
                item.isKnown !== discard.isKnown
                || item.order >= order - POSES.length
            )),
            { ...discard, order },
        ],
    }
}
