import { Orbit } from 'lucide-react'
import { Link } from 'react-router'

import { usePageTransition } from '../pageTransition'


// Название сайта в верхней строке, ведёт на главную.
function SiteBrand() {
    const openPage = usePageTransition()

    return (
        <Link
            aria-label="Astro Trainer"
            className="site-brand"
            onClick={(event) => openPage(event, '/', 'back')}
            to="/"
        >
            <Orbit
                aria-hidden="true"
                className="site-brand-mark"
                size={24}
                strokeWidth={1.75}
            />

            <span>Astro Trainer</span>
        </Link>
    )
}


export default SiteBrand
