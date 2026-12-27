import type { SkyLevel } from '../../features/skymap/skySettings'
import SkyPreview from '../../features/skymap/SkyPreview'
import { useText } from '../../i18n/text'
import LevelOptions from '../LevelOptions'
import { SKY_LEVELS, skyDifficultyText } from './skyLevels'


// Вид неба: каждый показан кусочком той же карты.
function SkyLevelOptions({ value, isPlain = false, onChange }: {
    value: SkyLevel
    // без линий созвездий: на скайчарте они и есть ответ
    isPlain?: boolean
    onChange: (value: SkyLevel) => void
}) {
    const t = useText(skyDifficultyText)

    return (
        <LevelOptions
            label={t.label}
            onChange={onChange}
            options={SKY_LEVELS.map(([level, bars]) => ({
                value: level,
                level: bars,
                title: t.levels[level],
                preview: <SkyPreview isPlain={isPlain} level={level} />,
            }))}
            value={value}
        />
    )
}


export default SkyLevelOptions
