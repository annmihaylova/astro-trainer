import {
    NavLink,
    Outlet,
} from 'react-router'

import { nablaSections } from '../../data/nablaSections'
import { defineText, useText } from '../../i18n/text'
import './nabla-page.css'


const text = defineText({
    ru: {
        tabs: 'Разделы наблюдательного тура',
        overview: 'Обзор',
    },
    en: {
        tabs: 'Observational round sections',
        overview: 'Overview',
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


function NablaLayout() {
    const t = useText(text)
    const sections = useText(nablaSections)

    return (
        <main className="page">
            <nav
                aria-label={t.tabs}
                className="section-tabs"
            >
                <NavLink
                    className={getTabClassName}
                    end
                    to="/nabla"
                >
                    {t.overview}
                </NavLink>

                {sections.map((section) => (
                    <NavLink
                        className={getTabClassName}
                        key={section.path}
                        to={section.path}
                    >
                        {section.shortTitle}
                    </NavLink>
                ))}
            </nav>

            <Outlet />
        </main>
    )
}


export default NablaLayout
