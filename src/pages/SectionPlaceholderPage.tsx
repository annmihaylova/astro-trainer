import { Link } from 'react-router'

import { defineText, useText } from '../i18n/text'


const text = defineText({
    ru: {
        inProgress: 'Раздел пока в работе.',
        home: 'На главную',
    },
    en: {
        inProgress: 'This section is still in progress.',
        home: 'Back to home',
    },
})


type SectionPlaceholderPageProps = {
    title: string
    description: string
}


function SectionPlaceholderPage({
    title,
    description,
}: SectionPlaceholderPageProps) {
    const t = useText(text)

    return (
        <main className="page">
            <div className="placeholder">
                <h1>{title}</h1>

                <p className="page-lead">
                    {description}
                </p>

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
