import { useCallback, useState } from 'react'

import type { Box } from './camera'


/*
 * Размер элемента и его место в родителе. Известен до первого
 * показа на экране, поэтому подписи не прыгают.
 */
export function useBox<T extends HTMLElement>() {
    const [box, setBox] = useState<Box | null>(null)

    const ref = useCallback((element: T | null) => {
        if (!element) {
            return
        }

        const measured = element

        function measure() {
            const next = {
                left: measured.offsetLeft,
                top: measured.offsetTop,
                width: measured.offsetWidth,
                height: measured.offsetHeight,
            }

            setBox((current) => (
                current?.left === next.left
                && current.top === next.top
                && current.width === next.width
                && current.height === next.height
                    ? current
                    : next
            ))
        }

        const observer = new ResizeObserver(measure)

        measure()
        observer.observe(measured)

        return () => {
            observer.disconnect()
            setBox(null)
        }
    }, [])

    return [ref, box] as const
}
