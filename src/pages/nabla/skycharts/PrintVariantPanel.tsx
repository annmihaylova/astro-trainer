import { Download, Shuffle } from 'lucide-react'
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
import { defineText, LOCALES } from '../../../i18n/text'

type PrintVariantPanelProps = {
    reference: BoundStellariumReference | null
}

type PrintFile = 'tasks' | 'answers'

const text = defineText({
    ru: {
        numberRange: (max: string) => `Номер варианта — от 1 до ${max}`,
        buildFailed: 'Не получилось собрать PDF. Попробуйте ещё раз.',
        title: 'Вариант для печати',
        description: 'Четыре листа, как на квале: задания и три карты, а ответы в отдельном файле.',
        variantNumber: 'Вариант №',
        another: 'Другой',
        building: 'Собираем…',
        tasks: 'Задания',
        answers: 'Ответы',
    },
    en: {
        numberRange: (max: string) => `The variant number must be from 1 to ${max}`,
        buildFailed: 'Could not build the PDF. Please try again.',
        title: 'Printable variant',
        description: 'Four sheets, as in the qualifying round: the tasks and three charts, with the answers in a separate file.',
        variantNumber: 'Variant no.',
        another: 'Another',
        building: 'Building…',
        tasks: 'Tasks',
        answers: 'Answers',
    },
})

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
 * Комплект «как на квале» в PDF: задания с тремя картами
 * и отдельно ответы. Номер напечатан на каждом листе, по нему
 * ответы можно скачать и позже.
 */
function PrintVariantPanel({ reference }: PrintVariantPanelProps) {
    const language = useLanguage()
    const t = text[language]
    const [variantText, setVariantText] = useState(
        () => String(loadVariantNumber()),
    )
    const [building, setBuilding] = useState<PrintFile | null>(null)
    const [error, setError] = useState<string | null>(null)
    const disabled = !reference || building !== null

    async function download(file: PrintFile) {
        const number = Number(variantText)

        if (!reference) {
            return
        }

        if (!isVariantNumber(number)) {
            setError(
                t.numberRange(MAX_VARIANT.toLocaleString(LOCALES[language])),
            )
            return
        }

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
            saveVariantNumber(number)
        } catch {
            setError(t.buildFailed)
        } finally {
            setBuilding(null)
        }
    }

    return (
        <section
            aria-labelledby="skychart-print-title"
            className="skychart-print"
        >
            <h3 id="skychart-print-title">{t.title}</h3>

            <p>
                {t.description}
            </p>

            <div className="skychart-print-number">
                <label>
                    <span>{t.variantNumber}</span>
                    <input
                        inputMode="numeric"
                        maxLength={6}
                        onChange={(event) => {
                            setVariantText(
                                event.target.value.replace(/\D/gu, ''),
                            )
                            setError(null)
                        }}
                        value={variantText}
                    />
                </label>

                <button
                    className="btn"
                    disabled={disabled}
                    onClick={() => {
                        setVariantText(String(randomVariantNumber()))
                        setError(null)
                    }}
                    type="button"
                >
                    <Shuffle aria-hidden="true" size={16} />
                    {t.another}
                </button>
            </div>

            <div className="skychart-print-actions">
                <button
                    className="btn"
                    disabled={disabled}
                    onClick={() => void download('tasks')}
                    type="button"
                >
                    <Download aria-hidden="true" size={16} />
                    {building === 'tasks' ? t.building : t.tasks}
                </button>

                <button
                    className="btn"
                    disabled={disabled}
                    onClick={() => void download('answers')}
                    type="button"
                >
                    <Download aria-hidden="true" size={16} />
                    {building === 'answers' ? t.building : t.answers}
                </button>
            </div>

            {error && (
                <p className="skychart-print-error" role="alert">{error}</p>
            )}
        </section>
    )
}

export default PrintVariantPanel
