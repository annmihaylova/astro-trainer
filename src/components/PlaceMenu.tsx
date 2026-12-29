import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { Link, useLocation } from 'react-router'

import { useText } from '../i18n/text'
import { usePageTransition } from '../pageTransition'
import { usePlaceProgress } from '../progress/placeProgress'
import { findPlace, sectionText, siteSections } from '../siteSections'
import type { SectionKey } from '../siteSections'
import './PlaceMenu.css'


/*
 * Где мы: название занятия, под ним прогресс, а по нажатию —
 * соседние занятия этого раздела.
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
    const progress = usePlaceProgress()
    const [isOpen, setIsOpen] = useState(false)
    const rootRef = useRef<HTMLDivElement | null>(null)
    const places = siteSections.find(({ key }) => key === section)?.places
        ?? []
    const currentPath = findPlace(places, pathname)?.path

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
                    aria-label={t.sections[section]}
                    className="place-menu"
                    // клавиши тренажёра молчат, пока меню открыто
                    data-own-keys
                >
                    <ul>
                        {places.map(({ key, path }) => (
                            <li key={key}>
                                <Link
                                    aria-current={path === currentPath
                                        ? 'page'
                                        : undefined}
                                    onClick={(event) => {
                                        setIsOpen(false)
                                        openPage(event, path, 'forward')
                                    }}
                                    style={{
                                        '--mastered':
                                            progress[key]?.share ?? 0,
                                    } as CSSProperties}
                                    to={path}
                                >
                                    {t.places[key]}
                                    <span className="place-menu-count">
                                        {progress[key]?.label}
                                    </span>
                                    {path === currentPath ? (
                                        <Check aria-hidden="true" size={18} />
                                    ) : null}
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
