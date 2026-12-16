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
