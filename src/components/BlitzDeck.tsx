import { useState } from 'react'

import { blitzFormulaCategories } from '../data/blitzFormulas'
import type { BlitzLevel } from '../data/blitzFormulas'
import { useLanguage } from '../i18n/language'
import { blitzCategoryName, useBlitzLevels } from '../i18n/localizedData'
import { defineText, plural, useText } from '../i18n/text'
import { blitzStudyCards, getBlitzCardIds } from '../progress/blitzProgress'
import DeckDialog from './trainer/DeckDialog'
import DeckOptions from './trainer/DeckOptions'


const text = defineText({
    ru: {
        levels: 'Формулы',
        sections: 'Разделы',
        selectAll: 'Выбрать все',
        clearAll: 'Снять все',
        reset: (count: number) =>
            `Сбросить прогресс по ${count} ${plural('ru', count, {
                one: 'карточке',
                few: 'карточкам',
                many: 'карточкам',
            })}?`,
    },
    en: {
        levels: 'Formulas',
        sections: 'Sections',
        selectAll: 'Select all',
        clearAll: 'Clear all',
        reset: (count: number) =>
            `Reset progress for ${count} ${plural('en', count, {
                one: 'card',
                many: 'cards',
            })}?`,
    },
})


export type BlitzChoice = {
    categories: readonly string[]
    levels: readonly BlitzLevel[]
}


function toggle<Value>(list: readonly Value[], value: Value): Value[] {
    return list.includes(value)
        ? list.filter((item) => item !== value)
        : [...list, value]
}


/*
 * Колода блица: какие формулы и из каких разделов.
 */
function BlitzDeck({
    choice,
    queueLength,
    onChange,
    onShuffle,
    onReset,
    onClose,
}: {
    choice: BlitzChoice
    queueLength: number
    onChange: (choice: BlitzChoice) => void
    onShuffle: () => void
    onReset: () => void
    onClose: () => void
}) {
    const t = useText(text)
    const language = useLanguage()
    const levelNames = useBlitzLevels()
    // Можно снять всё и выбрать один раздел: пока карточек нет,
    // в работе остаётся прежняя колода.
    const [draft, setDraft] = useState(choice)
    const { categories, levels } = draft
    const allSelected = categories.length === blitzFormulaCategories.length
    const count = getBlitzCardIds(categories, levels).length

    function change(patch: Partial<BlitzChoice>) {
        const next = { ...draft, ...patch }

        setDraft(next)

        if (getBlitzCardIds(next.categories, next.levels).length > 0) {
            onChange(next)
        }
    }

    const countCards = (
        cardCategories: readonly string[],
        cardLevels: readonly BlitzLevel[],
    ) => blitzStudyCards.filter((card) => (
        cardCategories.includes(card.category)
        && cardLevels.includes(card.level)
    )).length

    return (
        <DeckDialog
            isDisabled={count === 0}
            onClose={onClose}
            onReset={onReset}
            onShuffle={onShuffle}
            queueLength={queueLength}
            resetTitle={t.reset(count)}
        >
            <DeckOptions
                isOn={(level) => levels.includes(level)}
                onToggle={(level) => change({ levels: toggle(levels, level) })}
                options={levelNames.map(({ value, label }) => ({
                    value,
                    label,
                    count: countCards(blitzFormulaCategories, [value]),
                }))}
                title={t.levels}
            />

            <DeckOptions
                action={(
                    <button
                        className="deck-options-all"
                        onClick={() => change({
                            categories: allSelected
                                ? []
                                : [...blitzFormulaCategories],
                        })}
                        type="button"
                    >
                        {allSelected ? t.clearAll : t.selectAll}
                    </button>
                )}
                isOn={(category) => categories.includes(category)}
                onToggle={(category) => change({
                    categories: toggle(categories, category),
                })}
                options={blitzFormulaCategories.map((category) => ({
                    value: category,
                    label: blitzCategoryName(category, language),
                    count: countCards([category], levels),
                }))}
                title={t.sections}
            />
        </DeckDialog>
    )
}


export default BlitzDeck
