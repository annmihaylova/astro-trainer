import { NavLink } from 'react-router'

import { usePageTransition } from '../pageTransition'
import Glide from './Glide'


export type SectionTab = {
    title: string
    path: string
    // вкладка с адресом самого раздела
    isIndex?: boolean
}


/*
 * Вкладки внутри раздела. Стили — в App.css.
 */
function SectionTabs({
    label,
    tabs,
}: {
    label: string
    tabs: readonly SectionTab[]
}) {
    const openPage = usePageTransition()

    return (
        <Glide
            as="nav"
            aria-label={label}
            className="section-tabs"
        >
            {tabs.map((tab) => (
                <NavLink
                    className={({ isActive }) => (
                        isActive
                            ? 'section-tab section-tab--active'
                            : 'section-tab'
                    )}
                    end={tab.isIndex}
                    key={tab.path}
                    onClick={(event) => openPage(event, tab.path)}
                    to={tab.path}
                >
                    {tab.title}
                </NavLink>
            ))}
        </Glide>
    )
}


export default SectionTabs
