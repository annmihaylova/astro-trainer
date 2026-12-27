import { defineText, useText } from '../i18n/text'
import '../components/StudyRows.css'


const text = defineText({
    ru: { soon: 'Скоро' },
    en: { soon: 'Coming soon' },
})


// Раздел, который ещё не готов.
function SectionPlaceholderPage({ title }: { title: string }) {
    const t = useText(text)

    return (
        <main className="page round-page">
            <header>
                <h1>{title}</h1>
            </header>

            <p className="page-lead">{t.soon}</p>
        </main>
    )
}


export default SectionPlaceholderPage
