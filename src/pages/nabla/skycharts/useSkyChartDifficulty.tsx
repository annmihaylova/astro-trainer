import SkyLevelOptions from '../../../components/trainer/SkyLevelOptions'
import {
    SKY_LEVELS,
    skyDifficultyText,
} from '../../../components/trainer/skyLevels'
import {
    setChartLevel,
    useSkySettings,
} from '../../../features/skymap/skySettings'
import { useText } from '../../../i18n/text'


// Вид неба на той же карте: ответы остаются.
export function useSkyChartDifficulty() {
    const looks = useText(skyDifficultyText)
    const { chartLevel } = useSkySettings()

    return {
        level: SKY_LEVELS.find(([value]) => value === chartLevel)?.[1] ?? 0,
        title: looks.levels[chartLevel],
        render: (close: () => void) => (
            <section className="settings-section">
                <SkyLevelOptions
                    isPlain
                    onChange={(value) => {
                        setChartLevel(value)
                        close()
                    }}
                    value={chartLevel}
                />
            </section>
        ),
    }
}
