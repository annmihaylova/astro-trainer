/*
 * Теоретические туры отборов: официальные условия на astroedu.ru.
 * До 2020 года туры были зимой и летом, потом сериями; серии
 * называются так же, как в праках.
 */
const ARCHIVE = 'https://astroedu.ru/assets/problems/hq/'

export const REFERENCE_DATA_URL = `${ARCHIVE}constants.pdf`

export type TheoryRound =
    | { kind: 'series', code: string, url: string }
    | { kind: 'winter' | 'summer', url: string }

export type TheoryYear = {
    year: number
    rounds: readonly TheoryRound[]
}


function series(year: number, count: number): TheoryYear {
    return {
        year,
        rounds: Array.from({ length: count }, (_, index) => {
            const code = `Q${year % 100}S${index + 1}`

            return {
                kind: 'series',
                code,
                url: `${ARCHIVE}${year}/${code}T.pdf`,
            }
        }),
    }
}

function seasons(year: number): TheoryYear {
    return {
        year,
        rounds: (['winter', 'summer'] as const).map((kind) => ({
            kind,
            url: `${ARCHIVE}${year}/Q${year % 100}-${kind}-T.pdf`,
        })),
    }
}


export const theoryYears: readonly TheoryYear[] = [
    series(2027, 1),
    ...[2026, 2025, 2024, 2023, 2022, 2021].map((year) => series(year, 3)),
    {
        year: 2020,
        rounds: [{ kind: 'summer', url: `${ARCHIVE}2020/Q20-T.pdf` }],
    },
    ...[2019, 2018, 2017, 2016].map(seasons),
]
