import { useSyncExternalStore } from 'react'

import {
    loadEnglishContent,
} from './content'


/*
 * Язык сайта. Выбор хранится в localStorage и
 * меняется без перезагрузки: компоненты читают
 * язык через useLanguage() и перерисовываются.
 *
 * Модули без React (проверка скайчартов, PDF,
 * запросы к backend) берут язык через getLanguage().
 */
export type Language = 'ru' | 'en'


const STORAGE_KEY = 'astro-trainer:language'

const DOCUMENT_TEXT: Record<Language, {
    title: string
    description: string
}> = {
    ru: {
        title: 'Astro Trainer — подготовка к отборам',
        description:
            'Astro Trainer — подготовка к международным отборам по астрономии.',
    },
    en: {
        title: 'Astro Trainer — astronomy olympiad training',
        description:
            'Astro Trainer: preparation for international astronomy olympiad selection.',
    },
}


function readStoredLanguage(): Language {
    try {
        return localStorage.getItem(STORAGE_KEY) === 'en'
            ? 'en'
            : 'ru'
    } catch {
        return 'ru'
    }
}


let currentLanguage: Language = readStoredLanguage()

const listeners = new Set<() => void>()


function applyDocumentLanguage(language: Language) {
    document.documentElement.lang = language
    document.title = DOCUMENT_TEXT[language].title

    document
        .querySelector('meta[name="description"]')
        ?.setAttribute(
            'content',
            DOCUMENT_TEXT[language].description,
        )
}


export function getLanguage(): Language {
    return currentLanguage
}


function subscribeLanguage(listener: () => void) {
    listeners.add(listener)

    return () => {
        listeners.delete(listener)
    }
}


/*
 * Английские тексты учебных данных грузятся
 * отдельным файлом, поэтому язык меняется
 * только после загрузки: без мелькания русского.
 */
export async function setLanguage(
    language: Language,
): Promise<void> {
    if (language === 'en') {
        await loadEnglishContent()
    }

    currentLanguage = language

    try {
        localStorage.setItem(STORAGE_KEY, language)
    } catch {
        // Без localStorage выбор живёт до перезагрузки.
    }

    applyDocumentLanguage(language)
    listeners.forEach((listener) => listener())
}


/*
 * Вызывается один раз до первой отрисовки.
 * Если английские тексты не загрузились,
 * сайт открывается на русском.
 */
export async function prepareLanguage(): Promise<void> {
    if (currentLanguage === 'en') {
        try {
            await loadEnglishContent()
        } catch {
            currentLanguage = 'ru'
        }
    }

    applyDocumentLanguage(currentLanguage)
}


export function useLanguage(): Language {
    return useSyncExternalStore(
        subscribeLanguage,
        getLanguage,
    )
}
