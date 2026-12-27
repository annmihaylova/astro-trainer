import { useState } from 'react'
import { Shuffle } from 'lucide-react'
import Dialog from '../../../components/Dialog'
import Glide from '../../../components/Glide'
import type { SkyChartParameters } from '../../../features/skycharts/types'
import { defineText, useText } from '../../../i18n/text'
import GeneratorForm from './GeneratorForm'

// Чем больше слабых звёзд, тем труднее узнать фигуру.
const STAR_COUNTS = [
    { value: 'few', limitingMagnitude: 5 },
    { value: 'usual', limitingMagnitude: 5.5 },
    { value: 'many', limitingMagnitude: 6.5 },
] as const

const text = defineText({
    ru: {
        title: 'Новая карта',
        stars: 'Звёзды',
        counts: { few: 'Мало', usual: 'Средне', many: 'Много' },
        random: 'Случайная карта',
        custom: 'Своя карта',
    },
    en: {
        title: 'New chart',
        stars: 'Stars',
        counts: { few: 'Few', usual: 'Medium', many: 'Many' },
        random: 'Random chart',
        custom: 'Custom chart',
    },
})

type NewChartDialogProps = {
    parameters: SkyChartParameters
    dataReady: boolean
    dataFailed: boolean
    onRandomChart: (limitingMagnitude: number) => void
    onCustomChart: (parameters: SkyChartParameters) => void
    onClose: () => void
}

// Другая карта: случайная или с заданными параметрами.
function NewChartDialog({
    parameters,
    dataReady,
    dataFailed,
    onRandomChart,
    onCustomChart,
    onClose,
}: NewChartDialogProps) {
    const t = useText(text)
    const [limitingMagnitude, setLimitingMagnitude] = useState(
        parameters.limitingMagnitude,
    )

    return (
        <Dialog
            onClose={onClose}
            size="small"
            title={t.title}
        >
            <section className="settings-section">
                <h3>{t.stars}</h3>

                <Glide
                    aria-label={t.stars}
                    className="segmented"
                    role="group"
                >
                    {STAR_COUNTS.map((count) => (
                        <button
                            // у своей карты могло быть любое другое число
                            aria-pressed={
                                count.limitingMagnitude === limitingMagnitude
                            }
                            key={count.value}
                            onClick={() => setLimitingMagnitude(
                                count.limitingMagnitude,
                            )}
                            type="button"
                        >
                            {t.counts[count.value]}
                        </button>
                    ))}
                </Glide>

                <button
                    className="btn btn--primary skychart-random-button"
                    disabled={!dataReady}
                    onClick={() => onRandomChart(limitingMagnitude)}
                    type="button"
                >
                    <Shuffle aria-hidden="true" size={16} />
                    {t.random}
                </button>
            </section>

            <section className="settings-section">
                <h3>{t.custom}</h3>
                <GeneratorForm
                    dataFailed={dataFailed}
                    dataReady={dataReady}
                    initialParameters={parameters}
                    onGenerate={onCustomChart}
                />
            </section>
        </Dialog>
    )
}

export default NewChartDialog
