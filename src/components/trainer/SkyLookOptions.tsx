import type { SkyLevel } from '../../features/skymap/skySettings'
import SkyPreview from '../../features/skymap/SkyPreview'
import { defineText, useText } from '../../i18n/text'
import OptionTiles from '../OptionTiles'


const text = defineText({
    ru: {
        label: 'Вид неба',
        looks: {
            chart: 'Бумажная карта',
            planetarium: 'Планетарий',
            sky: 'Настоящее небо',
            mixed: 'Вперемешку',
        } satisfies Record<SkyLevel, string>,
        likeRound: 'как на отборе',
        start: 'для начала',
    },
    en: {
        label: 'Sky look',
        looks: {
            chart: 'Paper chart',
            planetarium: 'Planetarium',
            sky: 'Real sky',
            mixed: 'Mixed',
        },
        likeRound: 'like the olympiad',
        start: 'start here',
    },
})

// от простого к сложному
const LOOKS: readonly SkyLevel[] = ['chart', 'planetarium', 'sky', 'mixed']


// Вид неба: каждый показан кусочком той же карты.
function SkyLookOptions({ value, isChart = false, onChange }: {
    value: SkyLevel
    // скайчарт: без линий созвездий, они там и есть ответ
    isChart?: boolean
    onChange: (value: SkyLevel) => void
}) {
    const t = useText(text)

    return (
        <OptionTiles
            label={t.label}
            onChange={onChange}
            options={LOOKS.map((look) => ({
                value: look,
                title: t.looks[look],
                picture: <SkyPreview isPlain={isChart} level={look} />,
                note: look === 'chart'
                    ? t.likeRound
                    : look === 'planetarium' && !isChart
                        ? t.start
                        : undefined,
            }))}
            value={value}
        />
    )
}


export default SkyLookOptions
