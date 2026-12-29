import { getAccessToken } from '../auth/tokenStorage'
import type { BlitzProgressItem } from '../api/blitzProgress'
import type { MessierProgressItem } from '../api/messierProgress'
import type { SkyChartResultRead } from '../api/skyChartResults'
import type { StarsProgressItem } from '../api/starsProgress'


/*
 * Прогресс по всем тренажёрам, один на весь сайт: его показывают
 * верхняя строка, главная и страницы разделов. Сохранённый ответ
 * попадает сюда сразу, без нового запроса. Части загружаются
 * отдельно: null — эта часть не загрузилась.
 */
export type StudyParts = {
    messier: MessierProgressItem[]
    stars: StarsProgressItem[]
    blitz: BlitzProgressItem[]
    // свежие сверху
    skyCharts: SkyChartResultRead[]
}

export type StudyOverview = {
    [Key in keyof StudyParts]: StudyParts[Key] | null
}

type Snapshot = {
    // чей это прогресс: у другого входа он свой
    token: string | null
    overview: StudyOverview | null
    hasError: boolean
}

type Update = (overview: StudyOverview) => StudyOverview

const EMPTY: Snapshot = {
    token: null,
    overview: null,
    hasError: false,
}

let snapshot = EMPTY
let loadedAt = 0
// что сохранили, пока прогресс загружается
let pending: { token: string, updates: Update[] } | null = null
const listeners = new Set<() => void>()


function publish(next: Snapshot) {
    snapshot = next
    listeners.forEach((listener) => listener())
}

export function subscribeToOverview(listener: () => void) {
    listeners.add(listener)

    return () => {
        listeners.delete(listener)
    }
}

export function getOverviewSnapshot(token: string | null): Snapshot {
    return snapshot.token === token ? snapshot : EMPTY
}

export function isOverviewFresh(token: string, maxAge: number): boolean {
    return snapshot.token === token
        && snapshot.overview !== null
        && !snapshot.hasError
        && Date.now() - loadedAt < maxAge
}


/*
 * Загрузка с сервера. Ответ мог устареть, пока шёл: сохранённое
 * за это время применяется к нему ещё раз. Если часть не пришла,
 * остаётся прежняя.
 */
export async function loadOverview(
    token: string,
    load: () => Promise<StudyOverview>,
) {
    const current = { token, updates: [] as Update[] }

    pending = current

    const loaded = await load()

    if (pending === current) {
        pending = null
    }

    // за это время мог войти другой человек
    if (getAccessToken() !== token) {
        return
    }

    const fresh = current.updates.reduce(
        (overview, update) => update(overview),
        loaded,
    )
    const known = getOverviewSnapshot(token).overview
    const overview: StudyOverview = {
        messier: fresh.messier ?? known?.messier ?? null,
        stars: fresh.stars ?? known?.stars ?? null,
        blitz: fresh.blitz ?? known?.blitz ?? null,
        skyCharts: fresh.skyCharts ?? known?.skyCharts ?? null,
    }

    loadedAt = Date.now()
    publish({
        token,
        overview,
        hasError: Object.values(overview).includes(null),
    })
}


function change<Key extends keyof StudyParts>(
    token: string,
    key: Key,
    update: (current: StudyParts[Key]) => StudyParts[Key],
) {
    function apply(overview: StudyOverview): StudyOverview {
        const part = overview[key] as StudyParts[Key] | null

        return part ? { ...overview, [key]: update(part) } : overview
    }

    if (pending?.token === token) {
        pending.updates.push(apply)
    }

    const current = getOverviewSnapshot(token)

    if (current.overview) {
        publish({ ...current, overview: apply(current.overview) })
    }
}

// Тренажёр присылает свою колоду: остальные карточки не меняются.
export function shareProgress<Key extends 'messier' | 'stars'>(
    token: string,
    key: Key,
    items: StudyParts[Key],
) {
    change(token, key, (current) => {
        const all = new Map<string, StudyParts[Key][number]>(
            current.map((item) => [item.item_id, item]),
        )

        items.forEach((item) => all.set(item.item_id, item))

        return [...all.values()] as StudyParts[Key]
    })
}

// Блиц присылает весь прогресс: чего в нём нет, то сброшено.
export function replaceBlitzProgress(token: string, items: BlitzProgressItem[]) {
    change(token, 'blitz', () => items)
}

export function forgetProgress(
    token: string,
    key: 'messier' | 'stars',
    itemIds?: readonly string[],
) {
    const removed = new Set(itemIds)

    change(token, key, (current: StudyParts[typeof key]) => (
        itemIds
            ? current.filter(({ item_id: id }) => !removed.has(id))
            : []
    ) as StudyParts[typeof key])
}

export function shareSkyChartResult(
    token: string,
    result: SkyChartResultRead,
) {
    change(token, 'skyCharts', (current) => [
        result,
        ...current.filter(({ id }) => id !== result.id),
    ])
}

export function forgetSkyChartResult(token: string, resultId: number) {
    change(token, 'skyCharts', (current) => (
        current.filter(({ id }) => id !== resultId)
    ))
}
