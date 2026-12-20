import FlashcardTrainer from '../../components/FlashcardTrainer'
import MessierTrainer from '../../components/MessierTrainer'
import {
    defineText,
    useText,
} from '../../i18n/text'


const text = defineText({
    ru: {
        title: 'Объекты Мессье',
    },
    en: {
        title: 'Messier objects',
    },
})


function MessierPage() {
    const t = useText(text)

    return (
        <section className="nabla-content-page">
            <div className="nabla-intro">
                <h2>{t.title}</h2>
            </div>

            <FlashcardTrainer kind="messier">
                <MessierTrainer />
            </FlashcardTrainer>
        </section>
    )
}


export default MessierPage
