import { Orbit } from 'lucide-react'
import {
    Link,
    NavLink,
} from 'react-router'

import { defineText, useText } from '../i18n/text'
import AccountMenu from './AccountMenu'
import LanguageSwitch from './LanguageSwitch'
import './SiteHeader.css'


/*
 * Четыре раздела сайта под привычными названиями.
 * Активный раздел подсвечивается, поэтому всегда
 * видно, где вы находитесь.
 */
const text = defineText({
    ru: {
        sections: {
            nabla: 'Набла',
            blitz: 'Блиц',
            practice: 'Праки',
            theory: 'Теорка',
        },
        navLabel: 'Разделы сайта',
    },
    en: {
        sections: {
            nabla: 'Nabla',
            blitz: 'Blitz',
            practice: 'Practicals',
            theory: 'Theory',
        },
        navLabel: 'Site sections',
    },
})


const siteSections = [
    {
        key: 'nabla',
        path: '/nabla',
    },
    {
        key: 'blitz',
        path: '/blitz',
    },
    {
        key: 'practice',
        path: '/practice',
    },
    {
        key: 'theory',
        path: '/theory',
    },
] as const


function SiteHeader() {
    const t = useText(text)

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
                    aria-label={t.navLabel}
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
                            {t.sections[section.key]}
                        </NavLink>
                    ))}
                </nav>

                <div className="site-header-tools">
                    <LanguageSwitch />
                    <AccountMenu />
                </div>
            </div>
        </header>
    )
}


export default SiteHeader
