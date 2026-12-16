import {
    NavLink,
    Outlet,
} from 'react-router'

import './blitz-page.css'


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
    return (
        <main className="page">
            <nav
                aria-label="Разделы блица"
                className="section-tabs"
            >
                <NavLink
                    className={getTabClassName}
                    end
                    to="/blitz"
                >
                    Формулы
                </NavLink>

                <NavLink
                    className={getTabClassName}
                    to="/blitz/theory"
                >
                    Теория
                </NavLink>
            </nav>

            <Outlet />
        </main>
    )
}


export default BlitzLayout
