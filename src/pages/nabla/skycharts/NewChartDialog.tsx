import { useState } from 'react'
import { ChevronRight, Printer, Shuffle } from 'lucide-react'
import Dialog from '../../../components/Dialog'
import OptionTiles from '../../../components/OptionTiles'
import type { SkyChartParameters } from '../../../features/skycharts/types'
import SkyPreview from '../../../features/skymap/SkyPreview'
import { defineText, useText } from '../../../i18n/text'
import GeneratorForm from './GeneratorForm'
import '../../../components/settings.css'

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
        custom: 'Задать широту, время или участок',
        print: 'Вариант для печати',
    },
    en: {
        title: 'New chart',
        stars: 'Stars',
        counts: { few: 'Few', usual: 'Medium', many: 'Many' },
        random: 'Random chart',
        custom: 'Set latitude, time or region',
        print: 'Printable variant',
    },
})

type NewChartDialogProps = {
    parameters: SkyChartParameters
    dataReady: boolean
    dataFailed: boolean
    onRandomChart: (limitingMagnitude: number) => void
    onCustomChart: (parameters: SkyChartParameters) => void
    onPrint: () => void
    onClose: () => void
}

// Другая карта: случайная или с заданными параметрами.
function NewChartDialog({
    parameters,
    dataReady,
    dataFailed,
    onRandomChart,
    onCustomChart,
    onPrint,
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
            <OptionTiles
                label={t.stars}
                onChange={(value) => setLimitingMagnitude(
                    STAR_COUNTS.find((count) => count.value === value)
                        ?.limitingMagnitude ?? limitingMagnitude,
                )}
                options={STAR_COUNTS.map((count) => ({
                    value: count.value,
                    title: t.counts[count.value],
                    picture: (
                        <SkyPreview
                            faintest={count.limitingMagnitude}
                            isPlain
                            level="chart"
                        />
                    ),
                }))}
                // у своей карты могло быть любое другое число
                value={STAR_COUNTS.find((count) => (
                    count.limitingMagnitude === limitingMagnitude
                ))?.value ?? null}
            />

            <button
                className="btn btn--primary skychart-random-button"
                disabled={!dataReady}
                onClick={() => onRandomChart(limitingMagnitude)}
                type="button"
            >
                <Shuffle aria-hidden="true" size={16} />
                {t.random}
            </button>

            <details className="settings-more">
                <summary>
                    {t.custom}
                    <ChevronRight aria-hidden="true" size={18} />
                </summary>

                <GeneratorForm
                    dataFailed={dataFailed}
                    dataReady={dataReady}
                    initialParameters={parameters}
                    limitingMagnitude={limitingMagnitude}
                    onGenerate={onCustomChart}
                    onLimitingMagnitude={setLimitingMagnitude}
                />
            </details>

            <button
                className="settings-more-button"
                onClick={onPrint}
                type="button"
            >
                {t.print}
                <Printer aria-hidden="true" size={18} />
            </button>
        </Dialog>
    )
}

export default NewChartDialog
