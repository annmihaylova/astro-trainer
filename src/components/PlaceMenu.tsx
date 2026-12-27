import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { Link, useLocation } from 'react-router'

import { useText } from '../i18n/text'
import { usePageTransition } from '../pageTransition'
import { sectionText, siteSections } from '../siteSections'
import type { SectionKey } from '../siteSections'
import './PlaceMenu.css'


/*
 * Где мы и куда ещё можно пойти: название занятия, под ним
 * прогресс, а по нажатию — соседние занятия и другие разделы.
 */
function PlaceMenu({
    section,
    title,
    note,
}: {
    section: SectionKey
    title: string
    note?: ReactNode
}) {
    const t = useText(sectionText)
    const { pathname } = useLocation()
    const openPage = usePageTransition()
    const [isOpen, setIsOpen] = useState(false)
    const rootRef = useRef<HTMLDivElement | null>(null)
    const current = siteSections.find(({ key }) => key === section)

    useEffect(() => {
        if (!isOpen) {
            return
        }

        function handlePointerDown(event: PointerEvent) {
            if (
                event.target instanceof Node
                && !rootRef.current?.contains(event.target)
            ) {
                setIsOpen(false)
            }
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setIsOpen(false)
                rootRef.current?.querySelector('button')?.focus()
            }
        }

        // capture: карта и карточка останавливают события у себя
        document.addEventListener('pointerdown', handlePointerDown, true)
        document.addEventListener('keydown', handleKeyDown)

        return () => {
            document.removeEventListener(
                'pointerdown',
                handlePointerDown,
                true,
            )
            document.removeEventListener('keydown', handleKeyDown)
        }
    }, [isOpen])

    return (
        <div
            className="place"
            onBlur={(event) => {
                if (
                    event.relatedTarget
                    && !event.currentTarget.contains(event.relatedTarget)
                ) {
                    setIsOpen(false)
                }
            }}
            ref={rootRef}
        >
            <button
                aria-expanded={isOpen}
                className="place-button"
                onClick={(event) => {
                    // после мыши Пробел снова открывает ответ
                    if (event.detail > 0) {
                        event.currentTarget.blur()
                    }

                    setIsOpen(!isOpen)
                }}
                type="button"
            >
                <span className="place-title">
                    <span>{title}</span>
                    <ChevronDown aria-hidden="true" size={16} />
                </span>

                {note ? <span className="place-note">{note}</span> : null}
            </button>

            {isOpen ? (
                <nav
                    aria-label={t.navLabel}
                    className="place-menu"
                    // клавиши тренажёра молчат, пока меню открыто
                    data-own-keys
                >
                    {current ? (
                        <>
                            <p>{t.sections[current.key]}</p>

                            <ul>
                                {current.places.map(({ key, path }) => (
                                    <li key={key}>
                                        <Link
                                            aria-current={path === pathname
                                                ? 'page'
                                                : undefined}
                                            onClick={(event) => {
                                                setIsOpen(false)
                                                openPage(
                                                    event,
                                                    path,
                                                    'forward',
                                                )
                                            }}
                                            to={path}
                                        >
                                            {t.places[key]}
                                            {path === pathname ? (
                                                <Check
                                                    aria-hidden="true"
                                                    size={18}
                                                />
                                            ) : null}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </>
                    ) : null}

                    <ul className="place-menu-sections">
                        {siteSections
                            .filter(({ key }) => key !== section)
                            .map(({ key, path, icon: Icon }) => (
                                <li key={key}>
                                    <Link
                                        onClick={(event) => {
                                            setIsOpen(false)
                                            openPage(event, path, 'back')
                                        }}
                                        to={path}
                                    >
                                        <Icon
                                            aria-hidden="true"
                                            size={18}
                                            strokeWidth={1.75}
                                        />
                                        {t.sections[key]}
                                    </Link>
                                </li>
                            ))}
                    </ul>
                </nav>
            ) : null}
        </div>
    )
}


export default PlaceMenu
