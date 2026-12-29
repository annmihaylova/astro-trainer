import { useMemo, useState } from 'react'
import { Search, SlidersHorizontal } from 'lucide-react'

import {
    blitzFormulaCategories,
    blitzFormulas as baseFormulas,
    blitzLevels,
} from '../data/blitzFormulas'
import type {
    BlitzFormula,
    BlitzLevel,
} from '../data/blitzFormulas'
import {
    loadBlitzListLevels,
    saveBlitzListLevels,
} from '../progress/blitzProgress'
import { useSectionScroll } from '../hooks/useSectionScroll'
import { useLanguage } from '../i18n/language'
import {
    blitzCategoryName,
    useBlitzFormulas,
    useBlitzLevels,
} from '../i18n/localizedData'
import {
    defineText,
    plural,
    useText,
} from '../i18n/text'
import type { Language } from '../i18n/language'
import MathFormula from './MathFormula'
import MathText from './MathText'
import SectionJump from './SectionJump'
import './BlitzFormulaTrainer.css'


const text = defineText({
    ru: {
        level: 'Формулы',
        filter: 'Выбрать формулы',
        search: 'Найти формулу',
        nothingFound: 'Ничего не нашлось.',
        sectionsNav: 'Разделы списка формул',
        section: 'Раздел',
    },
    en: {
        level: 'Formulas',
        filter: 'Choose formulas',
        search: 'Find a formula',
        nothingFound: 'Nothing found.',
        sectionsNav: 'Formula list sections',
        section: 'Section',
    },
})


/*
 * «1 формула», «3 формулы», «12 формул».
 */
function formatFormulaCount(
    count: number,
    language: Language,
): string {
    const word = plural(
        language,
        count,
        language === 'en'
            ? { one: 'formula', many: 'formulas' }
            : { one: 'формула', few: 'формулы', many: 'формул' },
    )

    return `${count} ${word}`
}


function normalize(value: string): string {
    return value.toLowerCase().replaceAll('ё', 'е')
}


/*
 * Поиск по названиям темы и формул и по вопросам.
 */
function matchesQuery(
    formula: BlitzFormula,
    query: string,
): boolean {
    const text = normalize([
        formula.title,
        ...formula.formulas.flatMap(
            (line) => [line.name, line.ask],
        ),
    ].join(' '))

    return normalize(query)
        .split(/\s+/)
        .every((word) => text.includes(word))
}


/*
 * Уровни, с которыми открыть список. По ссылке на раздел или формулу
 * фильтр остаётся, если она под ним видна.
 */
function getInitialLevels(): BlitzLevel[] {
    const levels = loadBlitzListLevels()
    const target = window.location.hash.slice(1)

    if (!target || baseFormulas.some(({ id, category, level }) => (
        levels.includes(level)
        && (
            target === `formula-${id}`
            || target === 'blitz-formula-section-'
                + (blitzFormulaCategories.indexOf(category) + 1)
        )
    ))) {
        return levels
    }

    return []
}


