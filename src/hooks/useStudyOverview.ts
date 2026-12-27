import { useCallback, useEffect, useState } from 'react'

import { getBlitzProgress } from '../api/blitzProgress'
import type { BlitzProgressItem } from '../api/blitzProgress'
import { getMessierProgress } from '../api/messierProgress'
import type { MessierProgressItem } from '../api/messierProgress'
import { getSkyChartResults } from '../api/skyChartResults'
import type { SkyChartResultRead } from '../api/skyChartResults'
import { getStarsProgress } from '../api/starsProgress'
import type { StarsProgressItem } from '../api/starsProgress'
import { getAccessToken } from '../auth/tokenStorage'


export type StudyOverview = {
    messier: MessierProgressItem[]
    stars: StarsProgressItem[]
    blitz: BlitzProgressItem[]
    // свежие сверху
    skyCharts: SkyChartResultRead[]
}


/*
 * Прогресс по всем тренажёрам для главной.
 */
export function useStudyOverview() {
    const [overview, setOverview] =
        useState<StudyOverview | null>(null)
    const [hasError, setHasError] = useState(false)
    const [version, setVersion] = useState(0)

    useEffect(() => {
        const token = getAccessToken()
        let isActive = true

        if (!token) {
            return
        }

        Promise.all([
            getMessierProgress(token),
            getStarsProgress(token, 'all'),
            getBlitzProgress(token),
            getSkyChartResults(token),
        ])
            .then(([messier, stars, blitz, skyCharts]) => {
                if (isActive) {
                    setOverview({
                        messier: messier.items,
                        stars: stars.items,
                        blitz: blitz.items,
                        skyCharts: skyCharts.items,
                    })
                }
            })
            .catch(() => {
                if (isActive) {
                    setHasError(true)
                }
            })

        return () => {
            isActive = false
        }
    }, [version])

    const retry = useCallback(() => {
        setHasError(false)
        setVersion((current) => current + 1)
    }, [])

    return { overview, hasError, retry }
}
