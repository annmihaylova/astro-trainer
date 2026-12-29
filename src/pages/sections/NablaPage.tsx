import { useMemo, useState, useSyncExternalStore } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'

import LoadError from '../../components/LoadError'
import { useStudyOverview } from '../../hooks/useStudyOverview'
import { useNablaTheory } from '../../i18n/localizedData'
import { defineText, useText } from '../../i18n/text'
import { usePageTransition } from '../../pageTransition'
import { getLastTraining } from '../../progress/lastTraining'
import { usePlaceProgress } from '../../progress/placeProgress'
import { loadStarsMode, subscribeToStarsMode } from '../../progress/starsProgress'
import { sectionText } from '../../siteSections'
import PlaceHeading from './PlaceHeading'
import { pickToRepeat } from './repeat'
import RepeatPictures, { PICTURES_COUNT } from './RepeatPictures'
import SkyChartResults from './SkyChartResults'
import { messierIds, starIds } from './skyObjects'
import TopicLinks from './TopicLinks'
import './section-page.css'
import './nabla-page.css'


const text = defineText({
    ru: {
        start: 'Начать',
        resume: 'Продолжить',
        error: 'Прогресс не загрузился.',
    },
    en: {
        start: 'Start',
        resume: 'Continue',
        error: 'Progress did not load.',
    },
})


// Занятие Наблы, которое открывали последним.
function getLastPlace() {
    const last = getLastTraining()

    return last === 'messier' || last === 'stars' || last === 'skycharts'
        ? last
        : null
}


/*
 * Набла: что повторить по Мессье и звёздам, как решаются
 * скайчарты и темы теории.
 */
function NablaPage() {
    const t = useText(text)
    const names = useText(sectionText)
    const openPage = usePageTransition()
    const { overview, hasError, retry } = useStudyOverview()
    const progress = usePlaceProgress()
    const topics = useNablaTheory()
    // колода та же, что выбрана в тренажёре
    const starsMode = useSyncExternalStore(subscribeToStarsMode, loadStarsMode)
    const [lastPlace] = useState(getLastPlace)
    const nextPlace = lastPlace ?? 'messier'
    const nextPath = `/nabla/${nextPlace}`
    const messierItems = overview?.messier ?? null
    const starItems = overview?.stars ?? null
    const isMissing = hasError
        && !(messierItems && starItems && overview?.skyCharts)
    const messier = useMemo(
        () => messierItems && pickToRepeat(
            messierIds,
            messierItems,
            PICTURES_COUNT,
        ),
        [messierItems],
    )
    const stars = useMemo(
        () => starItems && pickToRepeat(
            starIds[starsMode],
            starItems,
            PICTURES_COUNT,
        ),
        [starItems, starsMode],
    )

    return (
        <main className="page section-page">
            <header className="section-header">
                <h1>{names.sections.nabla}</h1>

                <Link
                    className="btn btn--primary"
                    onClick={(event) => openPage(event, nextPath, 'forward')}
                    to={nextPath}
                >
                    {lastPlace || messierItems?.length ? t.resume : t.start}
                    {': '}
                    {names.places[nextPlace]}
                    <ArrowRight aria-hidden="true" size={18} />
                </Link>
            </header>

            {isMissing ? <LoadError message={t.error} onRetry={retry} /> : null}

            <div className="section-columns">
                <section>
                    <PlaceHeading
                        isTracked
                        place="messier"
                        progress={progress.messier}
                    />
                    <RepeatPictures list={messier} />
                </section>

                <section>
                    <PlaceHeading
                        isTracked
                        place="stars"
                        progress={progress.stars}
                    />
                    <RepeatPictures list={stars} />
                </section>

                <section>
                    <PlaceHeading
                        isTracked
                        place="skycharts"
                        progress={progress.skycharts}
                    />
                    <SkyChartResults results={overview?.skyCharts ?? null} />
                </section>

                <section>
                    <PlaceHeading place="nablaTheory" />
                    <TopicLinks path="/nabla/theory" topics={topics} />
                </section>
            </div>
        </main>
    )
}


export default NablaPage
