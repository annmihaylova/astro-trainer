export const nablaSections = [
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
] as const