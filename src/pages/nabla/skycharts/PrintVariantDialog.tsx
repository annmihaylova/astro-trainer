import { Download, Shuffle } from 'lucide-react'
import Dialog from '../../../components/Dialog'
import { MAX_VARIANT } from '../../../features/skycharts/pdf/printVariant'
import { useLanguage } from '../../../i18n/language'
import { defineText, LOCALES } from '../../../i18n/text'
import type { usePrintVariant } from './usePrintVariant'

type PrintVariantDialogProps = {
    print: ReturnType<typeof usePrintVariant>
    isReady: boolean
    onClose: () => void
}

const text = defineText({
    ru: {
        title: 'Вариант для печати',
        numberRange: (max: string) => `Номер варианта — от 1 до ${max}`,
        buildFailed: 'Не получилось собрать PDF. Попробуйте ещё раз.',
        variantNumber: 'Вариант №',
        another: 'Другой',
        building: 'Собираем…',
        tasks: 'Задания',
        answers: 'Ответы',
    },
    en: {
        title: 'Printable variant',
        numberRange: (max: string) => `The variant number must be from 1 to ${max}`,
        buildFailed: 'Could not build the PDF. Please try again.',
        variantNumber: 'Variant no.',
        another: 'Another',
        building: 'Building…',
        tasks: 'Tasks',
        answers: 'Answers',
    },
})

/*
 * Комплект «как на квале» в PDF: задания с тремя картами
 * и отдельно ответы. Номер напечатан на каждом листе, по нему
 * ответы можно скачать и позже.
 */
function PrintVariantDialog({
    print,
    isReady,
    onClose,
}: PrintVariantDialogProps) {
    const language = useLanguage()
    const t = text[language]
    const { variantText, building, error } = print
    const disabled = !isReady || building !== null

    return (
        <Dialog
            onClose={onClose}
            size="small"
            title={t.title}
        >
            <div className="skychart-print-body">
                <div className="skychart-print-number">
                    <label>
                        <span>{t.variantNumber}</span>
                        <input
                            inputMode="numeric"
                            maxLength={6}
                            onChange={(event) => (
                                print.changeNumber(event.target.value)
                            )}
                            value={variantText}
                        />
                    </label>

                    <button
                        className="btn"
                        disabled={disabled}
                        onClick={print.chooseAnother}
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
                        onClick={() => void print.download('tasks')}
                        type="button"
                    >
                        <Download aria-hidden="true" size={16} />
                        {building === 'tasks' ? t.building : t.tasks}
                    </button>

                    <button
                        className="btn"
                        disabled={disabled}
                        onClick={() => void print.download('answers')}
                        type="button"
                    >
                        <Download aria-hidden="true" size={16} />
                        {building === 'answers' ? t.building : t.answers}
                    </button>
                </div>

                {error && (
                    <p className="skychart-print-error" role="alert">
                        {error === 'build'
                            ? t.buildFailed
                            : t.numberRange(
                                MAX_VARIANT.toLocaleString(LOCALES[language]),
                            )}
                    </p>
                )}
            </div>
        </Dialog>
    )
}

export default PrintVariantDialog
