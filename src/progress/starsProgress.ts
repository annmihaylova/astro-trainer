import type {
    StarsProgressItem,
} from '../api/starsProgress'
import {
    mainStars,
    stars,
} from '../data/stars'
import {
    buildDeckOverview,
    indexProgressItems,
} from './deckOverview'
import type {
    DeckProgressOverview,
} from './deckOverview'


export type StarsProgressOverview =
    DeckProgressOverview


export type StarsProgressOverviews = {
    main: StarsProgressOverview
    all: StarsProgressOverview
}


const mainStarIds =
    mainStars.map((star) => star.id)

const allStarIds =
    stars.map((star) => star.id)


export function getStarsProgressOverviews(
    items: readonly StarsProgressItem[],
): StarsProgressOverviews {
    const progressByItemId =
        indexProgressItems(items)

    return {
        main: buildDeckOverview(
            mainStarIds,
            progressByItemId,
        ),

        all: buildDeckOverview(
            allStarIds,
            progressByItemId,
        ),
    }
}
