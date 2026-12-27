import MathText from '../../components/MathText'
import TheoryTopicList from '../../components/TheoryTopicList'
import {
    useNablaTheory,
    useSkyChartSteps,
} from '../../i18n/localizedData'
import { defineText, useText } from '../../i18n/text'


const text = defineText({
    ru: {
        title: 'Как читать карту',
        contents: 'Темы теории',
        steps: 'Порядок действий на скайчарте',
    },
    en: {
        title: 'Reading a chart',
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
        <>
            <header className="page-header">
                <h1>{t.title}</h1>
            </header>

            <TheoryTopicList
                contentsLabel={t.contents}
                topics={topics}
            >
                <section className="nabla-steps">
                    <h2>{t.steps}</h2>

                    <ol>
                        {skyChartSteps.map((step) => (
                            <li key={step}>
                                <MathText text={step} />
                            </li>
                        ))}
                    </ol>
                </section>
            </TheoryTopicList>
        </>
    )
}


export default TheoryPage
