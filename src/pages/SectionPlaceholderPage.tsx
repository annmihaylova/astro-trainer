import { Link } from 'react-router'

import { defineText, useText } from '../i18n/text'


const text = defineText({
    ru: {
        inProgress: 'Раздел в работе',
        home: 'На главную',
    },
    en: {
        inProgress: 'This section is in progress',
        home: 'Back to home',
    },
})


type SectionPlaceholderPageProps = {
    title: string
}


function SectionPlaceholderPage({
    title,
}: SectionPlaceholderPageProps) {
    const t = useText(text)

    return (
        <main className="page">
            <div className="placeholder">
                <h1>{title}</h1>

                <p className="page-lead">
                    {t.inProgress}
                </p>

                <Link
                    className="btn"
                    to="/"
                >
                    {t.home}
                </Link>
            </div>
        </main>
    )
}


export default SectionPlaceholderPage
