/*
 * Три вида одной карты, от простого к сложному:
 *   chart       — печатный скайчарт, как на отборе;
 *   planetarium — программа-планетарий вроде Stellarium;
 *   sky         — настоящее небо: дымка, засветка, горизонт.
 */
export type SkyLook = 'chart' | 'planetarium' | 'sky'

export const SKY_LOOKS: readonly SkyLook[] = [
    'chart',
    'planetarium',
    'sky',
]


export type Color = readonly [number, number, number]

type LookSettings = {
    background: Color
    line: string
    lineWidth: number
    // самые слабые звёзды при поле зрения 45°
    limitingMagnitude: number
}

export const LOOKS: Record<SkyLook, LookSettings> = {
    chart: {
        background: [255, 255, 255],
        line: 'rgb(114 82 199 / 60%)',
        lineWidth: 1.2,
        limitingMagnitude: 5.2,
    },
    planetarium: {
        background: [9, 14, 34],
        line: 'rgb(112 146 226 / 58%)',
        lineWidth: 1.2,
        limitingMagnitude: 5.8,
    },
    // Млечный Путь прибавляется к свету самого неба
    sky: {
        background: [0, 0, 0],
        line: 'rgb(150 180 220 / 34%)',
        lineWidth: 1.1,
        limitingMagnitude: 6.5,
    },
}
