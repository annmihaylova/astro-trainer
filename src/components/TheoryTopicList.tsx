import type { ReactNode } from 'react'

import type {
    TheoryFigure,
    TheoryTopic,
} from '../data/theoryTopic'
import MathFormula from './MathFormula'
import MathText from './MathText'
import SectionJump from './SectionJump'
import TheorySkyChart from './TheorySkyChart'
import { useSectionScroll } from '../hooks/useSectionScroll'
import { defineText, useText } from '../i18n/text'
import './TheoryTopicList.css'


const text = defineText({
    ru: { example: 'Пример' },
    en: { example: 'Example' },
})


type TheoryTopicListProps = {
    topics: readonly TheoryTopic[]
    contentsLabel: string
    // то, что идёт после тем
    children?: ReactNode
}


/*
 * Список тем теории: оглавление и темы.
 * У каждой темы — когда она нужна, короткая
 * выжимка, рисунки, таблица, формулы и один
 * разобранный пример (раскрывается по нажатию).
 */
function TheoryTopicList({
    topics,
    contentsLabel,
    children,
}: TheoryTopicListProps) {
    const t = useText(text)
    const sections = topics.map(({ id, title }) => ({
        id: 'topic-' + id,
        title,
    }))
    const { activeId, scrollTo } = useSectionScroll(
        sections.map(({ id }) => id),
    )

    return (
        <div className="theory-topics">
            <nav
                aria-label={contentsLabel}
                className="theory-contents"
            >
                {sections.map(({ id, title }) => (
                    <a
                        aria-current={
                            activeId === id ? 'location' : undefined
                        }
                        href={'#' + id}
                        key={id}
                        onClick={(event) => {
                            event.preventDefault()
                            scrollTo(id)
                        }}
                    >
                        {title}
                    </a>
                ))}
            </nav>

            <SectionJump
                activeId={activeId}
                label={contentsLabel}
                onJump={scrollTo}
                sections={sections}
            />

            <div className="theory-list">
                {topics.map((topic) => (
                    <article
                        className="theory-topic"
                        id={'topic-' + topic.id}
                        key={topic.id}
                    >
                        <header className="theory-topic-header">
                            <h2>{topic.title}</h2>
                            <p>{topic.summary}</p>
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

                {children}
            </div>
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
