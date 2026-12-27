import { Outlet } from 'react-router'

import BackLink from '../components/BackLink'
import { defineText, useText } from '../i18n/text'
import './nabla/nabla-page.css'


const text = defineText({
    ru: { nabla: 'Набла', blitz: 'Блиц' },
    en: { nabla: 'Nabla', blitz: 'Blitz' },
})


/*
 * Страницы для чтения внутри тура: теория, формулы, методы.
 */
function RoundSubPage({
    round,
}: {
    round: 'nabla' | 'blitz'
}) {
    const t = useText(text)

    return (
        <main className="page">
            <BackLink title={t[round]} to={`/${round}`} />
            <Outlet />
        </main>
    )
}


export default RoundSubPage
