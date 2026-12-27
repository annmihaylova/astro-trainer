import { useLayoutEffect, useRef } from 'react'
import type { RefObject } from 'react'
import { createPortal } from 'react-dom'

import { defineText, useText } from '../../i18n/text'
import './SuggestionMenu.css'


const text = defineText({
    ru: { label: 'Подсказки' },
    en: { label: 'Suggestions' },
})

const GAP_PX = 4
const EDGE_PX = 8

// Где на экране символ с этим номером: по раскрашенной копии кода.
function getPlace(code: HTMLElement, offset: number): DOMRect | null {
    const walker = document.createTreeWalker(code, NodeFilter.SHOW_TEXT)
    let left = offset

    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const length = node.textContent?.length ?? 0

        if (left <= length) {
            const range = document.createRange()

            range.setStart(node, left)
            range.collapse(true)

            const place = range.getClientRects()[0]

            // на границе частей координаты есть только у следующей
            if (place) {
                return place
            }
        }

        left = Math.max(0, left - length)
    }

    return null
}


/*
 * Подсказки у слова. Лежат поверх страницы, фокус остаётся
 * в коде: выбирают клавишами, мышью или пальцем.
 */
function SuggestionMenu({
    id,
    codeRef,
    offset,
    items,
    selected,
    onChoose,
}: {
    id: string
    codeRef: RefObject<HTMLElement | null>
    // номер символа, у которого стоит список
    offset: number
    items: readonly string[]
    selected: number
    onChoose: (index: number) => void
}) {
    const t = useText(text)
    const menuRef = useRef<HTMLUListElement | null>(null)

    useLayoutEffect(() => {
        function place() {
            const menu = menuRef.current
            const word = codeRef.current && getPlace(codeRef.current, offset)

            if (!menu || !word) {
                return
            }

            // клавиатура телефона уменьшает видимую часть
            const view = window.visualViewport
            const bottom = (view?.offsetTop ?? 0)
                + (view?.height ?? window.innerHeight)
            const { height, width } = menu.getBoundingClientRect()
            const isBelow = word.bottom + GAP_PX + height <= bottom - EDGE_PX

            menu.style.left = `${Math.max(EDGE_PX, Math.min(
                word.left - EDGE_PX,
                window.innerWidth - width - EDGE_PX,
            ))}px`
            menu.style.top = `${isBelow
                ? word.bottom + GAP_PX
                : Math.max(EDGE_PX, word.top - GAP_PX - height)}px`
        }

        place()
        window.addEventListener('scroll', place, true)
        window.addEventListener('resize', place)
        window.visualViewport?.addEventListener('resize', place)

        return () => {
            window.removeEventListener('scroll', place, true)
            window.removeEventListener('resize', place)
            window.visualViewport?.removeEventListener('resize', place)
        }
    }, [codeRef, items, offset])

    useLayoutEffect(() => {
        menuRef.current
            ?.querySelector('[aria-selected="true"]')
            ?.scrollIntoView({ block: 'nearest' })
    }, [items, selected])

    return createPortal(
        <ul
            aria-label={t.label}
            className="suggestions"
            id={id}
            // нажатие не забирает фокус у кода
            onMouseDown={(event) => event.preventDefault()}
            ref={menuRef}
            role="listbox"
        >
            {items.map((item, index) => (
                <li
                    aria-selected={index === selected}
                    id={`${id}-${index}`}
                    key={item}
                    onClick={() => onChoose(index)}
                    role="option"
                >
                    {item}
                </li>
            ))}
        </ul>,
        document.body,
    )
}


export default SuggestionMenu
