/*
 * Теор: задачи, к которым есть решения, и конспекты.
 *
 * Тексты лежат в src/content/theory: по файлу на задачу
 * (Q27S1/T2.md) и на конспект (notes/relativity.md). Как они
 * устроены — в theory/README.md.
 */
import { defineText } from '../i18n/text'
import type { TextPair } from '../i18n/text'


const ARCHIVE = 'https://astroedu.ru/assets/problems/hq/'

export const REFERENCE_DATA_URL = `${ARCHIVE}constants.pdf`

export type TheoryNoteId =
    | 'orbits'
    | 'sphere'
    | 'relativity'
    | 'optics'
    | 'galaxies'
    | 'cosmology'

export type TheoryTask = {
    id: string
    series: string
    task: string
    title: TextPair<string>
    statementUrl: string
    // общий текст к нескольким задачам стоит в условии этой
    sharedWith?: string
    notes: readonly TheoryNoteId[]
}

export type TheorySeries = {
    code: string
    // с чего начинаются строки общего текста и к какой задаче он стоит
    intros: Readonly<Record<string, string>>
    tasks: readonly TheoryTask[]
}

type TaskDraft = {
    ru: string
    en: string
    page: number
    sharedWith?: string
    notes?: readonly TheoryNoteId[]
}


function series(
    year: number,
    number: number,
    intros: Readonly<Record<string, string>>,
    drafts: readonly TaskDraft[],
): TheorySeries {
    const code = `Q${year % 100}S${number}`

    return {
        code,
        intros,
        tasks: drafts.map(({ ru, en, page, sharedWith, notes }, index) => ({
            id: `${code}_T${index + 1}`,
            series: code,
            task: `T${index + 1}`,
            title: defineText({ ru, en }),
            statementUrl: `${ARCHIVE}${year}/${code}T.pdf#page=${page}`,
            sharedWith,
            notes: notes ?? [],
        })),
    }
}


export const theorySeries: readonly TheorySeries[] = [
    series(2027, 1, { 'Бу!': 'T4' }, [
        {
            ru: 'Летнее равноденствие',
            en: 'Summer Equinox',
            page: 1,
            notes: ['sphere', 'orbits'],
        },
        {
            ru: 'Подозрительно короткая задача',
            en: 'A Suspiciously Short Problem',
            page: 1,
            notes: ['sphere', 'orbits'],
        },
        {
            ru: 'Двухходовочка, или Вы все уже что-то выиграли',
            en: 'A Two-Step Trick, or You Have All Won Something',
            page: 1,
            notes: ['orbits'],
        },
        {
            ru: 'А звёзды тут яркие',
            en: 'The Stars Are Bright Here',
            page: 2,
            notes: ['optics'],
        },
        {
            ru: 'Масштабная круговерть',
            en: 'A Large-Scale Whirl',
            page: 5,
            sharedWith: 'T4',
            notes: ['galaxies'],
        },
        {
            ru: 'Великий Рекомбинатор',
            en: 'The Great Recombinator',
            page: 5,
        },
        {
            ru: 'Обратный прилив',
            en: 'Reverse Tide',
            page: 6,
            notes: ['orbits'],
        },
        {
            ru: 'Очень чувствительный элемент',
            en: 'A Very Sensitive Element',
            page: 7,
        },
        {
            ru: 'Где ГэВы, Зин?',
            en: 'Where Are the GeVs?',
            page: 8,
            notes: ['relativity'],
        },
    ]),
    series(2026, 3, {}, [
        {
            ru: 'Another One Bites the Sun',
            en: 'Another One Bites the Sun',
            page: 1,
            notes: ['orbits'],
        },
        {
            ru: 'Seven Lunation Army',
            en: 'Seven Lunation Army',
            page: 1,
            notes: ['orbits', 'sphere'],
        },
        {
            ru: 'Another Ray of Sun',
            en: 'Another Ray of Sun',
            page: 2,
        },
        {
            ru: 'You Spin Star Round',
            en: 'You Spin Star Round',
            page: 2,
            notes: ['galaxies'],
        },
        {
            ru: 'Bowed, Bent, Broken',
            en: 'Bowed, Bent, Broken',
            page: 3,
        },
        {
            ru: 'Fly Me from the Moon',
            en: 'Fly Me from the Moon',
            page: 4,
        },
        {
            ru: 'New Burn',
            en: 'New Burn',
            page: 4,
        },
        {
            ru: 'Nothing Breaks Like a Sphere',
            en: 'Nothing Breaks Like a Sphere',
            page: 4,
            notes: ['sphere'],
        },
        {
            ru: 'Heist the Colors',
            en: 'Heist the Colors',
            page: 5,
            notes: ['optics'],
        },
        {
            ru: 'Hora de la Luna',
            en: 'Hora de la Luna',
            page: 5,
            notes: ['sphere'],
        },
    ]),
    series(2026, 2, {}, [
        {
            ru: 'Железная воля',
            en: 'Iron Will',
            page: 1,
        },
        {
            ru: 'Спирализация',
            en: 'Inspiral',
            page: 1,
            notes: ['orbits'],
        },
        {
            ru: 'Центроид, ответьте',
            en: 'Centroid, Come In',
            page: 2,
            notes: ['galaxies'],
        },
        {
            ru: 'Вакуумная линза',
            en: 'A Vacuum Lens',
            page: 2,
            notes: ['optics'],
        },
        {
            ru: 'Они заряжают пушку!',
            en: 'They Are Loading the Cannon!',
            page: 3,
            notes: ['relativity'],
        },
        {
            ru: 'Нужно сделать правильные выводы',
            en: 'Drawing the Right Conclusions',
            page: 3,
            notes: ['orbits', 'sphere'],
        },
        {
            ru: 'Λ = CDM',
            en: 'Λ = CDM',
            page: 3,
            notes: ['cosmology'],
        },
        {
            ru: 'Тот же диск, только в профиль',
            en: 'The Same Disk in Profile',
            page: 4,
            notes: ['galaxies'],
        },
        {
            ru: 'Пять колец',
            en: 'Five Rings',
            page: 5,
        },
        {
            ru: 'Сириус вновь воссияет над нами',
            en: 'Sirius Will Shine on Us Again',
            page: 5,
            notes: ['sphere'],
        },
    ]),
    series(2026, 1, {
        'De Profundis': 'T4',
        'Оптикус': 'T6',
        'Кому лететь': 'T8',
    }, [
        {
            ru: 'Фестиваль суточных параллелей',
            en: 'A Festival of Diurnal Circles',
            page: 1,
            notes: ['sphere'],
        },
        {
            ru: 'Коники на ипподроме',
            en: 'Conics at the Hippodrome',
            page: 1,
            notes: ['orbits'],
        },
        {
            ru: 'Идеальная аналемма',
            en: 'The Perfect Analemma',
            page: 1,
            notes: ['sphere', 'orbits'],
        },
        {
            ru: 'Белогривые лошадки',
            en: 'White-Maned Horses',
            page: 2,
            notes: ['cosmology'],
        },
        {
            ru: 'Что вы мчитесь без оглядки?',
            en: 'Why Do You Rush Without Looking Back?',
            page: 3,
            sharedWith: 'T4',
            notes: ['cosmology'],
        },
        {
            ru: 'Вечер в большом городе',
            en: 'An Evening in the Big City',
            page: 4,
        },
        {
            ru: 'Фантомы мешают спать',
            en: 'Phantoms Keep You Awake',
            page: 4,
            notes: ['optics'],
        },
        {
            ru: 'Звёздный бильярд',
            en: 'Stellar Billiards',
            page: 5,
            notes: ['orbits'],
        },
        {
            ru: 'Больше ста тысяч не собираться',
            en: 'No Gatherings of Over a Hundred Thousand',
            page: 5,
        },
    ]),
]