function BlitzFormulaList() {
    const t = useText(text)
    const language = useLanguage()
    const blitzFormulas = useBlitzFormulas()
    const levels = useBlitzLevels()
    const levelLabels = new Map(
        levels.map((level) => [level.value, level.label]),
    )

    const [
        selectedLevels,
        setSelectedLevels,
    ] = useState<BlitzLevel[]>(getInitialLevels)

    const [query, setQuery] = useState('')
    // На телефоне уровни убраны под кнопку.
    const [areLevelsOpen, setAreLevelsOpen] = useState(false)

    // Поиск идёт по всем формулам, уровни помогают листать список.
    const shownLevels = query.trim() || selectedLevels.length === 0
        ? null
        : selectedLevels

    /*
     * Разделы с формулами выбранных уровней.
     * Номер раздела берётся из общего списка,
     * чтобы якоря не менялись от фильтра.
     */
    const sections =
        useMemo(
            () => blitzFormulaCategories
                .map(
                    (category, index) => ({
                        category,
                        anchor:
                            'blitz-formula-section-'
                            + (index + 1),
                        formulas:
                            blitzFormulas.filter(
                                (formula) =>
                                    formula.category
                                    === category
                                    && (
                                        shownLevels?.includes(
                                            formula.level,
                                        ) ?? true
                                    )
                                    && matchesQuery(
                                        formula,
                                        query,
                                    ),
                            ),
                    }),
                )
                .filter(
                    (section) =>
                        section.formulas.length > 0,
                )
                .map(
                    (section) => ({
                        ...section,
                        lineCount:
                            section.formulas.reduce(
                                (sum, formula) =>
                                    sum
                                    + formula.formulas.length,
                                0,
                            ),
                    }),
                ),
            [blitzFormulas, query, shownLevels],
        )

    const { activeId, scrollTo } = useSectionScroll(
        sections.map(({ anchor }) => anchor),
    )

    const levelCounts =
        useMemo(
            () => new Map(
                blitzLevels.map(
                    (level) => [
                        level.value,
                        baseFormulas
                            .filter(
                                (formula) =>
                                    formula.level
                                    === level.value,
                            )
                            .reduce(
                                (sum, formula) =>
                                    sum
                                    + formula.formulas.length,
                                0,
                            ),
                    ]),
            ),
            [],
        )


    function toggleLevel(
        level: BlitzLevel,
    ) {
        const nextLevels =
            blitzLevels
                .map(
                    (option) => option.value,
                )
                .filter(
                    (option) =>
                        option === level
                            ? !selectedLevels.includes(
                                level,
                            )
                            : selectedLevels.includes(
                                option,
                            ),
                )

        setSelectedLevels(nextLevels)
        saveBlitzListLevels(nextLevels)
    }


    return (
        <section className="blitz-catalog">
            <div className="blitz-catalog-filter">
                <label className="search-field">
                    <Search
                        aria-hidden="true"
                        size={18}
                    />

                    <input
                        aria-label={t.search}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder={t.search}
                        type="search"
                        value={query}
                    />
                </label>

                <button
                    aria-expanded={areLevelsOpen}
                    aria-label={t.filter}
                    className={selectedLevels.length > 0
                        ? 'btn blitz-catalog-toggle blitz-catalog-toggle--on'
                        : 'btn blitz-catalog-toggle'}
                    onClick={() => setAreLevelsOpen(!areLevelsOpen)}
                    title={t.filter}
                    type="button"
                >
                    <SlidersHorizontal aria-hidden="true" size={18} />
                </button>

                <div
                    aria-label={t.level}
                    className={areLevelsOpen
                        ? 'blitz-catalog-levels blitz-catalog-levels--open'
                        : 'blitz-catalog-levels'}
                    role="group"
                >
                    {levels.map((level) => (
                        <button
                            aria-pressed={selectedLevels.includes(level.value)}
                            className="chip"
                            key={level.value}
                            onClick={() => toggleLevel(level.value)}
                            type="button"
                        >
                            {level.label}
                            {' '}
                            <span>{levelCounts.get(level.value) ?? 0}</span>
                        </button>
                    ))}
                </div>
            </div>

            {sections.length === 0 ? (
                <p className="blitz-catalog-empty">
                    {t.nothingFound}
                </p>
            ) : null}

            <nav
                aria-label={t.sectionsNav}
                className="blitz-catalog-navigation"
            >
                {sections.map(({ category, anchor, lineCount }) => (
                    <a
                        aria-current={
                            activeId === anchor
                                ? 'location'
                                : undefined
                        }
                        href={'#' + anchor}
                        key={category}
                        onClick={(event) => {
                            event.preventDefault()
                            scrollTo(anchor)
                        }}
                    >
                        <span>{blitzCategoryName(category, language)}</span>
                        <small>{lineCount}</small>
                    </a>
                ))}
            </nav>

            {sections.length > 0 ? (
                <SectionJump
                    activeId={activeId}
                    label={t.section}
                    onJump={scrollTo}
                    sections={sections.map(({ category, anchor }) => ({
                        id: anchor,
                        title: blitzCategoryName(category, language),
                    }))}
                />
            ) : null}

            <div className="blitz-catalog-sections">
                {sections.map(
                    ({ category, anchor, formulas }) => {
                        return (
                            <section
                                className="blitz-catalog-section"
                                id={anchor}
                                key={category}
                            >
                                <header className="blitz-catalog-section-header">
                                    <h3>
                                        {blitzCategoryName(category, language)}
                                    </h3>

                                    <p>
                                        {formatFormulaCount(
                                            formulas.reduce(
                                                (sum, formula) =>
                                                    sum
                                                    + formula.formulas.length,
                                                0,
                                            ),
                                            language,
                                        )}
                                    </p>
                                </header>

                                <div className="blitz-catalog-items">
                                    {formulas.map(
                                        (formula) => (
                                            <article
                                                className="blitz-catalog-item"
                                                id={'formula-' + formula.id}
                                                key={formula.id}
                                            >
                                                <header className="blitz-catalog-item-header">
                                                    <h4>
                                                        {formula.title}
                                                    </h4>

                                                    <p className="blitz-catalog-level">
                                                        {levelLabels.get(
                                                            formula.level,
                                                        )}
                                                    </p>
                                                </header>

                                                <div className="blitz-formula-list">
                                                    {formula.formulas.map(
                                                        (
                                                            formulaLine,
                                                            index,
                                                        ) => (
                                                            <div
                                                                className="blitz-formula-panel"
                                                                key={
                                                                    formula.id
                                                                    + '-catalog-'
                                                                    + index
                                                                }
                                                            >
                                                                {/* у темы с одной формулой имя повторяет заголовок */}
                                                                {formula.formulas.length > 1 ? (
                                                                    <p className="blitz-formula-label">
                                                                        <MathText text={formulaLine.name} />
                                                                    </p>
                                                                ) : null}

                                                                <MathFormula
                                                                    tex={
                                                                        formulaLine.tex
                                                                    }
                                                                />
                                                            </div>
                                                        ),
                                                    )}
                                                </div>

                                                {formula.note ? (
                                                    <p className="blitz-formula-note">
                                                        <MathText text={formula.note} />
                                                    </p>
                                                ) : null}

                                                {formula.details ? (
                                                    <ul className="blitz-formula-details">
                                                        {formula.details.map(
                                                            (detail) => (
                                                                <li key={detail}>
                                                                    <MathText text={detail} />
                                                                </li>
                                                            ),
                                                        )}
                                                    </ul>
                                                ) : null}
                                            </article>
                                        ),
                                    )}
                                </div>
                            </section>
                        )
                    },
                )}
            </div>
        </section>
    )
}


export default BlitzFormulaList
