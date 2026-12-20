import { useMemo } from 'react'

import {
    blitzFormulas,
    blitzLevels,
} from '../data/blitzFormulas'
import type {
    BlitzFormula,
    BlitzLevel,
    BlitzLevelOption,
} from '../data/blitzFormulas'
import { blitzMethods } from '../data/blitzMethods'
import {
    nablaTheory,
    skyChartSteps,
} from '../data/nablaTheory'
import type { Star } from '../data/stars'
import type {
    TheoryTopic,
    TheoryTopicText,
} from '../data/theoryTopic'
import { getEnglishContent } from './content'
import { useLanguage } from './language'
import type { Language } from './language'


/*
 * Учебные данные на выбранном языке. Русские файлы
 * остаются основными: id, формулы и настройки
 * рисунков берутся из них, из английских — текст.
 * Если английского текста нет, остаётся русский.
 */


export function localizeBlitzFormula(
    card: BlitzFormula,
    language: Language,
): BlitzFormula {
    const text = language === 'en'
        ? getEnglishContent()?.blitzFormulas[card.id]
        : undefined

    if (!text) {
        return card
    }

    return {
        ...card,
        title: text.title,
        formulas: card.formulas.map((line, index) => ({
            ...line,
            label: text.labels?.[index] ?? line.label,
        })),
        note: text.note ?? card.note,
        details: text.details
            ? [...text.details]
            : card.details,
    }
}


/*
 * Категория остаётся русской строкой внутри данных
 * и сохранённых настроек, переводится только подпись.
 */
export function blitzCategoryName(
    category: string,
    language: Language,
): string {
    if (language !== 'en') {
        return category
    }

    return getEnglishContent()?.blitzCategories[category]
        ?? category
}


const blitzLevelTextEn: Record<BlitzLevel, {
    label: string
    hint: string
}> = {
    base: {
        label: 'Basic',
        hint: 'school olympiad level, usually known already',
    },
    selection: {
        label: 'Selection',
        hint: 'needed for the selection tests',
    },
    rare: {
        label: 'Rare',
        hint: 'came up once or twice',
    },
}


export function localizeBlitzLevels(
    language: Language,
): readonly BlitzLevelOption[] {
    return language === 'en'
        ? blitzLevels.map((level) => ({
            ...level,
            ...blitzLevelTextEn[level.value],
        }))
        : blitzLevels
}


export function useBlitzLevels(): readonly BlitzLevelOption[] {
    const language = useLanguage()

    return useMemo(
        () => localizeBlitzLevels(language),
        [language],
    )
}


export function useBlitzFormulas(): readonly BlitzFormula[] {
    const language = useLanguage()

    return useMemo(
        () => language === 'en'
            ? blitzFormulas.map((card) =>
                localizeBlitzFormula(card, language))
            : blitzFormulas,
        [language],
    )
}


function localizeTopic(
    topic: TheoryTopic,
    text: TheoryTopicText | undefined,
): TheoryTopic {
    if (!text) {
        return topic
    }

    return {
        ...topic,
        title: text.title,
        summary: text.summary,
        rules: text.rules,
        table: text.table ?? topic.table,
        formulas: text.formulas,
        example: text.example,
        figures: topic.figures?.map((figure, index) => {
            const figureText = text.figures?.[index]

            if (!figureText) {
                return figure
            }

            return {
                ...figure,
                caption: figureText.caption,
                alt: figureText.alt,
                labels: figure.labels?.map((label, labelIndex) => ({
                    ...label,
                    text: figureText.labels?.[labelIndex]
                        ?? label.text,
                })),
            }
        }),
    }
}


function useTopics(
    topics: readonly TheoryTopic[],
    pick: (content: NonNullable<ReturnType<typeof getEnglishContent>>) =>
        Readonly<Record<string, TheoryTopicText>>,
): readonly TheoryTopic[] {
    const language = useLanguage()
    const content = language === 'en'
        ? getEnglishContent()
        : null

    return useMemo(
        () => content
            ? topics.map((topic) =>
                localizeTopic(topic, pick(content)[topic.id]))
            : topics,
        // pick — стрелочная функция из модуля, не меняется.
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [content, topics],
    )
}


export function useNablaTheory(): readonly TheoryTopic[] {
    return useTopics(nablaTheory, (content) => content.nablaTheory)
}


export function useBlitzMethods(): readonly TheoryTopic[] {
    return useTopics(blitzMethods, (content) => content.blitzMethods)
}


export function useSkyChartSteps(): readonly string[] {
    const language = useLanguage()

    return (language === 'en'
        ? getEnglishContent()?.skyChartSteps
        : undefined) ?? skyChartSteps
}


export function starName(
    star: Pick<Star, 'id' | 'name'>,
    language: Language,
): string {
    if (language !== 'en') {
        return star.name
    }

    return getEnglishContent()?.starNames[star.id] ?? star.name
}
