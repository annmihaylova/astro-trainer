import { useText } from '../../i18n/text'
import {
    setBlitzHidesGiven,
    useBlitzDifficulty,
} from '../../progress/blitzDifficulty'
import LevelOptions from '../LevelOptions'
import { blitzDifficultyText } from './blitzDifficultyText'


// Сложность блица: видно ли «Дано» до ответа.
function BlitzDifficulty({ onChange }: { onChange?: () => void }) {
    const t = useText(blitzDifficultyText)
    const { hidesGiven } = useBlitzDifficulty()

    return (
        <section className="settings-section">
            <LevelOptions
                label={t.label}
                onChange={(value) => {
                    setBlitzHidesGiven(value === 'hard')
                    onChange?.()
                }}
                options={[
                    { value: 'normal', level: 1, title: t.normal },
                    { value: 'hard', level: 3, title: t.hard },
                ]}
                value={hidesGiven ? 'hard' : 'normal'}
            />
        </section>
    )
}


export default BlitzDifficulty
