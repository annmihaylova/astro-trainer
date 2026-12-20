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

type PrintVariantPanelProps = {
    reference: BoundStellariumReference | null
}

type PrintFile = 'tasks' | 'answers'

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
                `Номер варианта — от 1 до ${MAX_VARIANT.toLocaleString('ru')}`,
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
            )

            document.save(
                `skychart-${number}${file === 'answers' ? '-answers' : ''}.pdf`,
            )
            saveVariantNumber(number)
        } catch {
            setError('Не получилось собрать PDF. Попробуйте ещё раз.')
        } finally {
            setBuilding(null)
        }
    }

    return (
        <section
            aria-labelledby="skychart-print-title"
            className="skychart-print"
        >
            <h3 id="skychart-print-title">Вариант для печати</h3>

            <p>
                Четыре листа, как на квале: задания и три карты,
                а ответы в отдельном файле.
            </p>

            <div className="skychart-print-number">
                <label>
                    <span>Вариант №</span>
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
                    Другой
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
                    {building === 'tasks' ? 'Собираем…' : 'Задания'}
                </button>

                <button
                    className="btn"
                    disabled={disabled}
                    onClick={() => void download('answers')}
                    type="button"
                >
                    <Download aria-hidden="true" size={16} />
                    {building === 'answers' ? 'Собираем…' : 'Ответы'}
                </button>
            </div>

            {error && (
                <p className="skychart-print-error" role="alert">{error}</p>
            )}
        </section>
    )
}

export default PrintVariantPanel
