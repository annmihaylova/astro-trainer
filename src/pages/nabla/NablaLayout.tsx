import {
    NavLink,
    Outlet,
} from 'react-router'

import { nablaSections } from '../../data/nablaSections'
import './nabla-page.css'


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
    return (
        <main className="page">
            <nav
                aria-label="Разделы наблюдательного тура"
                className="section-tabs"
            >
                <NavLink
                    className={getTabClassName}
                    end
                    to="/nabla"
                >
                    Обзор
                </NavLink>

                {nablaSections.map((section) => (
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
