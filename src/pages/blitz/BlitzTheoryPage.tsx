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
        <>
            <header className="page-header">
                <h1>{t.title}</h1>
            </header>

            <TheoryTopicList
                contentsLabel={t.contents}
                topics={topics}
            />
        </>
    )
}


export default BlitzTheoryPage
