// Типы отметок, которые страница передаёт в SkyChartSvg.

export type SkyChartMarkerShape = (
    | 'cross'
    | 'triangle'
    | 'dot'
    | 'ring'
)

export type SkyChartMarkerStatus = (
    | 'correct'
    | 'partial'
    | 'incorrect'
)

export type SkyChartMarkerLabelPlacement = (
    | 'default'
    | 'inward'
)

export type SkyChartMarker = {
    id: string

    // К какому пункту задания относится отметка.
    targetId?: string
    x: number
    y: number
    label?: string
    secondaryLabel?: string
    shape: SkyChartMarkerShape
    active?: boolean
    status?: SkyChartMarkerStatus
    labelPlacement?: SkyChartMarkerLabelPlacement

    // Эталонный ответ после проверки.
    reference?: boolean

    // Реальный радиус зоны, внутри которой ответ засчитывается.
    // Для звёзд отсутствует, потому что там выбирается конкретная
    // каталожная звезда, а не произвольная координата.
    toleranceRadius?: number
}

// Куда может встать отметка: куда угодно в круге, только на
// границу карты или только на звезду.
export type SkyChartSnap = 'free' | 'rim' | 'star'

export type SkyChartPlace = {
    point: { x: number, y: number }
    starId: string | null
}

// Отметка, которую поставит следующее нажатие.
export type SkyChartPlacing = {
    label: string
    shape: SkyChartMarkerShape
    labelPlacement?: SkyChartMarkerLabelPlacement
}

// Перетаскивание из панели: карта ловит точку экрана.
export type SkyChartHandle = {
    // показывает тень; false — там отметку не поставить
    hoverAt: (clientX: number, clientY: number) => boolean
    placeAt: (clientX: number, clientY: number) => SkyChartPlace | null
    clearHover: () => void
}
