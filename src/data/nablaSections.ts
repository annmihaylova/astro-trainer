import { defineText } from '../i18n/text'


export type NablaSection = {
    title: string
    shortTitle: string
    path: string
    type: string
}


export const nablaSections = defineText<readonly NablaSection[]>({
    ru: [
        {
            title: 'Объекты Мессье',
            shortTitle: 'Мессье',
            path: '/nabla/messier',
            type: 'Карточки',
        },
        {
            title: 'Звёзды',
            shortTitle: 'Звёзды',
            path: '/nabla/stars',
            type: 'Карточки',
        },
        {
            title: 'Скайчарты',
            shortTitle: 'Скайчарты',
            path: '/nabla/skycharts',
            type: 'Тренажёр',
        },
        {
            title: 'Теория',
            shortTitle: 'Теория',
            path: '/nabla/theory',
            type: 'Конспекты',
        },
    ],
    en: [
        {
            title: 'Messier objects',
            shortTitle: 'Messier',
            path: '/nabla/messier',
            type: 'Flashcards',
        },
        {
            title: 'Stars',
            shortTitle: 'Stars',
            path: '/nabla/stars',
            type: 'Flashcards',
        },
        {
            title: 'Sky charts',
            shortTitle: 'Sky charts',
            path: '/nabla/skycharts',
            type: 'Trainer',
        },
        {
            title: 'Theory',
            shortTitle: 'Theory',
            path: '/nabla/theory',
            type: 'Notes',
        },
    ],
})
