import MathFormula from '../../components/MathFormula'
import MathText from '../../components/MathText'
import { blitzMethods } from '../../data/blitzMethods'


/*
 * Теория блица: приёмы, которые повторяются
 * в блиц-тестах. У каждого приёма — когда он
 * нужен, короткая выжимка, формулы и один
 * разобранный пример (раскрывается по нажатию).
 */
function BlitzTheoryPage() {
    return (
        <section className="blitz-content-page">
            <div className="blitz-intro">
                <h2>Методы</h2>

                <p className="blitz-methods-lead">
                    Приёмы, которые повторяются в блиц-тестах
                    прошлых лет. У каждого есть короткая выжимка,
                    формулы и один разобранный пример.
                </p>
            </div>

            <nav
                aria-label="Методы блица"
                className="blitz-methods-contents"
            >
                {blitzMethods.map((method, index) => (
                    <a
                        href={'#method-' + method.id}
                        key={method.id}
                        onClick={(event) => {
                            event.preventDefault()
                            document
                                .getElementById(
                                    'method-' + method.id,
                                )
                                ?.scrollIntoView({
                                    behavior: 'smooth',
                                    block: 'start',
                                })
                        }}
                    >
                        <span>{index + 1}</span>
                        {method.title}
                    </a>
                ))}
            </nav>

            <div className="blitz-methods">
                {blitzMethods.map((method, index) => (
                    <article
                        className="blitz-method"
                        id={'method-' + method.id}
                        key={method.id}
                    >
                        <header className="blitz-method-header">
                            <span className="blitz-method-number">
                                {index + 1}
                            </span>

                            <div>
                                <h3>{method.title}</h3>
                                <p>{method.summary}</p>
                            </div>
                        </header>

                        <ul className="blitz-method-rules">
                            {method.rules.map((rule) => (
                                <li key={rule}>
                                    <MathText text={rule} />
                                </li>
                            ))}
                        </ul>

                        <div className="blitz-method-formulas">
                            {method.formulas.map((formula) => (
                                <div
                                    className="blitz-method-formula"
                                    key={formula.tex}
                                >
                                    {formula.label && (
                                        <span>{formula.label}</span>
                                    )}

                                    <MathFormula tex={formula.tex} />
                                </div>
                            ))}
                        </div>

                        <details className="blitz-method-example">
                            <summary>Пример</summary>

                            <p className="blitz-method-task">
                                <MathText text={method.example.task} />
                            </p>

                            {method.example.solution.map((step) => (
                                <p key={step}>
                                    <MathText text={step} />
                                </p>
                            ))}
                        </details>
                    </article>
                ))}
            </div>
        </section>
    )
}


export default BlitzTheoryPage
