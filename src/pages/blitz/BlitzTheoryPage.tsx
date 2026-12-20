import TheoryTopicList from '../../components/TheoryTopicList'
import { blitzMethods } from '../../data/blitzMethods'


/*
 * Теория блица: приёмы, которые повторяются
 * в блиц-тестах. Тексты — в data/blitzMethods.ts.
 */
function BlitzTheoryPage() {
    return (
        <section className="blitz-content-page">
            <div className="blitz-intro">
                <h2>Методы</h2>

                <p className="blitz-methods-lead">
                    Приёмы, которые повторяются в блиц-тестах
                    прошлых лет. У каждого есть короткая выжимка,
                    формулы и один разобранный пример.
                </p>
            </div>

            <TheoryTopicList
                contentsLabel="Методы блица"
                section="blitz"
                topics={blitzMethods}
            />
        </section>
    )
}


export default BlitzTheoryPage
