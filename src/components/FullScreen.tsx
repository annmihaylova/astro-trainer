import type { ReactNode } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link, useLocation } from 'react-router'

import { useMediaQuery } from '../hooks/useMediaQuery'
import { defineText, useText } from '../i18n/text'
import { usePageTransition } from '../pageTransition'
import { siteSections } from '../siteSections'
import type { SectionKey } from '../siteSections'
import BrowserFullScreen from './BrowserFullScreen'
import PlaceLinks from './PlaceLinks'
import PlaceMenu from './PlaceMenu'
import SectionLinks from './SectionLinks'
import SiteBrand from './SiteBrand'
import './SiteHeader.css'
import './FullScreen.css'


const text = defineText({
    ru: {
        close: 'Назад',
    },
    en: {
        close: 'Back',
    },
})


type FullScreenProps = {
    section: SectionKey
    title: string
    // строка под названием: прогресс или задание
    note?: ReactNode
    // кнопка у названия: панель под ней
    leading?: ReactNode
    // кнопки занятия справа
    tools?: ReactNode
    className?: string
    // весь экран тёмный, какой бы ни была тема сайта
    isDark?: boolean
    // куда ведёт стрелка, если не на страницу раздела
    closeTo?: string
    children: ReactNode
}


/*
 * Занятие на весь экран. Верхняя строка та же, что на страницах,
 * и разделы с занятиями стоят на тех же местах. Где для занятий узко,
 * вместо них стрелка назад и название с меню.
 * Справа действия занятия. Остальное — содержание.
 */
function FullScreen({
    section,
    title,
    note,
    leading,
    tools,
    className = '',
    isDark = false,
    closeTo,
    children,
}: FullScreenProps) {
    const t = useText(text)
    const openPage = usePageTransition()
    const { pathname } = useLocation()
    // столько же в PlaceLinks.css: занятия раздела видны в строке
    const isWide = useMediaQuery('(min-width: 1100px)')
    const { path = '/', places = [] } =
        siteSections.find(({ key }) => key === section) ?? {}
    const backTo = closeTo ?? path
    // само занятие есть среди разделов, у ноутбука своё название
    const isPlace = places.some((place) => place.path === pathname)

    return (
        <main
            className={`full-screen ${className}`}
            data-scheme={isDark ? 'dark' : undefined}
        >
            <h1 className="visually-hidden">{title}</h1>

            <header
                className={isPlace
                    ? 'full-bar full-bar--place top-bar'
                    : 'full-bar top-bar'}
            >
                <SiteBrand />

                <SectionLinks />

                <PlaceLinks section={section} />

                <Link
                    aria-label={t.close}
                    className="full-bar-button full-bar-back"
                    onClick={(event) => openPage(event, backTo, 'back')}
                    title={t.close}
                    to={backTo}
                >
                    <ArrowLeft aria-hidden="true" size={20} />
                </Link>

                {isWide && !isPlace ? (
                    <p className="full-bar-title">
                        <b>{title}</b>
                        {note ? <span>{note}</span> : null}
                    </p>
                ) : (
                    <PlaceMenu note={note} section={section} title={title} />
                )}

                {leading}

                <div className="full-bar-end">
                    {tools}

                    <BrowserFullScreen />
                </div>
            </header>

            {children}
        </main>
    )
}


export default FullScreen
