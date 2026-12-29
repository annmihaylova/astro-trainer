import { useEffect, useEffectEvent, useRef, useState } from 'react'
import type {
    ComponentProps,
    CSSProperties,
    KeyboardEvent,
    MouseEvent,
    PointerEvent,
} from 'react'

import { defineText, useText } from '../i18n/text'
import './HoldButton.css'


const text = defineText({
    ru: { hint: 'Удерживайте', name: 'удерживайте' },
    en: { hint: 'Hold', name: 'press and hold' },
})

const HOLD_MS = 800
const HINT_MS = 1200


type HoldButtonProps = Omit<ComponentProps<'button'>, 'children' | 'onClick'> & {
    label: string
    // короче обычной, если кнопка узкая
    hint?: string
    // false — обычная кнопка
    needsHold: boolean
    onPress: () => void
}


/*
 * Кнопка, которую нужно подержать: случайное нажатие ничего не
 * откроет. Пока держат, она заполняется слева направо.
 */
function HoldButton({
    label,
    hint,
    needsHold,
    onPress,
    className = '',
    ...props
}: HoldButtonProps) {
    const t = useText(text)
    // short — отпустили раньше времени
    const [state, setState] = useState<'idle' | 'held' | 'short'>('idle')
    const isKeyHeldRef = useRef(false)
    const isHoldPressRef = useRef(false)

    const finish = useEffectEvent(() => {
        if (state === 'held') {
            onPress()
        }

        setState('idle')
    })

    useEffect(() => {
        if (state === 'idle') {
            return
        }

        const timer = setTimeout(
            () => finish(),
            state === 'held' ? HOLD_MS : HINT_MS,
        )

        return () => clearTimeout(timer)
    }, [state])

    function release(next: 'idle' | 'short') {
        setState((current) => current === 'held' ? next : current)
    }

    // Мышь рядом не мешает держать клавишу.
    function releasePointer(next: 'idle' | 'short') {
        if (!isKeyHeldRef.current) {
            release(next)
        }
    }

    function handlePointerDown(event: PointerEvent<HTMLButtonElement>) {
        isHoldPressRef.current = needsHold

        if (!needsHold || !event.isPrimary || event.button !== 0) {
            return
        }

        // иначе палец, ушедший с кнопки, всё ещё считался бы на ней
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId)
        }

        setState('held')
    }

    function handleKeyDown(event: KeyboardEvent) {
        if (event.key !== 'Enter' && event.key !== ' ') {
            return
        }

        if (needsHold) {
            event.preventDefault()

            if (!event.repeat) {
                isKeyHeldRef.current = true
                setState('held')
            }
        } else if (event.repeat) {
            // клавишу ещё не отпустили, а кнопка уже обычная
            event.preventDefault()
        }
    }

    function handleKeyUp(event: KeyboardEvent) {
        if (isKeyHeldRef.current) {
            isKeyHeldRef.current = false
            event.preventDefault()
            release('short')
        }
    }

    function handleClick(event: MouseEvent) {
        // detail 0 — нажатие не мышью и не пальцем: экранный чтец
        const isAllowed = event.detail === 0
            || (!needsHold && !isHoldPressRef.current)

        if (isAllowed) {
            onPress()
        }
    }

    return (
        <button
            {...props}
            aria-label={needsHold ? `${label}, ${t.name}` : undefined}
            className={`hold-button ${className}`}
            data-state={state}
            onBlur={() => {
                isKeyHeldRef.current = false
                release('idle')
            }}
            onClick={handleClick}
            onContextMenu={(event) => {
                if (state === 'held') {
                    event.preventDefault()
                }
            }}
            onKeyDown={handleKeyDown}
            onKeyUp={handleKeyUp}
            onPointerCancel={() => releasePointer('idle')}
            onPointerDown={handlePointerDown}
            onPointerLeave={() => releasePointer('idle')}
            onPointerUp={() => releasePointer('short')}
            style={{ '--hold-time': `${HOLD_MS}ms` } as CSSProperties}
            type="button"
        >
            {needsHold ? (
                <span aria-hidden="true" className="hold-fill" />
            ) : null}

            <span className="hold-label">{label}</span>

            {needsHold ? (
                <span aria-hidden="true" className="hold-hint">
                    {hint ?? t.hint}
                </span>
            ) : null}
        </button>
    )
}


export default HoldButton
