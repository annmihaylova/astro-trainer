import {
    NavLink,
    Outlet,
} from 'react-router'

import './practice-page.css'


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
    return (
        <main className="page">
            <nav
                aria-label="Разделы практического тура"
                className="section-tabs"
            >
                <NavLink
                    className={getTabClassName}
                    end
                    to="/practice"
                >
                    Решения
                </NavLink>

                <NavLink
                    className={getTabClassName}
                    to="/practice/cheatsheet"
                >
                    Шпаргалка
                </NavLink>
            </nav>

            <Outlet />
        </main>
    )
}


export default PracticeLayout
