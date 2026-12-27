import { NavLink } from 'react-router'

import { useText } from '../i18n/text'
import { usePageTransition } from '../pageTransition'
import { sectionText, siteSections } from '../siteSections'
import Glide from './Glide'


/*
 * Разделы сайта. На компьютере они в шапке, на телефоне — панель
 * вкладок внизу экрана, под большим пальцем; там же «Главная».
 * В занятии на весь экран — та же капсула на том же месте.
 */
function SectionLinks({ className = 'site-nav' }: { className?: string }) {
    const t = useText(sectionText)
    const openPage = usePageTransition()

    return (
        <Glide
            as="nav"
            aria-label={t.navLabel}
            className={className}
        >
            <span aria-hidden="true" className="site-glass" />

            {siteSections.map(({ key, path, icon: Icon }) => (
                <NavLink
                    className={({ isActive }) => [
                        'site-nav-link',
                        `site-nav-link--${key}`,
                        isActive ? 'site-nav-link--active' : '',
                    ].filter(Boolean).join(' ')}
                    end={path === '/'}
                    key={path}
                    onClick={(event) => openPage(event, path)}
                    to={path}
                >
                    <Icon
                        aria-hidden="true"
                        size={22}
                        strokeWidth={1.75}
                    />
                    <span>{t.sections[key]}</span>
                </NavLink>
            ))}
        </Glide>
    )
}


export default SectionLinks
