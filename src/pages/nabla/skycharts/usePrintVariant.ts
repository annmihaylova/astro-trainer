import { useState } from 'react'
import {
    buildPrintVariant,
    MAX_VARIANT,
    randomVariantNumber,
} from '../../../features/skycharts/pdf/printVariant'
import type {
    BoundStellariumReference,
} from '../../../features/skycharts/stellariumReference'
import { useLanguage } from '../../../i18n/language'

export type PrintFile = 'tasks' | 'answers'

const VARIANT_STORAGE_KEY = 'astro-trainer:skychart-print-variant:v1'

function isVariantNumber(value: number) {
    return Number.isInteger(value) && value >= 1 && value <= MAX_VARIANT
}

function loadVariantNumber() {
    try {
        const saved = Number(
            window.localStorage.getItem(VARIANT_STORAGE_KEY),
        )

        if (isVariantNumber(saved)) {
            return saved
        }
    } catch {
        // Хранилище недоступно: просто начнём с нового варианта.
    }

    return randomVariantNumber()
}

function saveVariantNumber(value: number) {
    try {
        window.localStorage.setItem(VARIANT_STORAGE_KEY, String(value))
    } catch {
        // Номер всё равно напечатан на листах.
    }
}

/*
 * Вариант для печати. Хранится на странице, а не в окне: PDF
 * собирается и дальше, если окно закрыли.
 */
export function usePrintVariant(reference: BoundStellariumReference | null) {
    const language = useLanguage()
    const [variantText, setVariantText] = useState(
        () => String(loadVariantNumber()),
    )
    const [building, setBuilding] = useState<PrintFile | null>(null)
    const [error, setError] = useState<'number' | 'build' | null>(null)

    async function download(file: PrintFile) {
        const number = Number(variantText)

        if (!reference) {
            return
        }

        if (!isVariantNumber(number)) {
            setError('number')
            return
        }

        saveVariantNumber(number)
        setBuilding(file)
        setError(null)

        try {
            // jsPDF большой, поэтому загружаем его только здесь.
            const [{ buildPrintPdf }, { loadPrintAssets }] = await Promise.all([
                import('../../../features/skycharts/pdf/printPdf'),
                import('../../../features/skycharts/pdf/loadPrintAssets'),
            ])
            const document = buildPrintPdf(
                buildPrintVariant(number, reference.catalog),
                reference,
                await loadPrintAssets(),
                file === 'answers',
                language,
            )

            document.save(
                `skychart-${number}${file === 'answers' ? '-answers' : ''}.pdf`,
            )
        } catch {
            setError('build')
        } finally {
            setBuilding(null)
        }
    }

    function changeNumber(value: string) {
        setVariantText(value.replace(/\D/gu, ''))
        setError(null)
    }

    return {
        variantText,
        building,
        error,
        changeNumber,
        chooseAnother: () => changeNumber(String(randomVariantNumber())),
        download,
    }
}
