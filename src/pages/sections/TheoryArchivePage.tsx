import { ArrowUpRight } from 'lucide-react'

import { REFERENCE_DATA_URL, theoryYears } from '../../data/theoryRounds'
import type { TheoryRound } from '../../data/theoryRounds'
import { useBlitzMethods } from '../../i18n/localizedData'
import { defineText, useText } from '../../i18n/text'
import { sectionText } from '../../siteSections'
import PlaceHeading from './PlaceHeading'
import TopicLinks from './TopicLinks'
import './section-page.css'
import './theory-archive.css'


const text = defineText({
    ru: {
        archive: 'Задачи прошлых лет',
        winter: 'Зима',
        summer: 'Лето',
        reference: 'Справочные данные',
        roundLabel: (name: string, year: number) => `${name} ${year}, PDF`,
    },
    en: {
        archive: 'Past problems',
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


/*
 * Теор: условия прошлых туров по годам и то, что нужно
 * под рукой, когда их решаешь.
 */
function TheoryArchivePage() {
    const t = useText(text)
    const names = useText(sectionText)
    const methods = useBlitzMethods()

    return (
        <main className="page section-page">
            <header className="section-header">
                <h1>{names.sections.theory}</h1>
            </header>

            <div className="section-columns theory-archive">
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

                <section className="theory-reading">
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
                    <PlaceHeading place="nablaTheory" />
                    <PlaceHeading place="methods" />
                    <TopicLinks path="/blitz/theory" topics={methods} />
                </section>
            </div>
        </main>
    )
}


export default TheoryArchivePage
