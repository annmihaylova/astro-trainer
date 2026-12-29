import { Link } from 'react-router'

import { usePageTransition } from '../../pageTransition'


export type BarItem = {
    key: string
    title: string
    // от 0 до 1; null — считать пока нечего
    share: number | null
    value: string
    to?: string
}


// Строки «название, тонкая полоса, число».
function BarList({
    label,
    items,
    tone,
}: {
    label: string
    items: readonly BarItem[]
    // выученное зелёное, средний результат синий
    tone: 'learned' | 'average'
}) {
    const openPage = usePageTransition()

    return (
        <ul aria-label={label} className={`bar-list bar-list--${tone}`}>
            {items.map(({ key, title, share, value, to }) => {
                const content = (
                    <>
                        <span>{title}</span>

                        <span aria-hidden="true" className="bar-list-bar">
                            <span style={{ width: `${(share ?? 0) * 100}%` }} />
                        </span>

                        <span className="bar-list-value">{value}</span>
                    </>
                )

                return (
                    <li key={key}>
                        {to ? (
                            <Link
                                className="bar-list-row"
                                onClick={(event) => (
                                    openPage(event, to, 'forward')
                                )}
                                to={to}
                            >
                                {content}
                            </Link>
                        ) : (
                            <div className="bar-list-row">{content}</div>
                        )}
                    </li>
                )
            })}
        </ul>
    )
}


export default BarList
