import type { SkyChartResultRead } from '../api/skyChartResults'


// Столько раз подряд фигуру нужно верно нарисовать на скайчартах.
export const REQUIRED_CONSTELLATION_STREAK = 3


/*
 * Серии верно нарисованных созвездий. Результаты идут от новых
 * к старым, поэтому серия считается до первой ошибки.
 */
export function getConstellationStreaks(
    results: readonly SkyChartResultRead[],
): Map<string, number> {
    const streaks = new Map<string, number>()
    const finished = new Set<string>()

    for (const result of results) {
        for (const task of result.tasks) {
            for (const [iau, isCorrect] of Object.entries(
                task.constellations ?? {},
            )) {
                if (finished.has(iau)) {
                    continue
                }

                if (isCorrect) {
                    streaks.set(iau, (streaks.get(iau) ?? 0) + 1)
                } else {
                    finished.add(iau)
                }
            }
        }
    }

    return streaks
}
