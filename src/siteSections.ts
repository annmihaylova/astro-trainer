import {
    BookOpen,
    ChartScatter,
    House,
    Telescope,
    Zap,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import { defineText } from './i18n/text'


/*
 * Карта сайта: разделы и что в них есть. Отсюда берут названия
 * шапка, главная и меню в занятиях на весь экран.
 */
export type SectionKey = 'home' | 'nabla' | 'blitz' | 'practice' | 'theory'

export type PlaceKey =
    | 'messier'
    | 'stars'
    | 'skycharts'
    | 'nablaTheory'
    | 'cards'
    | 'formulas'
    | 'methods'
    | 'tasks'
    | 'cheatsheet'

export type SiteSection = {
    key: SectionKey
    path: string
    icon: LucideIcon
    places: readonly { key: PlaceKey, path: string }[]
}

export const siteSections: readonly SiteSection[] = [
    { key: 'home', path: '/', icon: House, places: [] },
    {
        key: 'nabla',
        path: '/nabla',
        icon: Telescope,
        places: [
            { key: 'messier', path: '/nabla/messier' },
            { key: 'stars', path: '/nabla/stars' },
            { key: 'skycharts', path: '/nabla/skycharts' },
            { key: 'nablaTheory', path: '/nabla/theory' },
        ],
    },
    {
        key: 'blitz',
        path: '/blitz',
        icon: Zap,
        places: [
            { key: 'cards', path: '/blitz/cards' },
            { key: 'formulas', path: '/blitz/formulas' },
            { key: 'methods', path: '/blitz/theory' },
        ],
    },
    {
        key: 'practice',
        path: '/practice',
        icon: ChartScatter,
        places: [
            { key: 'tasks', path: '/practice' },
            { key: 'cheatsheet', path: '/practice/cheatsheet' },
        ],
    },
    { key: 'theory', path: '/theory', icon: BookOpen, places: [] },
]

// Открытое занятие; страница задачи и ноутбук относятся к списку задач.
export function findPlace(
    places: SiteSection['places'],
    pathname: string,
) {
    return places.find(({ path }) => path === pathname)
        ?? places.find(({ path }) => pathname.startsWith(`${path}/`))
}

// Раздел, к которому относится страница.
export function findSection(pathname: string): SectionKey {
    return siteSections.find(({ path }) => (
        path !== '/'
        && (pathname === path || pathname.startsWith(`${path}/`))
    ))?.key ?? 'home'
}

export const sectionText = defineText({
    ru: {
        navLabel: 'Разделы сайта',
        sections: {
            home: 'Главная',
            nabla: 'Набла',
            blitz: 'Блиц',
            practice: 'Праки',
            theory: 'Теор',
        } satisfies Record<SectionKey, string>,
        places: {
            messier: 'Мессье',
            stars: 'Звёзды',
            skycharts: 'Скайчарты',
            nablaTheory: 'Как читать карту',
            cards: 'Карточки',
            formulas: 'Все формулы',
            methods: 'Методы',
            tasks: 'Задачи',
            cheatsheet: 'Шпаргалка по Python',
        } satisfies Record<PlaceKey, string>,
        // в верхней строке, где место на счету
        shortPlaces: {
            nablaTheory: 'Как читать',
            formulas: 'Формулы',
            cheatsheet: 'Шпаргалка',
        } as Partial<Record<PlaceKey, string>>,
    },
    en: {
        navLabel: 'Site sections',
        sections: {
            home: 'Home',
            nabla: 'Nabla',
            blitz: 'Blitz',
            practice: 'Practice',
            theory: 'Theory',
        },
        places: {
            messier: 'Messier',
            stars: 'Stars',
            skycharts: 'Sky charts',
            nablaTheory: 'Reading a chart',
            cards: 'Cards',
            formulas: 'All formulas',
            methods: 'Methods',
            tasks: 'Problems',
            cheatsheet: 'Python cheat sheet',
        },
        shortPlaces: {
            nablaTheory: 'How to read',
            formulas: 'Formulas',
            cheatsheet: 'Cheat sheet',
        },
    },
})
