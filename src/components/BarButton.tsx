import type { LucideIcon } from 'lucide-react'

import './FullScreen.css'


/*
 * Кнопка верхней строки: открывает окно или меняет экран.
 * Подпись видна, когда ей хватает места.
 */
function BarButton({
    label,
    icon: Icon,
    opensDialog = false,
    isLabelled = false,
    className = '',
    onClick,
}: {
    label: string
    icon: LucideIcon
    opensDialog?: boolean
    isLabelled?: boolean
    className?: string
    onClick: () => void
}) {
    return (
        <button
            aria-haspopup={opensDialog ? 'dialog' : undefined}
            aria-label={label}
            className={[
                'full-bar-button',
                isLabelled ? 'full-bar-button--labelled' : '',
                className,
            ].filter(Boolean).join(' ')}
            onClick={(event) => {
                /*
                 * После мыши фокус не остаётся на кнопке, иначе
                 * Пробел нажимал бы её, а не открывал ответ.
                 */
                if (event.detail > 0) {
                    event.currentTarget.blur()
                }

                onClick()
            }}
            title={label}
            type="button"
        >
            <Icon aria-hidden="true" size={20} />
            {isLabelled ? <span>{label}</span> : null}
        </button>
    )
}


export default BarButton
