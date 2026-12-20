import MathText from '../../components/MathText'
import TheoryTopicList from '../../components/TheoryTopicList'
import {
    nablaTheory,
    skyChartSteps,
} from '../../data/nablaTheory'


/*
 * Теория Наблы: как читать круглую карту неба.
 * Тексты и описания рисунков — в data/nablaTheory.ts.
 */
function TheoryPage() {
    return (
        <section className="nabla-content-page">
            <div className="nabla-intro">
                <h2>Как читать карту неба</h2>

                <p>
                    Всё, что нужно для скайчарта и тестов
                    по круглым картам: стороны света, широта,
                    звёздное время, координаты и особые точки.
                </p>
            </div>

            <TheoryTopicList
                contentsLabel="Темы теории"
                section="nabla"
                topics={nablaTheory}
            />

            <section className="nabla-steps">
                <h3>Порядок действий на скайчарте</h3>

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
