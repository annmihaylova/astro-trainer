import MathText from '../../components/MathText'
import TheoryTopicList from '../../components/TheoryTopicList'
import {
    useNablaTheory,
    useSkyChartSteps,
} from '../../i18n/localizedData'
import { defineText, useText } from '../../i18n/text'


const text = defineText({
    ru: {
        title: 'Как читать карту неба',
        lead: 'Всё, что нужно для скайчарта и тестов '
            + 'по круглым картам: стороны света, широта, '
            + 'звёздное время, координаты и особые точки.',
        contents: 'Темы теории',
        steps: 'Порядок действий на скайчарте',
    },
    en: {
        title: 'How to read a sky chart',
        lead: 'Everything you need for the sky chart round and '
            + 'tests on round charts: cardinal points, latitude, '
            + 'sidereal time, coordinates and special points.',
        contents: 'Theory topics',
        steps: 'Working through a sky chart, step by step',
    },
})


/*
 * Теория Наблы: как читать круглую карту неба.
 * Тексты и описания рисунков — в data/nablaTheory.ts.
 */
function TheoryPage() {
    const t = useText(text)
    const topics = useNablaTheory()
    const skyChartSteps = useSkyChartSteps()

    return (
        <section className="nabla-content-page">
            <div className="nabla-intro">
                <h2>{t.title}</h2>

                <p>
                    {t.lead}
                </p>
            </div>

            <TheoryTopicList
                contentsLabel={t.contents}
                section="nabla"
                topics={topics}
            />

            <section className="nabla-steps">
                <h3>{t.steps}</h3>

                <ol>
                    {skyChartSteps.map((step) => (
                        <li key={step}>
                            <MathText text={step} />
                        </li>
                    ))}
                </ol>
            </section>
        </section>
    )
}


export default TheoryPage
