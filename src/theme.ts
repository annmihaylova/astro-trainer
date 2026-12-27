import { useSyncExternalStore } from 'react'


export type Theme = 'dark' | 'light'


/*
 * Тёмная тема по умолчанию. Выбор хранится
 * в localStorage; до первой отрисовки его
 * применяет скрипт в index.html.
 */
const STORAGE_KEY = 'astro-trainer:theme'

const listeners = new Set<() => void>()


function getTheme(): Theme {
    return document.documentElement.dataset.theme === 'light'
        ? 'light'
        : 'dark'
}


function subscribe(listener: () => void): () => void {
    listeners.add(listener)

    return () => {
        listeners.delete(listener)
    }
}


export function setTheme(theme: Theme): void {
    if (theme === 'light') {
        document.documentElement.dataset.theme = 'light'
    } else {
        delete document.documentElement.dataset.theme
    }

    try {
        localStorage.setItem(STORAGE_KEY, theme)
    } catch {
        // Без localStorage выбор живёт до перезагрузки.
    }

    listeners.forEach((listener) => listener())
}


export function useTheme(): Theme {
    return useSyncExternalStore(subscribe, getTheme)
}
