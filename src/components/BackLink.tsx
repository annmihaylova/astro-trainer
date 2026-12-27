import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router'

import { usePageTransition } from '../pageTransition'


/*
 * Возврат на страницу раздела. Стили — в App.css.
 */
function BackLink({
    to,
    title,
}: {
    to: string
    title: string
}) {
    const openPage = usePageTransition()

    return (
        <Link
            className="page-back"
            onClick={(event) => openPage(event, to, 'back')}
            to={to}
        >
            <ArrowLeft aria-hidden="true" size={16} />
            {title}
        </Link>
    )
}


export default BackLink
