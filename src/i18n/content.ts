import type {
    BlitzFormulaText,
} from '../data/blitzFormulas'
import type {
    TheoryTopicText,
} from '../data/theoryTopic'


/*
 * Английские тексты учебных данных (блиц, теория,
 * названия звёзд). Лежат в src/data/en и попадают
 * в отдельный файл сборки, который скачивается
 * только при выборе английского.
 */
export type EnglishContent = {
    blitzFormulas: Readonly<Record<string, BlitzFormulaText>>
    blitzCategories: Readonly<Record<string, string>>
    nablaTheory: Readonly<Record<string, TheoryTopicText>>
    blitzMethods: Readonly<Record<string, TheoryTopicText>>
    starNames: Readonly<Record<string, string>>
    skyChartSteps: readonly string[]
}


let englishContent: EnglishContent | null = null
let loading: Promise<void> | null = null


export function loadEnglishContent(): Promise<void> {
    if (englishContent) {
        return Promise.resolve()
    }

    loading ??= Promise.all([
        import('../data/en/blitzFormulas'),
        import('../data/en/nablaTheory'),
        import('../data/en/blitzMethods'),
        import('../data/en/stars'),
        import('../data/en/skyChartSteps'),
    ])
        .then(([blitz, nabla, methods, stars, steps]) => {
            englishContent = {
                blitzFormulas: blitz.blitzFormulasEn,
                blitzCategories: blitz.blitzCategoriesEn,
                nablaTheory: nabla.nablaTheoryEn,
                blitzMethods: methods.blitzMethodsEn,
                starNames: stars.starNamesEn,
                skyChartSteps: steps.skyChartStepsEn,
            }
        })
        .finally(() => {
            loading = null
        })

    return loading
}


export function getEnglishContent(): EnglishContent | null {
    return englishContent
}
