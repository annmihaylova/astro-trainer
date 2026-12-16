import type {
    MessierProgressItem,
} from '../api/messierProgress'
import { messierObjects } from '../data/messierObjects'
import {
    buildDeckOverview,
    indexProgressItems,
} from './deckOverview'
import type {
    DeckProgressOverview,
} from './deckOverview'


export type MessierProgressOverview =
    DeckProgressOverview


export function getMessierProgressKey(
    objectNumber: number,
): string {
    return `m${objectNumber}`
}


const messierItemIds =
    messierObjects.map(
        (object) =>
            getMessierProgressKey(
                object.number,
            ),
    )


export function getMessierProgressOverview(
    items: readonly MessierProgressItem[],
): MessierProgressOverview {
    return buildDeckOverview(
        messierItemIds,
        indexProgressItems(items),
    )
}
