import { useLayoutEffect, useRef } from 'react'
import type { ComponentProps, ReactNode } from 'react'

import './Glide.css'


/*
 * Ряд вкладок или переключатель, в котором подложка выбранного
 * пункта переезжает к новому, а не перескакивает. Выбранный пункт
 * узнаём по aria-current="page" и aria-pressed="true".
 */
type GlideProps = ComponentProps<'div'> & {
    as?: 'div' | 'nav'
    children: ReactNode
}


const SELECTED = '[aria-current="page"], [aria-pressed="true"]'


function Glide({
    as: Tag = 'div',
    children,
    className = '',
    ...props
}: GlideProps) {
    const thumbRef = useRef<HTMLSpanElement | null>(null)

    useLayoutEffect(() => {
        const thumb = thumbRef.current
        const row = thumb?.parentElement

        if (!thumb || !row) {
            return
        }

        let left: number | null = null

        function place(isSelection: boolean) {
            const item = row?.querySelector<HTMLElement>(SELECTED)

            if (!thumb || !row || !item?.offsetWidth) {
                left = null
                thumb?.style.setProperty('opacity', '0')
                return
            }

            // Едем только при выборе; при смене размеров окна просто стоим.
            const moves = isSelection && left !== null

            thumb.dataset.glide = !moves
                ? 'off'
                : item.offsetLeft > (left ?? 0) ? 'right' : 'left'
            left = item.offsetLeft
            thumb.style.opacity = '1'
            thumb.style.left = `${left}px`
            thumb.style.right =
                `${row.clientWidth - left - item.offsetWidth}px`
            thumb.style.top = `${item.offsetTop}px`
            thumb.style.height = `${item.offsetHeight}px`
        }

        const selection = new MutationObserver(() => place(true))
        const sizes = new ResizeObserver(() => {
            // Первый вызов приходит сразу и не должен обрывать движение.
            const item = row.querySelector<HTMLElement>(SELECTED)

            if (
                !item
                || thumb.style.left !== `${item.offsetLeft}px`
                || thumb.style.height !== `${item.offsetHeight}px`
                || thumb.style.right !== (
                    `${row.clientWidth - item.offsetLeft - item.offsetWidth}px`
                )
            ) {
                place(false)
            }
        })

        place(false)
        selection.observe(row, {
            attributeFilter: ['aria-current', 'aria-pressed'],
            subtree: true,
        })
        sizes.observe(row)
        row.querySelectorAll('a, button').forEach(
            (item) => sizes.observe(item),
        )

        return () => {
            selection.disconnect()
            sizes.disconnect()
        }
    }, [])

    return (
        <Tag {...props} className={`glide ${className}`}>
            {children}
            <span aria-hidden="true" className="glide-thumb" ref={thumbRef} />
        </Tag>
    )
}


export default Glide
