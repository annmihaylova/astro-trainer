import { useEffect, useState, useSyncExternalStore } from 'react'

import { getLoadedPrakIndex, loadPrakIndex } from '../data/praks'
import { useStudyOverview } from '../hooks/useStudyOverview'
import { useLanguage } from '../i18n/language'
import { defineText } from '../i18n/text'
import type { PlaceKey } from '../siteSections'
import { getBlitzCardIds, loadBlitzCategories } from './blitzProgress'
import { useBlitzDifficulty } from './blitzDifficulty'
import { getMessierProgressOverview } from './messierProgress'
import { usePrakProgress } from './prakProgress'
import { getSkyChartResultsOverview } from './skyChartResults'
import {
    getStarsProgressOverviews,
    loadStarsMode,
    subscribeToStarsMode,
} from './starsProgress'


/*
 * Насколько освоено каждое занятие. Одни и те же числа показывают
 * верхняя строка, главная и страницы разделов.
 */
export type PlaceProgress = {
    // от 0 до 1
    share: number
    label: string
}

const text = defineText({
    ru: {
        count: (done: number, total: number) => `${done} из ${total}`,
        average: (percent: number) => `в среднем ${percent}%`,
    },
    en: {
        count: (done: number, total: number) => `${done} of ${total}`,
        average: (percent: number) => `${percent}% on average`,
    },
})


export function usePlaceProgress(): Partial<Record<PlaceKey, PlaceProgress>> {
    const language = useLanguage()
    const t = text[language]
    const { overview } = useStudyOverview()
    const { levels } = useBlitzDifficulty()
    const starsMode = useSyncExternalStore(subscribeToStarsMode, loadStarsMode)
    const { solved } = usePrakProgress()
    const [praks, setPraks] = useState(() => getLoadedPrakIndex(language))

    useEffect(() => {
        let isActive = true

        loadPrakIndex(language)
            .then((tasks) => {
                if (isActive) {
                    setPraks(tasks)
                }
            })
            .catch(() => {
                // без списка задач просто нет заливки
            })

        return () => {
            isActive = false
        }
    }, [language])

    function count(done: number, total: number): PlaceProgress | undefined {
        return total > 0
            ? { share: done / total, label: t.count(done, total) }
            : undefined
    }

    const tasks = count(
        praks?.filter(({ id }) => solved.has(id)).length ?? 0,
        praks?.length ?? 0,
    )

    const messier = overview?.messier
        && getMessierProgressOverview(overview.messier)
    const stars = overview?.stars
        && getStarsProgressOverviews(overview.stars)[starsMode]
    const cardIds = new Set(getBlitzCardIds(loadBlitzCategories(), levels))
    const chartPercent = getSkyChartResultsOverview(
        overview?.skyCharts ?? [],
        language,
    ).averagePercent

    return {
        messier: messier ? count(messier.learned, messier.total) : undefined,
        stars: stars ? count(stars.learned, stars.total) : undefined,
        skycharts: chartPercent === null
            ? undefined
            : { share: chartPercent / 100, label: t.average(chartPercent) },
        cards: overview?.blitz ? count(
            overview.blitz.filter((item) => (
                item.learned && cardIds.has(item.item_id)
            )).length,
            cardIds.size,
        ) : undefined,
        tasks,
    }
}
