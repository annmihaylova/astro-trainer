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
        contents: 'Темы теории',
        steps: 'Порядок действий на скайчарте',
    },
    en: {
        title: 'How to read a sky chart',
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
