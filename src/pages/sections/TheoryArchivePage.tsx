import { ArrowUpRight, Check } from 'lucide-react'
import { Link } from 'react-router'

import { REFERENCE_DATA_URL, theoryYears } from '../../data/theoryRounds'
import type { TheoryRound } from '../../data/theoryRounds'
import { theoryNotes, theorySeries } from '../../data/theoryTasks'
import type { TheorySeries } from '../../data/theoryTasks'
import { useLanguage } from '../../i18n/language'
import { defineText, useText } from '../../i18n/text'
import { usePageTransition } from '../../pageTransition'
import { usePrakProgress } from '../../progress/prakProgress'
import { sectionText } from '../../siteSections'
import PlaceHeading from './PlaceHeading'
import './section-page.css'
import './theory-archive.css'


const text = defineText({
    ru: {
        tasks: 'Задачи с решениями',
        notes: 'Конспекты',
        solved: 'Решена',
        archive: 'Условия всех туров',
        winter: 'Зима',
        summer: 'Лето',
        reference: 'Справочные данные',
        roundLabel: (name: string, year: number) => `${name} ${year}, PDF`,
    },
    en: {
        tasks: 'Problems with solutions',
        notes: 'Notes',
        solved: 'Solved',
        archive: 'Statements of all rounds',
        winter: 'Winter',
        summer: 'Summer',
        reference: 'Reference data',
        roundLabel: (name: string, year: number) => `${name} ${year}, PDF`,
    },
})


function RoundLink({ round, year }: { round: TheoryRound, year: number }) {
    const t = useText(text)
    const name = round.kind === 'series' ? round.code : t[round.kind]

    return (
        <a
            aria-label={t.roundLabel(name, year)}
            className={`theory-round theory-round--${round.kind}`}
            href={round.url}
            rel="noreferrer"
            target="_blank"
        >
            {name}
        </a>
    )
}


function SeriesTasks({ series }: { series: TheorySeries }) {
    const t = useText(text)
    const language = useLanguage()
    const openPage = usePageTransition()
    const { solved } = usePrakProgress()

    return (
        <section className="theory-series">
            <h3>{series.code}</h3>

            <ul>
                {series.tasks.map(({ id, task, title }) => {
                    const url = `/theory/${id}`

                    return (
                        <li key={id}>
                            <Link
                                onClick={(event) => openPage(
                                    event,
                                    url,
                                    'forward',
                                )}
                                to={url}
                            >
                                <span className="theory-series-code">
                                    {task}
                                </span>

                                <span>{title[language]}</span>

                                {solved.has(id) ? (
                                    <Check
                                        aria-label={t.solved}
                                        role="img"
                                        size={18}
                                    />
                                ) : null}
                            </Link>
                        </li>
                    )
                })}
            </ul>
        </section>
    )
}


/*
 * Теор: задачи с решениями, конспекты сложных тем и условия всех
 * прошлых туров. Формулы и методы блица здесь только ссылками.
 */
function TheoryArchivePage() {
    const t = useText(text)
    const names = useText(sectionText)
    const language = useLanguage()
    const openPage = usePageTransition()

    return (
        <main className="page section-page">
            <header className="section-header">
                <h1>{names.sections.theory}</h1>
            </header>

            <div className="section-columns theory-archive">
                <section>
                    <h2 className="place-heading">
                        <span className="place-heading--plain">{t.tasks}</span>
                    </h2>

                    <div className="theory-series-list">
                        {theorySeries.map((series) => (
                            <SeriesTasks key={series.code} series={series} />
                        ))}
                    </div>
                </section>

                <div className="theory-aside">
                    <section>
                        <h2 className="place-heading">
                            <span className="place-heading--plain">
                                {t.notes}
                            </span>
                        </h2>

                        <ul className="theory-notes">
                            {theoryNotes.map(({ id, title, gist }) => {
                                const url = `/theory/notes/${id}`

                                return (
                                    <li key={id}>
                                        <Link
                                            onClick={(event) => openPage(
                                                event,
                                                url,
                                                'forward',
                                            )}
                                            to={url}
                                        >
                                            <span>{title[language]}</span>
                                            <small>{gist[language]}</small>
                                        </Link>
                                    </li>
                                )
                            })}
                        </ul>
                    </section>

                    <section>
                        <h2 className="place-heading">
                            <span className="place-heading--plain">
                                {t.archive}
                                <small>PDF</small>
                            </span>
                        </h2>

                        <ul className="theory-years">
                            {theoryYears.map(({ year, rounds }) => (
                                <li key={year}>
                                    <strong>{year}</strong>

                                    {rounds.map((round) => (
                                        <RoundLink
                                            key={round.url}
                                            round={round}
                                            year={year}
                                        />
                                    ))}
                                </li>
                            ))}
                        </ul>
                    </section>

                    <section>
                        <h2 className="place-heading">
                            <a
                                href={REFERENCE_DATA_URL}
                                rel="noreferrer"
                                target="_blank"
                            >
                                <span>{t.reference}</span>
                                <small>PDF</small>
                                <ArrowUpRight aria-hidden="true" size={18} />
                            </a>
                        </h2>

                        <PlaceHeading place="formulas" />
                        <PlaceHeading place="methods" />
                    </section>
                </div>
            </div>
        </main>
    )
}


export default TheoryArchivePage
