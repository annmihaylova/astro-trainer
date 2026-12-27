import { BlitzRows, NablaRows } from '../components/StudyRows'
import { useStudyOverview } from '../hooks/useStudyOverview'
import { useText } from '../i18n/text'
import { sectionText } from '../siteSections'


/*
 * Страница тура: чем заняться и сколько уже выучено.
 * Занятия открываются на весь экран и возвращают сюда.
 */
function RoundPage({
    round,
}: {
    round: 'nabla' | 'blitz'
}) {
    const names = useText(sectionText)
    const { overview } = useStudyOverview()
    const Rows = round === 'nabla' ? NablaRows : BlitzRows

    return (
        <main className="page round-page">
            <header>
                <h1>{names.sections[round]}</h1>
            </header>

            <Rows overview={overview} />
        </main>
    )
}


export default RoundPage
