import {
    setSkyLevel,
    useSkySettings,
} from '../../features/skymap/skySettings'
import SkyLevelOptions from './SkyLevelOptions'


/*
 * Сложность звёзд и Мессье: вид неба в вопросе. Ответ всегда
 * показан в планетарии.
 */
function SkyDifficulty({ onChange }: { onChange?: () => void }) {
    const { level } = useSkySettings()

    return (
        <section className="settings-section">
            <SkyLevelOptions
                onChange={(value) => {
                    setSkyLevel(value)
                    onChange?.()
                }}
                value={level}
            />
        </section>
    )
}


export default SkyDifficulty
