import { BlitzRows, NablaRows } from '../components/StudyRows'
import BlitzDifficulty from '../components/trainer/BlitzDifficulty'
import SkyDifficulty from '../components/trainer/SkyDifficulty'
import { useStudyOverview } from '../hooks/useStudyOverview'
import { defineText, useText } from '../i18n/text'
import { sectionText } from '../siteSections'
import '../components/trainer/trainer.css'


const text = defineText({
    ru: {
        difficulty: {
            nabla: 'Сложность: звёзды и Мессье',
            blitz: 'Сложность',
        },
    },
    en: {
        difficulty: {
            nabla: 'Difficulty: stars and Messier',
            blitz: 'Difficulty',
        },
    },
})


/*
 * Страница тура: чем заняться, сколько уже выучено и насколько
 * трудно. Занятия открываются на весь экран и возвращают сюда.
 */
function RoundPage({
    round,
}: {
    round: 'nabla' | 'blitz'
}) {
    const t = useText(text)
    const names = useText(sectionText)
    const { overview } = useStudyOverview()
    const Rows = round === 'nabla' ? NablaRows : BlitzRows

    return (
        <main className="page round-page">
            <header>
                <h1>{names.sections[round]}</h1>
            </header>

            <Rows overview={overview} />

            <section className="round-difficulty">
                <h2>{t.difficulty[round]}</h2>
                {round === 'nabla' ? <SkyDifficulty /> : <BlitzDifficulty />}
            </section>
        </main>
    )
}


export default RoundPage
