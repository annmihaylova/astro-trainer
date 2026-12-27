import type { SkyLevel } from '../../features/skymap/skySettings'
import { defineText } from '../../i18n/text'


export const skyDifficultyText = defineText({
    ru: {
        label: 'Вид неба',
        levels: {
            chart: 'Бумажная карта',
            planetarium: 'Планетарий',
            sky: 'Настоящее небо',
            mixed: 'Вперемешку',
        } satisfies Record<SkyLevel, string>,
    },
    en: {
        label: 'Sky look',
        levels: {
            chart: 'Paper chart',
            planetarium: 'Planetarium',
            sky: 'Real sky',
            mixed: 'Mixed',
        },
    },
})

export const SKY_LEVELS: readonly (readonly [SkyLevel, number])[] = [
    ['chart', 1],
    ['planetarium', 2],
    ['sky', 3],
    ['mixed', 0],
]
