import type {
    TheoryFigure,
    TheoryTopic,
} from '../data/theoryTopic'
import MathFormula from './MathFormula'
import MathText from './MathText'
import TheorySkyChart from './TheorySkyChart'
import './TheoryTopicList.css'
import { defineText, useText } from '../i18n/text'


const text = defineText({
    ru: { example: 'Пример' },
    en: { example: 'Example' },
})


type TheoryTopicListProps = {
    topics: readonly TheoryTopic[]
    // Раздел задаёт цвет номеров.
    section: 'nabla' | 'blitz'
    contentsLabel: string
}


/*
 * Список тем теории: оглавление и карточки.
 * У каждой темы — когда она нужна, короткая
 * выжимка, рисунки, таблица, формулы и один
 * разобранный пример (раскрывается по нажатию).
 */
function TheoryTopicList({
    topics,
    section,
    contentsLabel,
}: TheoryTopicListProps) {
    const t = useText(text)

    return (
        <div
            className={
                'theory-topics theory-topics--' + section
            }
        >
            <nav
                aria-label={contentsLabel}
                className="theory-contents"
            >
                {topics.map((topic, index) => (
                    <a
                        href={'#topic-' + topic.id}
                        key={topic.id}
                        onClick={(event) => {
                            event.preventDefault()
                            document
                                .getElementById(
                                    'topic-' + topic.id,
                                )
                                ?.scrollIntoView({
                                    behavior: 'smooth',
                                    block: 'start',
                                })
                        }}
                    >
                        <span>{index + 1}</span>
                        {topic.title}
                    </a>
                ))}
            </nav>

            {topics.map((topic, index) => (
                <article
                    className="theory-topic"
                    id={'topic-' + topic.id}
                    key={topic.id}
                >
                    <header className="theory-topic-header">
                        <span className="theory-topic-number">
                            {index + 1}
                        </span>

                        <div>
                            <h3>{topic.title}</h3>
                            <p>{topic.summary}</p>
                        </div>
                    </header>

                    <ul className="theory-topic-rules">
                        {topic.rules.map((rule) => (
                            <li key={rule}>
                                <MathText text={rule} />
                            </li>
                        ))}
                    </ul>

                    {topic.figures && (
                        <TopicFigures figures={topic.figures} />
                    )}

                    {topic.table && (
                        <div className="theory-topic-table">
                            <table>
                                <thead>
                                    <tr>
                                        {topic.table.head.map(
                                            (cell) => (
                                                <th
                                                    key={cell}
                                                    scope="col"
                                                >
                                                    {cell}
                                                </th>
                                            ),
                                        )}
                                    </tr>
                                </thead>

                                <tbody>
                                    {topic.table.rows.map((row) => (
                                        <tr key={row[0]}>
                                            {row.map(
                                                (cell, cellIndex) => (
                                                    <td key={cellIndex}>
                                                        {cell}
                                                    </td>
                                                ),
                                            )}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {topic.formulas.length > 0 && (
                        <div className="theory-topic-formulas">
                            {topic.formulas.map((formula) => (
                                <div
                                    className="theory-topic-formula"
                                    key={formula.tex}
                                >
                                    {formula.label && (
                                        <span>{formula.label}</span>
                                    )}

                                    <MathFormula tex={formula.tex} />
                                </div>
                            ))}
                        </div>
                    )}

                    <details className="theory-topic-example">
                        <summary>{t.example}</summary>

                        <p className="theory-topic-task">
                            <MathText text={topic.example.task} />
                        </p>

                        {topic.example.solution.map((step) => (
                            <p key={step}>
                                <MathText text={step} />
                            </p>
                        ))}
                    </details>
                </article>
            ))}
        </div>
    )
}


function TopicFigures({
    figures,
}: {
    figures: readonly TheoryFigure[]
}) {
    return (
        <div className="theory-topic-figures">
            {figures.map((figure) => (
                <figure key={figure.id}>
                    <TheorySkyChart figure={figure} />

                    <figcaption>
                        <MathText text={figure.caption} />
                    </figcaption>
                </figure>
            ))}
        </div>
    )
}


export default TheoryTopicList
