import { useCallback, useEffect, useSyncExternalStore } from 'react'

import { getBlitzProgress } from '../api/blitzProgress'
import { getMessierProgress } from '../api/messierProgress'
import { getSkyChartResults } from '../api/skyChartResults'
import { getStarsProgress } from '../api/starsProgress'
import { getAccessToken } from '../auth/tokenStorage'
import {
    getOverviewSnapshot,
    isOverviewFresh,
    loadOverview,
    subscribeToOverview,
} from '../progress/studyOverview'
import type { StudyOverview } from '../progress/studyOverview'


export type { StudyOverview }

// Чаще незачем: свои ответы попадают в прогресс и без запроса.
const MAX_AGE_MS = 60_000

let loading: { token: string, done: Promise<void> } | null = null


// Одна неудача не прячет остальной прогресс.
function getItems<Item>(request: Promise<{ items: Item[] }>) {
    return request.then(({ items }) => items, () => null)
}

async function fetchOverview(token: string): Promise<StudyOverview> {
    const [messier, stars, blitz, skyCharts] = await Promise.all([
        getItems(getMessierProgress(token)),
        getItems(getStarsProgress(token, 'all')),
        getItems(getBlitzProgress(token)),
        getItems(getSkyChartResults(token)),
    ])

    return { messier, stars, blitz, skyCharts }
}

// Строка и страница просят прогресс вместе, а запрос один.
function refresh(token: string) {
    if (loading?.token === token) {
        return
    }

    const current = {
        token,
        done: loadOverview(token, () => fetchOverview(token))
            .finally(() => {
                if (loading === current) {
                    loading = null
                }
            }),
    }

    loading = current
}


/*
 * Прогресс по всем тренажёрам. Пока идёт запрос, виден прежний.
 */
export function useStudyOverview() {
    const token = getAccessToken()
    const { overview, hasError } = useSyncExternalStore(
        subscribeToOverview,
        () => getOverviewSnapshot(token),
    )

    useEffect(() => {
        if (token && !isOverviewFresh(token, MAX_AGE_MS)) {
            refresh(token)
        }
    }, [token])

    const retry = useCallback(() => {
        if (token) {
            refresh(token)
        }
    }, [token])

    return { overview, hasError, retry }
}
