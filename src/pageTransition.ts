import type { MouseEvent } from 'react'
import { flushSync } from 'react-dom'
import { useNavigate } from 'react-router'


export type PageDirection = 'forward' | 'back'

let lastTransition: ViewTransition | null = null


// Вкладка правее открытой — вперёд, левее — назад.
function findDirection(link: HTMLElement): PageDirection {
    const current = link.parentElement
        ?.querySelector('[aria-current="page"]')
    const isBefore = current
        && current.compareDocumentPosition(link)
            & Node.DOCUMENT_POSITION_PRECEDING

    return isBefore ? 'back' : 'forward'
}


/*
 * Плавный переход между страницами: новая проявляется поверх
 * старой с небольшим сдвигом в сторону движения. Стили — в motion.css.
 * Где браузер так не умеет или анимации выключены, ссылка работает
 * как обычная.
 *
 * Возвращает обработчик onClick для Link и NavLink.
 */
export function usePageTransition() {
    const navigate = useNavigate()

    return (
        event: MouseEvent<HTMLAnchorElement>,
        to: string,
        direction?: PageDirection,
    ) => {
        if (
            event.defaultPrevented
            || event.button !== 0
            || event.metaKey
            || event.ctrlKey
            || event.shiftKey
            || event.altKey
            || !('startViewTransition' in document)
            || window.location.pathname === to
            || window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            return
        }

        const link = event.currentTarget
        const root = document.documentElement
        const tabs = document.querySelector('.section-tabs')

        event.preventDefault()
        root.dataset.nav = direction ?? findDirection(link)

        // Вкладки раздела превращаются во вкладки нового раздела,
        // если они на экране. Внутри раздела едет только подложка.
        if (tabs && tabs.getBoundingClientRect().bottom > 0) {
            root.dataset.navTabs = tabs.contains(link) ? 'same' : 'morph'
        } else {
            delete root.dataset.navTabs
        }

        const transition = document.startViewTransition(() => {
            flushSync(() => {
                void navigate(to)
            })
        })

        lastTransition = transition
        // Новый переход обрывает прежний, это не ошибка.
        transition.ready.catch(() => undefined)
        void transition.finished.finally(() => {
            if (lastTransition === transition) {
                delete root.dataset.nav
                delete root.dataset.navTabs
            }
        })
    }
}
