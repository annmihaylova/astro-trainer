import { Check } from 'lucide-react'

import { blitzFormulaCategories } from '../data/blitzFormulas'
import type { BlitzLevel } from '../data/blitzFormulas'
import { useLanguage } from '../i18n/language'
import { blitzCategoryName, useBlitzLevels } from '../i18n/localizedData'
import { defineText, plural, useText } from '../i18n/text'
import {
    setBlitzHidesGiven,
    useBlitzDifficulty,
} from '../progress/blitzDifficulty'
import { blitzStudyCards, getBlitzCardIds } from '../progress/blitzProgress'
import MathText from './MathText'
import OptionTiles from './OptionTiles'
import TrainerSettings from './trainer/TrainerSettings'
import './BlitzSettings.css'


const text = defineText({
    ru: {
        card: 'Карточка',
        withGiven: 'С «Дано»',
        withoutGiven: 'Без «Дано»',
        start: 'для начала',
        given: 'Дано:',
        levels: 'Формулы',
        sections: 'Разделы',
        all: 'Все',
        reset: (count: number) =>
            `Сбросить прогресс по ${count} ${plural('ru', count, {
                one: 'карточке',
                few: 'карточкам',
                many: 'карточкам',
            })}?`,
    },
    en: {
        card: 'Card',
        withGiven: 'With “Given”',
        withoutGiven: 'Without “Given”',
        start: 'start here',
        given: 'Given:',
        levels: 'Formulas',
        sections: 'Sections',
        all: 'All',
        reset: (count: number) =>
            `Reset progress for ${count} ${plural('en', count, {
                one: 'card',
                many: 'cards',
            })}?`,
    },
})

// Названия уровня мало: пример сразу показывает, о чём речь.
const EXAMPLES: Record<BlitzLevel, string> = {
    base: '$F=\\dfrac{GMm}{r^2}$',
    selection: '$r=\\dfrac{p}{1+e\\cos\\nu}$',
    rare: '$\\sigma_T=\\dfrac{8\\pi}{3}r_e^2$',
}


export type BlitzChoice = {
    categories: readonly string[]
    levels: readonly BlitzLevel[]
}


function countCards(
    categories: readonly string[],
    levels: readonly BlitzLevel[],
): number {
    return blitzStudyCards.filter((card) => (
        categories.includes(card.category) && levels.includes(card.level)
    )).length
}


/*
 * Настройки блица: вид карточки, какие формулы и из каких разделов.
 * Пустой колоды не бывает: хотя бы один уровень включён всегда,
 * а без выбранных разделов идут все.
 */
function BlitzSettings({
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
    const { hidesGiven } = useBlitzDifficulty()
    const { categories, levels } = choice
    const isAll = categories.length === blitzFormulaCategories.length

    function change(
        nextCategories: readonly string[],
        nextLevels: readonly BlitzLevel[],
    ) {
        onChange({
            categories: countCards(nextCategories, nextLevels) > 0
                ? nextCategories
                : blitzFormulaCategories,
            levels: nextLevels,
        })
    }

    function toggleLevel(level: BlitzLevel) {
        const next = levels.includes(level)
            ? levels.filter((item) => item !== level)
            : [...levels, level]

        if (next.length > 0) {
            change(categories, next)
        }
    }

    // Из «Все» первое нажатие оставляет один раздел.
    function toggleCategory(category: string) {
        change(
            isAll
                ? [category]
                : categories.includes(category)
                    ? categories.filter((item) => item !== category)
                    : [...categories, category],
            levels,
        )
    }

    return (
        <TrainerSettings
            onClose={onClose}
            onReset={onReset}
            onShuffle={onShuffle}
            queueLength={queueLength}
            resetTitle={t.reset(getBlitzCardIds(categories, levels).length)}
        >
            <OptionTiles
                label={t.card}
                onChange={(value) => setBlitzHidesGiven(value === 'hidden')}
                options={[
                    {
                        value: 'shown',
                        title: t.withGiven,
                        note: t.start,
                        picture: (
                            <span aria-hidden="true" className="option-card">
                                <span><MathText text="$T$ — ?" /></span>
                                <span>
                                    {t.given}
                                    {' '}
                                    <MathText text="$a$, $M$" />
                                </span>
                            </span>
                        ),
                    },
                    {
                        value: 'hidden',
                        title: t.withoutGiven,
                        picture: (
                            <span aria-hidden="true" className="option-card">
                                <span><MathText text="$T$ — ?" /></span>
                            </span>
                        ),
                    },
                ]}
                value={hidesGiven ? 'hidden' : 'shown'}
            />

            <section className="settings-section">
                <h3>{t.levels}</h3>

                <div
                    aria-label={t.levels}
                    className="blitz-levels"
                    role="group"
                >
                    {levelNames.map(({ value, label }) => (
                        <button
                            aria-pressed={levels.includes(value)}
                            key={value}
                            onClick={() => toggleLevel(value)}
                            type="button"
                        >
                            <i aria-hidden="true">
                                <Check size={14} strokeWidth={3} />
                            </i>
                            <span>{label}</span>
                            <span aria-hidden="true">
                                <MathText text={EXAMPLES[value]} />
                            </span>
                            <small>
                                {countCards(blitzFormulaCategories, [value])}
                            </small>
                        </button>
                    ))}
                </div>
            </section>

            <section className="settings-section">
                <h3>{t.sections}</h3>

                <div
                    aria-label={t.sections}
                    className="blitz-sections"
                    role="group"
                >
                    <button
                        aria-pressed={isAll}
                        onClick={() => change(blitzFormulaCategories, levels)}
                        type="button"
                    >
                        {t.all}
                    </button>

                    {blitzFormulaCategories.map((category) => (
                        <button
                            aria-pressed={!isAll
                                && categories.includes(category)}
                            disabled={countCards([category], levels) === 0}
                            key={category}
                            onClick={() => toggleCategory(category)}
                            type="button"
                        >
                            {blitzCategoryName(category, language)}
                        </button>
                    ))}
                </div>
            </section>
        </TrainerSettings>
    )
}


export default BlitzSettings
