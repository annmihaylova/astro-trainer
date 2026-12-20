import {
    NavLink,
    Outlet,
} from 'react-router'

import { defineText, useText } from '../../i18n/text'
import './blitz-page.css'


const text = defineText({
    ru: {
        tabs: 'Разделы блица',
        formulas: 'Формулы',
        theory: 'Теория',
    },
    en: {
        tabs: 'Blitz sections',
        formulas: 'Formulas',
        theory: 'Theory',
    },
})


function getTabClassName({
    isActive,
}: {
    isActive: boolean
}): string {
    return isActive
        ? 'section-tab section-tab--active'
        : 'section-tab'
}


function BlitzLayout() {
    const t = useText(text)

    return (
        <main className="page">
            <nav
                aria-label={t.tabs}
                className="section-tabs"
            >
                <NavLink
                    className={getTabClassName}
                    end
                    to="/blitz"
                >
                    {t.formulas}
                </NavLink>

                <NavLink
                    className={getTabClassName}
                    to="/blitz/theory"
                >
                    {t.theory}
                </NavLink>
            </nav>

            <Outlet />
        </main>
    )
}


export default BlitzLayout
