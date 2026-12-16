import {
    blitzFormulaCategories,
    blitzFormulas,
} from '../data/blitzFormulas'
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


function BlitzFormulaList() {
    return (
        <section className="blitz-catalog">
            <nav
                aria-label="Разделы списка формул"
                className="blitz-catalog-navigation"
            >
                {blitzFormulaCategories.map(
                    (category, index) => (
                        <a
                            href={
                                '#blitz-formula-section-'
                                + (index + 1)
                            }
                            key={category}
                        >
                            {category}
                        </a>
                    ),
                )}
            </nav>

            <div className="blitz-catalog-sections">
                {blitzFormulaCategories.map(
                    (category, categoryIndex) => {
                        const formulas =
                            blitzFormulas.filter(
                                (formula) =>
                                    formula.category
                                    === category,
                            )

                        return (
                            <section
                                className="blitz-catalog-section"
                                id={
                                    'blitz-formula-section-'
                                    + (categoryIndex + 1)
                                }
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
                                                <h4>
                                                    {formula.title}
                                                </h4>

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
