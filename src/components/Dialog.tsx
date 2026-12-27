import { useId, useLayoutEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { X } from 'lucide-react'

import { defineText, useText } from '../i18n/text'
import './Dialog.css'


const text = defineText({
    ru: { close: 'Закрыть' },
    en: { close: 'Close' },
})


type DialogProps = {
    title: string
    onClose: () => void
    children: ReactNode
    // small — узкое окно для настроек
    size?: 'small'
    // кнопки внизу, всегда на виду
    footer?: ReactNode
}


/*
 * Окно поверх страницы. На телефоне выезжает снизу.
 * Закрывается крестиком, Esc и нажатием мимо.
 */
function Dialog({
    title,
    onClose,
    children,
    size,
    footer,
}: DialogProps) {
    const t = useText(text)
    const titleId = useId()
    const dialogRef = useRef<HTMLDialogElement | null>(null)
    // Выделяя текст в поле, мышь можно отпустить уже за окном:
    // закрываем, только если и нажали мимо.
    const pressedOutsideRef = useRef(false)

    // Layout-эффект убирается, пока окно ещё в документе: только тогда
    // close() возвращает фокус на кнопку, которая его открыла.
    useLayoutEffect(() => {
        const dialog = dialogRef.current

        dialog?.showModal()

        return () => dialog?.close()
    }, [])

    return (
        <dialog
            aria-labelledby={titleId}
            className={size ? `dialog dialog--${size}` : 'dialog'}
            onCancel={(event) => {
                event.preventDefault()

                // Esc в окне поверх этого закрывает только его.
                if (event.target === dialogRef.current) {
                    onClose()
                }
            }}
            onPointerDown={(event) => {
                pressedOutsideRef.current = event.target === dialogRef.current
            }}
            onClick={(event) => {
                if (
                    pressedOutsideRef.current
                    && event.target === dialogRef.current
                ) {
                    onClose()
                }
            }}
            ref={dialogRef}
        >
            <header className="dialog-header">
                <h2 id={titleId}>{title}</h2>

                <button
                    aria-label={t.close}
                    className="dialog-close"
                    onClick={onClose}
                    type="button"
                >
                    <X aria-hidden="true" size={20} />
                </button>
            </header>

            <div className="dialog-content">
                {children}
            </div>

            {footer ? (
                <footer className="dialog-footer">
                    {footer}
                </footer>
            ) : null}
        </dialog>
    )
}


export default Dialog
