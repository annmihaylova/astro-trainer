import { Link } from 'react-router'


type SectionPlaceholderPageProps = {
    title: string
    description: string
}


function SectionPlaceholderPage({
    title,
    description,
}: SectionPlaceholderPageProps) {
    return (
        <main className="page">
            <div className="placeholder">
                <h1>{title}</h1>

                <p className="page-lead">
                    {description}
                </p>

                <p className="page-lead">
                    Раздел пока в работе.
                </p>

                <Link
                    className="btn"
                    to="/"
                >
                    На главную
                </Link>
            </div>
        </main>
    )
}


export default SectionPlaceholderPage
