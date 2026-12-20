import FlashcardTrainer from '../../components/FlashcardTrainer'
import StarsTrainer from '../../components/StarsTrainer'
import {
    defineText,
    useText,
} from '../../i18n/text'


const text = defineText({
    ru: {
        title: 'Звёзды',
    },
    en: {
        title: 'Stars',
    },
})


function StarsPage() {
    const t = useText(text)

    return (
        <section className="nabla-content-page">
            <div className="nabla-intro">
                <h2>{t.title}</h2>
            </div>

            <FlashcardTrainer kind="stars">
                <StarsTrainer />
            </FlashcardTrainer>
        </section>
    )
}


export default StarsPage
