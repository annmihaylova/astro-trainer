import { useText } from '../../i18n/text'
import { useBlitzDifficulty } from '../../progress/blitzDifficulty'
import type { Difficulty } from '../FullScreen'
import BlitzDifficulty from './BlitzDifficulty'
import { blitzDifficultyText } from './blitzDifficultyText'


// Кнопка сложности в верхней строке карточек.
export function useBlitzDifficultyButton(): Difficulty {
    const t = useText(blitzDifficultyText)
    const { hidesGiven } = useBlitzDifficulty()

    return {
        level: hidesGiven ? 3 : 1,
        title: hidesGiven ? t.hard : t.normal,
        render: (close) => <BlitzDifficulty onChange={close} />,
    }
}
