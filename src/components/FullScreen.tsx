import { useState } from 'react'
import type { MouseEvent, ReactNode } from 'react'
import { X } from 'lucide-react'
import { Link } from 'react-router'

import { defineText, useText } from '../i18n/text'
import { usePageTransition } from '../pageTransition'
import { siteSections } from '../siteSections'
import type { SectionKey } from '../siteSections'
import BrowserFullScreen from './BrowserFullScreen'
import Dialog from './Dialog'
import LevelBars from './LevelBars'
import PlaceMenu from './PlaceMenu'
import SectionLinks from './SectionLinks'
import './FullScreen.css'


const text = defineText({
    ru: {
        close: 'Закрыть',
        difficulty: 'Сложность',
    },
    en: {
        close: 'Close',
        difficulty: 'Difficulty',
    },
})


export type Difficulty = {
    // 1–3 полоски, 0 — каждый раз разная
    level: number
    title: string
    render: (close: () => void) => ReactNode
}

type FullScreenProps = {
    section: SectionKey
    title: string
    // строка под названием: прогресс или задание
    note?: ReactNode
    // кнопка у названия: панель под ней
    leading?: ReactNode
    // кнопки занятия слева от сложности
    actions?: ReactNode
    difficulty?: Difficulty
    // кнопки занятия справа от сложности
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
 * Справа сложность и действия занятия. Остальное — содержание.
 */
function FullScreen({
    section,
    title,
    note,
    leading,
    actions,
    difficulty,
    tools,
    className = '',
    isDark = false,
    closeTo = siteSections.find(({ key }) => key === section)?.path ?? '/',
    children,
}: FullScreenProps) {
    const t = useText(text)
    const openPage = usePageTransition()
    const [isDifficultyOpen, setIsDifficultyOpen] = useState(false)

    /*
     * После мыши фокус не остаётся на кнопке, иначе Пробел
     * открывал бы сложность, а не ответ.
     */
    function run(
        event: MouseEvent<HTMLButtonElement>,
        action: () => void,
    ) {
        if (event.detail > 0) {
            event.currentTarget.blur()
        }

        action()
    }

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
                    {actions}

                    {difficulty ? (
                        <button
                            aria-haspopup="dialog"
                            aria-label={`${t.difficulty}: ${difficulty.title}`}
                            className="full-bar-button full-bar-button--labelled full-bar-difficulty"
                            onClick={(event) => run(
                                event,
                                () => setIsDifficultyOpen(true),
                            )}
                            title={t.difficulty}
                            type="button"
                        >
                            <LevelBars level={difficulty.level} />
                            <span>{difficulty.title}</span>
                        </button>
                    ) : null}

                    {tools}

                    <BrowserFullScreen />
                </div>
            </header>

            {children}

            {isDifficultyOpen && difficulty ? (
                <Dialog
                    onClose={() => setIsDifficultyOpen(false)}
                    size="small"
                    title={t.difficulty}
                >
                    {difficulty.render(() => setIsDifficultyOpen(false))}
                </Dialog>
            ) : null}
        </main>
    )
}


export default FullScreen
