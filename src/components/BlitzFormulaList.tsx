import {
    useEffect,
    useMemo,
    useState,
} from 'react'
import { ArrowUp } from 'lucide-react'

import {
    blitzFormulaCategories,
    blitzFormulas as baseFormulas,
    blitzLevels,
} from '../data/blitzFormulas'
import type {
    BlitzLevel,
} from '../data/blitzFormulas'
import {
    loadBlitzListLevels,
    saveBlitzListLevels,
} from '../progress/blitzProgress'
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
import './BlitzFormulaTrainer.css'


const text = defineText({
    ru: {
        level: 'Уровень',
        chooseLevel: 'Выберите хотя бы один уровень.',
        sectionsNav: 'Разделы списка формул',
        section: 'Раздел',
        allSections: 'Все разделы',
    },
    en: {
        level: 'Level',
        chooseLevel: 'Choose at least one level.',
        sectionsNav: 'Formula list sections',
        section: 'Section',
        allSections: 'All sections',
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
    ] = useState<BlitzLevel[]>(
        loadBlitzListLevels,
    )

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
                                    && selectedLevels.includes(
                                        formula.level,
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
            [blitzFormulas, selectedLevels],
        )

    /*
     * Раздел, который сейчас на экране: его
     * показывает панель «Раздел» при прокрутке.
     */
    const [
        activeAnchor,
        setActiveAnchor,
    ] = useState('')

    useEffect(
        () => {
            let frame = 0

            function updateActiveSection() {
                frame = 0

                /*
                 * Раздел считается текущим, когда его
                 * начало ушло под шапку и панель
                 * (примерно 140 px от верха окна).
                 */
                let current = sections[0]?.anchor ?? ''

                for (const section of sections) {
                    const element =
                        document.getElementById(
                            section.anchor,
                        )

                    if (
                        element
                        && element.getBoundingClientRect().top
                            <= 140
                    ) {
                        current = section.anchor
                    }
                }

                setActiveAnchor(current)
            }

            function handleScroll() {
                if (frame === 0) {
                    frame = window.requestAnimationFrame(
                        updateActiveSection,
                    )
                }
            }

            updateActiveSection()
            window.addEventListener(
                'scroll',
                handleScroll,
                { passive: true },
            )

            return () => {
                window.removeEventListener(
                    'scroll',
                    handleScroll,
                )

                if (frame !== 0) {
                    window.cancelAnimationFrame(frame)
                }
            }
        },
        [sections],
    )


    function scrollToSection(
        anchor: string,
    ) {
        const element =
            document.getElementById(anchor)

        if (!element) {
            return
        }

        element.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
        })
        window.history.replaceState(
            null,
            '',
            '#' + anchor,
        )
    }


    function scrollToSectionList() {
        document
            .getElementById(
                'blitz-catalog-navigation',
            )
            ?.scrollIntoView({
                behavior: 'smooth',
                block: 'start',
            })
        window.history.replaceState(
            null,
            '',
            window.location.pathname,
        )
    }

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

        /*
         * Пустой выбор не сохраняем: после
         * перезагрузки вернутся уровни
         * по умолчанию, как у разделов.
         */
        if (nextLevels.length > 0) {
            saveBlitzListLevels(nextLevels)
        }
    }


    return (
        <section className="blitz-catalog">
            <div className="blitz-catalog-filter">
                <p
                    className="blitz-deck-picker-label"
                    id="blitz-catalog-levels-label"
                >
                    {t.level}
                </p>

                <div
                    aria-labelledby="blitz-catalog-levels-label"
                    className="blitz-category-options blitz-level-options"
                    role="group"
                >
                    {levels.map(
                        (level) => {
                            const selected =
                                selectedLevels.includes(
                                    level.value,
                                )

                            return (
                                <button
                                    aria-pressed={selected}
                                    className={
                                        selected
                                            ? (
                                                'blitz-category-option '
                                                + 'blitz-category-option--active'
                                            )
                                            : 'blitz-category-option'
                                    }
                                    key={level.value}
                                    onClick={() => {
                                        toggleLevel(
                                            level.value,
                                        )
                                    }}
                                    type="button"
                                >
                                    <span className="blitz-level-option-text">
                                        {level.label}

                                        <small>
                                            {level.hint}
                                        </small>
                                    </span>

                                    <strong>
                                        {
                                            levelCounts.get(
                                                level.value,
                                            ) ?? 0
                                        }
                                    </strong>
                                </button>
                            )
                        },
                    )}
                </div>
            </div>

            {sections.length === 0 ? (
                <p className="blitz-catalog-empty">
                    {t.chooseLevel}
                </p>
            ) : (
                <>
                    <nav
                        aria-label={t.sectionsNav}
                        className="blitz-catalog-navigation"
                        id="blitz-catalog-navigation"
                    >
                        {sections.map(
                            ({ category, anchor, lineCount }) => (
                                <a
                                    href={'#' + anchor}
                                    key={category}
                                    onClick={(event) => {
                                        event.preventDefault()
                                        scrollToSection(anchor)
                                    }}
                                >
                                    <span>
                                        {blitzCategoryName(category, language)}
                                    </span>

                                    <small>
                                        {lineCount}
                                    </small>
                                </a>
                            ),
                        )}
                    </nav>

                    {/*
                      * Панель прилипает под шапкой сайта:
                      * с неё можно перейти в любой раздел,
                      * не прокручивая список наверх.
                      */}
                    <div className="blitz-catalog-jump">
                        <label className="blitz-catalog-jump-select">
                            <span>
                                {t.section}
                            </span>

                            <select
                                onChange={(event) => {
                                    scrollToSection(
                                        event.target.value,
                                    )
                                }}
                                value={activeAnchor}
                            >
                                {sections.map(
                                    ({ category, anchor }) => (
                                        <option
                                            key={anchor}
                                            value={anchor}
                                        >
                                            {blitzCategoryName(category, language)}
                                        </option>
                                    ),
                                )}
                            </select>
                        </label>

                        <button
                            className="blitz-catalog-jump-top"
                            onClick={scrollToSectionList}
                            type="button"
                        >
                            <ArrowUp
                                aria-hidden="true"
                                size={16}
                            />
                            {t.allSections}
                        </button>
                    </div>
                </>
            )}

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

                                                <div className="blitz-formula-list blitz-formula-list--catalog">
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
                                                                {formulaLine.label ? (
                                                                    <p className="blitz-formula-label">
                                                                        {
                                                                            formulaLine.label
                                                                        }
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
                                                        {formula.note}
                                                    </p>
                                                ) : null}

                                                {formula.details ? (
                                                    <ul className="blitz-formula-details">
                                                        {formula.details.map(
                                                            (detail) => (
                                                                <li key={detail}>
                                                                    {detail}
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
