import TheoryTopicList from '../../components/TheoryTopicList'
import { useBlitzMethods } from '../../i18n/localizedData'
import { defineText, useText } from '../../i18n/text'


const text = defineText({
    ru: {
        title: 'Методы',
        contents: 'Методы блица',
    },
    en: {
        title: 'Methods',
        contents: 'Blitz methods',
    },
})


/*
 * Теория блица: приёмы, которые повторяются
 * в блиц-тестах. Тексты — в data/blitzMethods.ts.
 */
function BlitzTheoryPage() {
    const t = useText(text)
    const topics = useBlitzMethods()

    return (
        <section className="blitz-content-page">
            <div className="blitz-intro">
                <h2>{t.title}</h2>
            </div>

            <TheoryTopicList
                contentsLabel={t.contents}
                section="blitz"
                topics={topics}
            />
        </section>
    )
}


export default BlitzTheoryPage
