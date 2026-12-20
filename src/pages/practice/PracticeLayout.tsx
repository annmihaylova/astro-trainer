import {
    NavLink,
    Outlet,
} from 'react-router'

import { defineText, useText } from '../../i18n/text'
import RussianOnlyNote from './RussianOnlyNote'
import './practice-page.css'


const text = defineText({
    ru: {
        tabs: 'Разделы практического тура',
        solutions: 'Решения',
        cheatsheet: 'Шпаргалка',
    },
    en: {
        tabs: 'Practical round sections',
        solutions: 'Solutions',
        cheatsheet: 'Cheat sheet',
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


function PracticeLayout() {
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
                    to="/practice"
                >
                    {t.solutions}
                </NavLink>

                <NavLink
                    className={getTabClassName}
                    to="/practice/cheatsheet"
                >
                    {t.cheatsheet}
                </NavLink>
            </nav>

            <RussianOnlyNote />

            <Outlet />
        </main>
    )
}


export default PracticeLayout
