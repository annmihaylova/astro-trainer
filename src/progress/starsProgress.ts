import type {
    StarsProgressItem,
    StarsStudyMode,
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


const MODE_STORAGE_KEY = 'astro-trainer:stars-mode:v1'
const modeListeners = new Set<() => void>()

// Выбранная колода: та же в тренажёре, на главной и в Набле.
export function loadStarsMode(): StarsStudyMode {
    try {
        return localStorage.getItem(MODE_STORAGE_KEY) === 'all'
            ? 'all'
            : 'main'
    } catch {
        return 'main'
    }
}

export function saveStarsMode(mode: StarsStudyMode): void {
    try {
        localStorage.setItem(MODE_STORAGE_KEY, mode)
    } catch {
        // Колода просто не запомнится.
    }

    modeListeners.forEach((listener) => listener())
}

export function subscribeToStarsMode(listener: () => void) {
    modeListeners.add(listener)

    return () => {
        modeListeners.delete(listener)
    }
}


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
