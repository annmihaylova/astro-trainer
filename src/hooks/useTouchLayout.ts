import { useSyncExternalStore } from 'react'


const COMPACT_VIEWPORT_QUERY =
    '(max-width: 900px)'

const COARSE_POINTER_QUERY =
    '(pointer: coarse)'


function detectTouchLayout(): boolean {
    if (
        typeof window === 'undefined'
        || typeof navigator === 'undefined'
    ) {
        return false
    }

    const compactViewport =
        window.matchMedia(
            COMPACT_VIEWPORT_QUERY,
        ).matches

    const coarsePointer =
        window.matchMedia(
            COARSE_POINTER_QUERY,
        ).matches

    return (
        coarsePointer
        || (
            compactViewport
            && navigator.maxTouchPoints > 0
        )
    )
}


function subscribe(
    onChange: () => void,
): () => void {
    const compactViewport =
        window.matchMedia(
            COMPACT_VIEWPORT_QUERY,
        )

    const coarsePointer =
        window.matchMedia(
            COARSE_POINTER_QUERY,
        )

    compactViewport.addEventListener(
        'change',
        onChange,
    )

    coarsePointer.addEventListener(
        'change',
        onChange,
    )

    window.addEventListener(
        'resize',
        onChange,
    )

    return () => {
        compactViewport.removeEventListener(
            'change',
            onChange,
        )

        coarsePointer.removeEventListener(
            'change',
            onChange,
        )

        window.removeEventListener(
            'resize',
            onChange,
        )
    }
}


function getServerSnapshot(): boolean {
    return false
}


/*
 * true на телефонах и планшетах: там ответ
 * оценивается свайпом, а кнопки «Знаю» /
 * «Не знаю» скрыты.
 */
export function useTouchLayout(): boolean {
    return useSyncExternalStore(
        subscribe,
        detectTouchLayout,
        getServerSnapshot,
    )
}
