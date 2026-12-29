import { useSyncExternalStore } from 'react'

import type { MapSize } from './camera'


function subscribe(listener: () => void) {
    window.addEventListener('resize', listener)

    return () => window.removeEventListener('resize', listener)
}

// Карта тренажёра занимает всё окно.
export function useViewportSize(): MapSize {
    return {
        width: useSyncExternalStore(subscribe, () => window.innerWidth),
        height: useSyncExternalStore(subscribe, () => window.innerHeight),
    }
}


// Вырез и скруглённые углы телефона.
export type SafeArea = {
    top: number
    right: number
    bottom: number
    left: number
}

let safeArea: SafeArea = { top: 0, right: 0, bottom: 0, left: 0 }
let isMeasured = false

function measureSafeArea(): SafeArea {
    const probe = document.createElement('div')

    probe.style.cssText = 'position: fixed; visibility: hidden; padding:'
        + ' env(safe-area-inset-top) env(safe-area-inset-right)'
        + ' env(safe-area-inset-bottom) env(safe-area-inset-left)'
    document.body.append(probe)

    const style = getComputedStyle(probe)
    const measured = {
        top: parseFloat(style.paddingTop),
        right: parseFloat(style.paddingRight),
        bottom: parseFloat(style.paddingBottom),
        left: parseFloat(style.paddingLeft),
    }

    probe.remove()

    return measured
}

function subscribeToSafeArea(listener: () => void) {
    const unsubscribe = subscribe(() => {
        isMeasured = false
        listener()
    })

    return () => {
        unsubscribe()
        // пока карты нет, телефон могут повернуть
        isMeasured = false
    }
}

function getSafeArea(): SafeArea {
    if (!isMeasured) {
        const { top, right, bottom, left } = measureSafeArea()

        isMeasured = true

        if (
            top !== safeArea.top
            || right !== safeArea.right
            || bottom !== safeArea.bottom
            || left !== safeArea.left
        ) {
            safeArea = { top, right, bottom, left }
        }
    }

    return safeArea
}

export function useSafeArea(): SafeArea {
    return useSyncExternalStore(subscribeToSafeArea, getSafeArea)
}
