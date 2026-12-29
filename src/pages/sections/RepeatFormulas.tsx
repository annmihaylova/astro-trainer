import { Link } from 'react-router'

import MathFormula from '../../components/MathFormula'
import MathText from '../../components/MathText'
import { useLanguage } from '../../i18n/language'
import { defineText, useText } from '../../i18n/text'
import { usePageTransition } from '../../pageTransition'
import {
    blitzStudyCards,
    localizeBlitzStudyCard,
} from '../../progress/blitzProgress'
import type { RepeatList } from './repeat'


export const FORMULAS_COUNT = 5

const text = defineText({
    ru: { repeat: 'Повторить', start: 'Начать с этих' },
    en: { repeat: 'Review', start: 'Start with these' },
})

const cardsById = new Map(blitzStudyCards.map((card) => [card.id, card]))


// Что повторить из колоды формулами. Нажатие открывает её в списке.
function RepeatFormulas({ list }: { list: RepeatList | null }) {
    const t = useText(text)
    const language = useLanguage()
    const openPage = usePageTransition()

    return (
        <>
            <h3 className="section-label">
                {list ? list.isNew ? t.start : t.repeat : '\u00a0'}
            </h3>

            <ul aria-busy={!list} className="repeat-formulas">
                {list ? list.items.map(({ id }) => {
                    const card = cardsById.get(id)

                    if (!card) {
                        return null
                    }

                    const { name, tex, sourceId } =
                        localizeBlitzStudyCard(card, language)
                    const to = `/blitz/formulas#formula-${sourceId}`

                    return (
                        <li key={id}>
                            <Link
                                onClick={(event) => (
                                    openPage(event, to, 'forward')
                                )}
                                to={to}
                            >
                                <span><MathText text={name} /></span>
                                <MathFormula tex={tex} />
                            </Link>
                        </li>
                    )
                }) : Array.from({ length: FORMULAS_COUNT }, (_, index) => (
                    <li aria-hidden="true" key={index} />
                ))}
            </ul>
        </>
    )
}


export default RepeatFormulas
