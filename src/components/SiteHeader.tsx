import { Orbit } from 'lucide-react'
import {
    Link,
    NavLink,
} from 'react-router'

import AccountMenu from './AccountMenu'
import './SiteHeader.css'


/*
 * Четыре раздела сайта под привычными названиями.
 * Активный раздел подсвечивается, поэтому всегда
 * видно, где ты находишься.
 */
const siteSections = [
    {
        title: 'Набла',
        path: '/nabla',
    },
    {
        title: 'Блиц',
        path: '/blitz',
    },
    {
        title: 'Праки',
        path: '/practice',
    },
    {
        title: 'Теорка',
        path: '/theory',
    },
] as const


function SiteHeader() {
    return (
        <header className="site-header">
            <div className="site-header-inner">
                <Link
                    className="site-brand"
                    to="/"
                >
                    <Orbit
                        aria-hidden="true"
                        className="site-brand-mark"
                        size={20}
                        strokeWidth={1.75}
                    />

                    <span>Astro Trainer</span>
                </Link>

                <nav
                    aria-label="Разделы сайта"
                    className="site-nav"
                >
                    {siteSections.map((section) => (
                        <NavLink
                            className={({ isActive }) =>
                                isActive
                                    ? 'site-nav-link site-nav-link--active'
                                    : 'site-nav-link'
                            }
                            key={section.path}
                            to={section.path}
                        >
                            {section.title}
                        </NavLink>
                    ))}
                </nav>

                <AccountMenu />
            </div>
        </header>
    )
}


export default SiteHeader
