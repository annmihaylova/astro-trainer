import { defineText } from '../i18n/text'


export type NablaSection = {
    title: string
    shortTitle: string
    path: string
    type: string
    description: string
}


export const nablaSections = defineText<readonly NablaSection[]>({
    ru: [
        {
            title: 'Объекты Мессье',
            shortTitle: 'Мессье',
            path: '/nabla/messier',
            type: 'Карточки',
            description:
                'Внешний вид, номер, созвездие и положение на карте неба для всех 110 объектов.',
        },
        {
            title: 'Основные звёзды',
            shortTitle: 'Звёзды',
            path: '/nabla/stars',
            type: 'Карточки',
            description:
                'Основные названия звёзд, их созвездия и положение на карте неба.',
        },
        {
            title: 'Скайчарты',
            shortTitle: 'Скайчарты',
            path: '/nabla/skycharts',
            type: 'Тренажёр',
            description:
                'Случайные карты видимой полусферы с разными широтами и звёздным временем.',
        },
        {
            title: 'Теоретическая часть',
            shortTitle: 'Теория',
            path: '/nabla/theory',
            type: 'Конспекты',
            description:
                'Краткое повторение координат, времени, ориентирования и чтения карт неба.',
        },
    ],
    en: [
        {
            title: 'Messier objects',
            shortTitle: 'Messier',
            path: '/nabla/messier',
            type: 'Flashcards',
            description:
                'Appearance, number, constellation and position on the sky chart for all 110 objects.',
        },
        {
            title: 'Bright stars',
            shortTitle: 'Stars',
            path: '/nabla/stars',
            type: 'Flashcards',
            description:
                'Proper names of the main stars, their constellations and positions on the sky chart.',
        },
        {
            title: 'Sky charts',
            shortTitle: 'Sky charts',
            path: '/nabla/skycharts',
            type: 'Trainer',
            description:
                'Random charts of the visible hemisphere for different latitudes and sidereal times.',
        },
        {
            title: 'Theory',
            shortTitle: 'Theory',
            path: '/nabla/theory',
            type: 'Notes',
            description:
                'A short review of coordinates, time, orientation and reading sky charts.',
        },
    ],
})
