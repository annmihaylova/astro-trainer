import { useSkySettings } from '../../features/skymap/skySettings'
import { useText } from '../../i18n/text'
import type { Difficulty } from '../FullScreen'
import SkyDifficulty from './SkyDifficulty'
import { SKY_LEVELS, skyDifficultyText } from './skyLevels'


// Кнопка сложности в верхней строке звёзд и Мессье.
export function useSkyDifficulty(): Difficulty {
    const t = useText(skyDifficultyText)
    const { level } = useSkySettings()

    return {
        level: SKY_LEVELS.find(([value]) => value === level)?.[1] ?? 0,
        title: t.levels[level],
        render: (close) => <SkyDifficulty onChange={close} />,
    }
}
