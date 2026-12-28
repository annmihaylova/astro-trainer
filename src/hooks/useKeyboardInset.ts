import { useEffect, useState } from 'react'


const TEXT_FIELD = 'input:not([type="checkbox"]), textarea'
// меньше — это панели самого браузера
const MIN_KEYBOARD_PX = 120


/*
 * Сколько пикселей снизу закрыла экранная клавиатура, пока набирают
 * текст внутри страницы. 0 — клавиатуры нет.
 */
export function useKeyboardInset(): number {
    const [inset, setInset] = useState(0)

    useEffect(() => {
        const view = window.visualViewport

        if (!view) {
            return
        }

        function measure() {
            const isTyping = document.activeElement?.matches(TEXT_FIELD)
                && !document.activeElement.closest('dialog')
            // При увеличенной щипком странице видимая часть тоже меньше.
            const covered = view && view.scale < 1.05
                ? window.innerHeight - view.height - view.offsetTop
                : 0

            setInset(
                isTyping && covered > MIN_KEYBOARD_PX
                    ? Math.round(covered)
                    : 0,
            )
        }

        view.addEventListener('resize', measure)
        view.addEventListener('scroll', measure)
        document.addEventListener('focusin', measure)
        document.addEventListener('focusout', measure)

        return () => {
            view.removeEventListener('resize', measure)
            view.removeEventListener('scroll', measure)
            document.removeEventListener('focusin', measure)
            document.removeEventListener('focusout', measure)
        }
    }, [])

    return inset
}
