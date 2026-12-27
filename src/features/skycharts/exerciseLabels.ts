import { defineText } from '../../i18n/text'
import type {
    BoundaryCrossingId,
    ReferencePointId,
} from './exercise'

export const REFERENCE_POINT_LABELS: Readonly<Record<ReferencePointId, string>> = {
    'vernal-equinox': '♈',
    'autumnal-equinox': '♎',
    'june-solstice': '♋',
    'december-solstice': '♑',
    'galactic-celestial-intersection': 'Γ',
    'ecliptic-galactic-intersection': 'ε',
}

// Знаки зодиака на экране: без этого символа часть систем
// рисует вместо них цветные эмодзи.
export function withTextGlyphs(label: string) {
    return label.replace(/[♈-♓]/gu, '$&\uFE0E')
}

// Названия на двух языках: REFERENCE_POINT_NAMES[language][pointId].
export const REFERENCE_POINT_NAMES = defineText<Readonly<Record<ReferencePointId, string>>>({
    ru: {
        'vernal-equinox': 'Весеннее равноденствие',
        'autumnal-equinox': 'Осеннее равноденствие',
        'june-solstice': 'Летнее солнцестояние',
        'december-solstice': 'Зимнее солнцестояние',
        'galactic-celestial-intersection': 'Пересечение галактического и небесного экваторов',
        'ecliptic-galactic-intersection': 'Пересечение эклиптики и галактического экватора',
    },
    en: {
        'vernal-equinox': 'Vernal equinox',
        'autumnal-equinox': 'Autumnal equinox',
        'june-solstice': 'June solstice',
        'december-solstice': 'December solstice',
        'galactic-celestial-intersection': 'Intersection of the galactic and celestial equators',
        'ecliptic-galactic-intersection': 'Intersection of the ecliptic and the galactic equator',
    },
})

// Внутри ответа две точки каждой пары по-прежнему имеют разные id.
// Это удобно для хранения, но пользователь видит только E / Γ / ε,
// а при проверке порядок двух точек пары не должен иметь значения.
export const BOUNDARY_CROSSING_LABELS: Readonly<Record<BoundaryCrossingId, string>> = {
    'celestial-equator-1': 'E',
    'celestial-equator-2': 'E',
    'galactic-equator-1': 'Γ',
    'galactic-equator-2': 'Γ',
    'ecliptic-1': 'ε',
    'ecliptic-2': 'ε',
}

export type BoundaryCrossingGroupId = (
    | 'celestial-equator'
    | 'galactic-equator'
    | 'ecliptic'
)

export type BoundaryCrossingGroup = {
    id: BoundaryCrossingGroupId
    label: string
    targetIds: readonly [
        BoundaryCrossingId,
        BoundaryCrossingId,
    ]
}

export const BOUNDARY_CROSSING_GROUPS: readonly BoundaryCrossingGroup[] = [
    {
        id: 'celestial-equator',
        label: 'E',
        targetIds: [
            'celestial-equator-1',
            'celestial-equator-2',
        ],
    },
    {
        id: 'galactic-equator',
        label: 'Γ',
        targetIds: [
            'galactic-equator-1',
            'galactic-equator-2',
        ],
    },
    {
        id: 'ecliptic',
        label: 'ε',
        targetIds: [
            'ecliptic-1',
            'ecliptic-2',
        ],
    },
]
