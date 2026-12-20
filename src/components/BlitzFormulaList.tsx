import {
    useEffect,
    useMemo,
    useState,
} from 'react'
import { ArrowUp } from 'lucide-react'

import {
    blitzFormulaCategories,
    blitzFormulas,
    blitzLevels,
} from '../data/blitzFormulas'
import type {
    BlitzLevel,
} from '../data/blitzFormulas'
import {
    loadBlitzListLevels,
    saveBlitzListLevels,
} from '../progress/blitzProgress'
import MathFormula from './MathFormula'
import './BlitzFormulaTrainer.css'


/*
 * «1 формула», «3 формулы», «12 формул».
 */
function formatFormulaCount(
    count: number,
): string {
    const lastTwoDigits = count % 100
    const lastDigit = count % 10

    let word = 'формул'

    if (
        lastTwoDigits < 11
        || lastTwoDigits > 14
    ) {
        if (lastDigit === 1) {
            word = 'формула'
        } else if (
            lastDigit >= 2
            && lastDigit <= 4
        ) {
            word = 'формулы'
        }
    }

    return `${count} ${word}`
}


const levelLabels =
    new Map(
        blitzLevels.map(
            (level) => [
                level.value,
                level.label,
            ],
        ),
    )


function BlitzFormulaList() {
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
            [selectedLevels],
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
                        blitzFormulas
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
                    Уровень
                </p>

                <div
                    aria-labelledby="blitz-catalog-levels-label"
                    className="blitz-category-options blitz-level-options"
                    role="group"
                >
                    {blitzLevels.map(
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
                    Выберите хотя бы один уровень.
                </p>
            ) : (
                <>
                    <nav
                        aria-label="Разделы списка формул"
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
                                        {category}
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
                                Раздел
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
                                            {category}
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
                            Все разделы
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
                                        {category}
                                    </h3>

                                    <p>
                                        {formatFormulaCount(
                                            formulas.reduce(
                                                (sum, formula) =>
                                                    sum
                                                    + formula.formulas.length,
                                                0,
                                            ),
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
