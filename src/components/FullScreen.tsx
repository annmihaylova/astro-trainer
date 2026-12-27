import type { ReactNode } from 'react'
import { X } from 'lucide-react'
import { Link } from 'react-router'

import { defineText, useText } from '../i18n/text'
import { usePageTransition } from '../pageTransition'
import { siteSections } from '../siteSections'
import type { SectionKey } from '../siteSections'
import BrowserFullScreen from './BrowserFullScreen'
import PlaceMenu from './PlaceMenu'
import SectionLinks from './SectionLinks'
import './FullScreen.css'


const text = defineText({
    ru: {
        close: 'Закрыть',
    },
    en: {
        close: 'Close',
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
    // куда ведёт крестик, если не на страницу раздела
    closeTo?: string
    children: ReactNode
}


/*
 * Занятие на весь экран. Сверху видно, где мы: название с меню
 * соседних занятий, а на широком экране и все разделы сайта.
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
    closeTo = siteSections.find(({ key }) => key === section)?.path ?? '/',
    children,
}: FullScreenProps) {
    const t = useText(text)
    const openPage = usePageTransition()

    return (
        <main
            className={`full-screen ${className}`}
            data-scheme={isDark ? 'dark' : undefined}
        >
            <h1 className="visually-hidden">{title}</h1>

            <header className="full-bar">
                <div className="full-bar-start">
                    <Link
                        aria-label={t.close}
                        className="full-bar-button"
                        onClick={(event) => openPage(event, closeTo, 'back')}
                        title={t.close}
                        to={closeTo}
                    >
                        <X aria-hidden="true" size={20} />
                    </Link>

                    <PlaceMenu note={note} section={section} title={title} />

                    {leading}
                </div>

                <SectionLinks className="full-bar-sections" />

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