export const theoryTasks: readonly TheoryTask[] =
    theorySeries.flatMap(({ tasks }) => tasks)


export type TheoryNote = {
    id: TheoryNoteId
    title: TextPair<string>
    // о чём конспект, одной строкой
    gist: TextPair<string>
}

export const theoryNotes: readonly TheoryNote[] = [
    {
        id: 'orbits',
        title: defineText({
            ru: 'Кеплеровы орбиты',
            en: 'Kepler orbits',
        }),
        gist: defineText({
            ru: 'Вектор Лапласа, годограф, время на орбите, элементы, '
                + 'манёвры и прецессия',
            en: 'Laplace vector, hodograph, time along the orbit, elements, '
                + 'maneuvers and precession',
        }),
    },
    {
        id: 'sphere',
        title: defineText({
            ru: 'Сферическая астрономия',
            en: 'Spherical astronomy',
        }),
        gist: defineText({
            ru: 'Скорости координат, точки восхода, уравнение времени, '
                + 'спутники и параллакс',
            en: 'Coordinate rates, rising points, the equation of time, '
                + 'satellites and parallax',
        }),
    },
    {
        id: 'relativity',
        title: defineText({
            ru: 'Специальная теория относительности',
            en: 'Special relativity',
        }),
        gist: defineText({
            ru: 'Интервал, аберрация и Доплер, быстрота, 4-импульс, '
                + 'пороги реакций',
            en: 'Interval, aberration and Doppler, rapidity, four-momentum, '
                + 'reaction thresholds',
        }),
    },
    {
        id: 'optics',
        title: defineText({
            ru: 'Оптика: лучи и волны',
            en: 'Optics: rays and waves',
        }),
        gist: defineText({
            ru: 'Ферма, линзы и зеркала, дифракция, решётка и призма, '
                + 'интерферометры',
            en: 'Fermat, lenses and mirrors, diffraction, gratings and prisms, '
                + 'interferometers',
        }),
    },
    {
        id: 'galaxies',
        title: defineText({
            ru: 'Динамика галактик',
            en: 'Galactic dynamics',
        }),
        gist: defineText({
            ru: 'Потенциалы и кривые вращения, диски, эпициклы, '
                + 'масса скоплений, приливы',
            en: 'Potentials and rotation curves, disks, epicycles, '
                + 'cluster masses, tides',
        }),
    },
    {
        id: 'cosmology',
        title: defineText({
            ru: 'Космология',
            en: 'Cosmology',
        }),
        gist: defineText({
            ru: 'Уравнение Фридмана, возраст, расстояния и горизонты, '
                + 'реликтовое излучение, рост скоплений',
            en: 'Friedmann equation, ages, distances and horizons, '
                + 'cosmic microwave background, cluster growth',
        }),
    },
]
