import type {
    SkyChartResultRead,
    SkyChartTaskScore,
} from '../api/skyChartResults'
import {
    SKY_CHART_TASK_TITLES,
} from '../features/skycharts/exercise'
import type {
    SkyChartTaskKind,
} from '../features/skycharts/exercise'
import type {
    SkyChartParameters,
} from '../features/skycharts/types'
import type { Language } from '../i18n/language'
import { defineText } from '../i18n/text'


const text = defineText({
    ru: {
        hemisphere: 'Полусфера',
        field: 'Участок',
        hours: 'ч',
    },
    en: {
        hemisphere: 'Hemisphere',
        field: 'Region',
        hours: 'h',
    },
})


// За сколько последних скайчартов считаются средние.
export const RECENT_SKY_CHARTS_COUNT = 10


export type SkyChartTaskAverage = {
    kind: SkyChartTaskKind
    title: string
    // null, если такого задания ещё не было.
    percent: number | null
}


function averagePercent(
    scores: readonly {
        earned: number
        max: number
    }[],
): number | null {
    /*
     * Максимум бывает нулевым: на маленьком
     * участке может не быть созвездий целиком.
     * Такое задание ничего не говорит о знаниях.
     */
    const counted = scores.filter(
        (score) => score.max > 0,
    )

    if (counted.length === 0) {
        return null
    }

    const sum = counted.reduce(
        (total, score) =>
            total + score.earned / score.max,
        0,
    )

    return Math.round(
        sum / counted.length * 100,
    )
}


/*
 * Результаты приходят с сервера
 * от новых к старым.
 */
export function getSkyChartResultsOverview(
    results: readonly SkyChartResultRead[],
    language: Language,
) {
    const recent = results.slice(
        0,
        RECENT_SKY_CHARTS_COUNT,
    )

    const taskScores: SkyChartTaskScore[] =
        recent.flatMap(
            (result) => result.tasks,
        )

    const taskKinds = Object.keys(
        SKY_CHART_TASK_TITLES.ru,
    ) as SkyChartTaskKind[]

    return {
        averagePercent: averagePercent(
            recent.map((result) => ({
                earned: result.earned_score,
                max: result.max_score,
            })),
        ),

        taskAverages: taskKinds.map(
            (kind): SkyChartTaskAverage => ({
                kind,
                title:
                    SKY_CHART_TASK_TITLES[language][kind],
                percent: averagePercent(
                    taskScores.filter(
                        (score) =>
                            score.kind === kind,
                    ),
                ),
            }),
        ),
    }
}


export function getSkyChartResultPercent(
    result: SkyChartResultRead,
): number {
    return Math.round(
        result.earned_score
        / result.max_score
        * 100,
    )
}


function formatHours(
    hours: number,
): string {
    // 23.97 после округления — это 0.0, а не 24.0.
    return (
        Math.round(hours * 10) % 240 / 10
    ).toFixed(1)
}


function formatDegrees(
    degrees: number,
): string {
    return degrees
        .toFixed(1)
        .replace(/^-(?=0\.0$)/, '')
        .replace('-', '−')
}


/*
 * «Полусфера, φ 55.8°, s 12.0 ч» или
 * «Участок 70°, α 5.0 ч, δ +20°».
 */
export function describeSkyChart(
    parameters: SkyChartParameters,
    language: Language,
): string {
    const t = text[language]

    if (
        parameters.mode
        === 'visible-hemisphere'
    ) {
        return (
            `${t.hemisphere}, `
            + `φ ${formatDegrees(parameters.latitudeDeg)}°, `
            + `s ${formatHours(parameters.siderealTimeHours)} ${t.hours}`
        )
    }

    const declination = formatDegrees(
        parameters.centerDecDeg,
    ).replace(/\.0$/, '')

    const diameter =
        Math.round(
            parameters.angularDiameterDeg * 10,
        ) / 10

    return (
        `${t.field} ${diameter}°, `
        + `α ${formatHours(parameters.centerRaHours)} ${t.hours}, `
        + 'δ '
        + (declination !== '0' && !declination.startsWith('−') ? '+' : '')
        + `${declination}°`
    )
}
