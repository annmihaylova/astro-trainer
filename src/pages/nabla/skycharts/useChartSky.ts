import { useEffect, useMemo, useState } from 'react'
import type {
    ProjectedStar,
    SkyChartParameters,
} from '../../../features/skycharts/types'
import { createRandom } from '../../../features/skymap/camera'
import { createChartSky } from '../../../features/skymap/chartSky'
import type { ChartSky } from '../../../features/skymap/chartSky'
import { loadSkyData } from '../../../features/skymap/skyData'
import type { SkyData } from '../../../features/skymap/skyData'
import { SKY_LOOKS } from '../../../features/skymap/skyLooks'
import type { SkyLook } from '../../../features/skymap/skyLooks'
import { useSkySettings } from '../../../features/skymap/skySettings'


/*
 * Как нарисована карта. Вид можно сменить посреди решения:
 * задания и ответы от него не зависят. «Вперемешку» выбирает
 * вид по упражнению, поэтому после перезагрузки он тот же.
 */
export function useChartSky(
    exerciseId: string | undefined,
    parameters: SkyChartParameters,
    stars: readonly ProjectedStar[],
    requiredStarIds: ReadonlySet<string>,
): { look: SkyLook, sky: ChartSky | null, isLoading: boolean } {
    const { chartLevel } = useSkySettings()
    const [data, setData] = useState<SkyData | null>(null)
    const seed = exerciseId ?? ''
    // Другая карта или другой вид — ещё одна попытка загрузить небо.
    const attempt = `${seed}:${chartLevel}`
    const [failedAttempt, setFailedAttempt] = useState<string | null>(null)
    // Уже показанную белую карту не прячем, пока небо грузится.
    const [startsDark] = useState(chartLevel !== 'chart')
    const chosen: SkyLook = chartLevel === 'mixed'
        ? SKY_LOOKS[Math.floor(
            createRandom(`${seed}:look`)() * SKY_LOOKS.length,
        )]
        : chartLevel
    const needsData = chosen !== 'chart'
        && !data
        && failedAttempt !== attempt
    // Неба нет: решать можно и на белой карте.
    const look = data ? chosen : 'chart'

    useEffect(() => {
        if (!needsData) {
            return
        }

        let isActive = true

        loadSkyData()
            .then((loaded) => {
                if (isActive) {
                    setData(loaded)
                }
            })
            .catch(() => {
                if (isActive) {
                    setFailedAttempt(attempt)
                }
            })

        return () => {
            isActive = false
        }
    }, [attempt, needsData])

    const sky = useMemo(() => (
        look === 'chart' || !data || stars.length === 0
            ? null
            : createChartSky(
                look,
                parameters,
                stars,
                requiredStarIds,
                data,
                seed,
            )
    ), [data, look, parameters, requiredStarIds, seed, stars])

    return { look, sky, isLoading: needsData && startsDark && failedAttempt === null }
}
