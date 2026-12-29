import { useMemo, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'

import LoadError from '../../components/LoadError'
import { blitzFormulaCategories } from '../../data/blitzFormulas'
import { useStudyOverview } from '../../hooks/useStudyOverview'
import { useLanguage } from '../../i18n/language'
import { blitzCategoryName, useBlitzMethods } from '../../i18n/localizedData'
import { defineText, useText } from '../../i18n/text'
import { usePageTransition } from '../../pageTransition'
import { useBlitzDifficulty } from '../../progress/blitzDifficulty'
import {
    getBlitzCardIds,
    loadBlitzCategories,
} from '../../progress/blitzProgress'
import { usePlaceProgress } from '../../progress/placeProgress'
import { sectionText } from '../../siteSections'
import BarList from './BarList'
import PlaceHeading from './PlaceHeading'
import { pickToRepeat } from './repeat'
import RepeatFormulas, { FORMULAS_COUNT } from './RepeatFormulas'
import TopicLinks from './TopicLinks'
import './section-page.css'
import './blitz-page.css'


const CARDS_PATH = '/blitz/cards'

const text = defineText({
    ru: {
        start: 'Учить карточки',
        categories: 'Выучено по разделам',
        count: (done: number, total: number) => `${done} из ${total}`,
        error: 'Прогресс не загрузился.',
    },
    en: {
        start: 'Study the cards',
        categories: 'Learned by section',
        count: (done: number, total: number) => `${done} of ${total}`,
        error: 'Progress did not load.',
    },
})


/*
 * Блиц: формулы, которые пора повторить, выученное по разделам
 * и методы.
 */
function BlitzPage() {
    const t = useText(text)
    const names = useText(sectionText)
    const language = useLanguage()
    const openPage = usePageTransition()
    const { overview, hasError, retry } = useStudyOverview()
    const progress = usePlaceProgress()
    const methods = useBlitzMethods()
    // колода та же, что выбрана в тренажёре
    const { levels } = useBlitzDifficulty()
    const [deckCategories] = useState(loadBlitzCategories)
    const cardItems = overview?.blitz ?? null
    const formulas = useMemo(
        () => cardItems && pickToRepeat(
            getBlitzCardIds(deckCategories, levels),
            cardItems,
            FORMULAS_COUNT,
        ),
        [cardItems, deckCategories, levels],
    )
    const learnedIds = new Set(
        cardItems
            ?.filter(({ learned }) => learned)
            .map((item) => item.item_id),
    )

    // раздел вне выбранной колоды стоит без числа
    function getDeckIds(category: (typeof blitzFormulaCategories)[number]) {
        return deckCategories.includes(category)
            ? getBlitzCardIds([category], levels)
            : []
    }

    return (
        <main className="page section-page">
            <header className="section-header">
                <h1>{names.sections.blitz}</h1>

                <Link
                    className="btn btn--primary"
                    onClick={(event) => openPage(event, CARDS_PATH, 'forward')}
                    to={CARDS_PATH}
                >
                    {t.start}
                    <ArrowRight aria-hidden="true" size={18} />
                </Link>
            </header>

            {hasError && !cardItems ? <LoadError message={t.error} onRetry={retry} /> : null}

            <div className="section-columns">
                <section>
                    <PlaceHeading
                        isTracked
                        place="cards"
                        progress={progress.cards}
                    />
                    <RepeatFormulas list={formulas} />
                </section>

                <section>
                    <PlaceHeading place="formulas" />
                    <BarList
                        items={blitzFormulaCategories.map((category, index) => {
                            const ids = getDeckIds(category)
                            const learned = ids
                                .filter((id) => learnedIds.has(id))
                                .length

                            return {
                                key: category,
                                title: blitzCategoryName(category, language),
                                share: ids.length > 0
                                    ? learned / ids.length
                                    : null,
                                value: cardItems && ids.length > 0
                                    ? t.count(learned, ids.length)
                                    : '',
                                to: '/blitz/formulas#blitz-formula-section-'
                                    + (index + 1),
                            }
                        })}
                        label={t.categories}
                        tone="learned"
                    />
                </section>

                <section className="blitz-methods">
                    <PlaceHeading place="methods" />
                    <TopicLinks path="/blitz/theory" topics={methods} />
                </section>
            </div>
        </main>
    )
}


export default BlitzPage
