import { useEffect, useState } from 'react'
import {
    loadConstellationBoundaries,
} from '../../../features/skycharts/constellationBoundaries'
import type {
    ConstellationBoundary,
} from '../../../features/skycharts/constellationBoundaries'
import {
    fetchSkyChartJson,
    isAbortError,
} from '../../../features/skycharts/staticData'
import {
    bindStellariumReferenceToCatalog,
    loadStellariumWesternReference,
} from '../../../features/skycharts/stellariumReference'
import type {
    BoundStellariumReference,
} from '../../../features/skycharts/stellariumReference'
import type { CatalogStar } from '../../../features/skycharts/types'

const EMPTY_BOUNDARIES: readonly ConstellationBoundary[] = []

async function fetchStarCatalog(signal: AbortSignal) {
    return await fetchSkyChartJson(
        '/skycharts/stars.json',
        signal,
        'stars.json',
    ) as CatalogStar[]
}

// Каталог звёзд, эталон Stellarium (привязанный к каталогу) и границы
// созвездий. Всё лежит в public/skycharts. onReferenceReady должен
// быть стабильной функцией: он вызывается один раз, когда каталог
// и эталон загружены.
export function useSkyChartData(
    onReferenceReady: (reference: BoundStellariumReference) => void,
) {
    const [hasFailed, setHasFailed] = useState(false)
    const [boundReference, setBoundReference] = (
        useState<BoundStellariumReference | null>(null)
    )
    const [constellationBoundaries, setConstellationBoundaries] = (
        useState<readonly ConstellationBoundary[]>(EMPTY_BOUNDARIES)
    )

    useEffect(() => {
        const abortController = new AbortController()

        // Каталог и эталон Stellarium загружаются вместе: упражнение
        // можно построить только когда есть оба.
        async function loadChartData() {
            const [catalogResult, referenceResult] = await Promise.allSettled([
                fetchStarCatalog(abortController.signal),
                loadStellariumWesternReference(abortController.signal),
            ])

            if (abortController.signal.aborted) {
                return
            }

            if (
                catalogResult.status !== 'fulfilled'
                || referenceResult.status !== 'fulfilled'
            ) {
                setHasFailed(true)
                return
            }

            const reference = bindStellariumReferenceToCatalog(
                catalogResult.value,
                referenceResult.value,
            )

            setBoundReference(reference)

            if (reference.catalog.length > 0) {
                onReferenceReady(reference)
            }
        }

        void loadChartData()

        return () => abortController.abort()
    }, [onReferenceReady])

    useEffect(() => {
        const abortController = new AbortController()

        async function loadBoundaries() {
            try {
                const loadedBoundaries = await loadConstellationBoundaries(
                    abortController.signal,
                )

                setConstellationBoundaries(loadedBoundaries)
            } catch (error) {
                if (!isAbortError(error)) {
                    setHasFailed(true)
                }
            }
        }

        void loadBoundaries()

        return () => abortController.abort()
    }, [])

    return {
        boundReference,
        constellationBoundaries,
        hasFailed,
    }
}
