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
import { currentText, defineText } from '../../../i18n/text'

const text = defineText({
    ru: {
        catalogFetch: 'Каталог не загрузился',
        catalog: 'Не удалось загрузить каталог звёзд.',
        stellarium: 'Не удалось загрузить линии созвездий Stellarium.',
        boundaries: 'Не удалось загрузить границы созвездий IAU.',
    },
    en: {
        catalogFetch: 'The catalog did not load',
        catalog: 'Could not load the star catalog.',
        stellarium: 'Could not load the Stellarium constellation lines.',
        boundaries: 'Could not load the IAU constellation boundaries.',
    },
})

const EMPTY_BOUNDARIES: readonly ConstellationBoundary[] = []

async function fetchStarCatalog(signal: AbortSignal) {
    return await fetchSkyChartJson(
        '/skycharts/stars.json',
        signal,
        currentText(text).catalogFetch,
    ) as CatalogStar[]
}

function errorMessage(error: unknown, fallback: string) {
    return error instanceof Error ? error.message : fallback
}

// Каталог звёзд, эталон Stellarium (привязанный к каталогу) и границы
// созвездий. Всё лежит в public/skycharts. onReferenceReady должен
// быть стабильной функцией: он вызывается один раз, когда каталог
// и эталон загружены.
export function useSkyChartData(
    onReferenceReady: (reference: BoundStellariumReference) => void,
) {
    const [catalogError, setCatalogError] = useState<string | null>(null)
    const [boundReference, setBoundReference] = (
        useState<BoundStellariumReference | null>(null)
    )
    const [stellariumError, setStellariumError] = useState<string | null>(null)
    const [constellationBoundaries, setConstellationBoundaries] = (
        useState<readonly ConstellationBoundary[]>(EMPTY_BOUNDARIES)
    )
    const [boundariesError, setBoundariesError] = useState<string | null>(null)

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

            if (catalogResult.status === 'rejected') {
                if (!isAbortError(catalogResult.reason)) {
                    setCatalogError(errorMessage(
                        catalogResult.reason,
                        currentText(text).catalog,
                    ))
                }
            } else {
                setCatalogError(null)
            }

            if (referenceResult.status === 'rejected') {
                if (!isAbortError(referenceResult.reason)) {
                    setStellariumError(errorMessage(
                        referenceResult.reason,
                        currentText(text).stellarium,
                    ))
                }
            } else {
                setStellariumError(null)
            }

            if (
                catalogResult.status !== 'fulfilled'
                || referenceResult.status !== 'fulfilled'
            ) {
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
                setBoundariesError(null)
            } catch (error) {
                if (isAbortError(error)) {
                    return
                }

                setBoundariesError(errorMessage(
                    error,
                    currentText(text).boundaries,
                ))
            }
        }

        void loadBoundaries()

        return () => abortController.abort()
    }, [])

    return {
        boundReference,
        catalogError,
        stellariumError,
        constellationBoundaries,
        boundariesError,
    }
}
