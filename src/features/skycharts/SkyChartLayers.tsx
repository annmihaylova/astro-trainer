import { memo } from 'react'
import { CHART_CENTER } from './chartViewport'
import type { SkyChartMarker } from './chartTypes'
import { withTextGlyphs } from './exerciseLabels'
import type { ProjectedConstellationHighlight } from './constellationBoundaries'
import type { ProjectedStar, SkyChartLine } from './types'

// Слои SVG-карты. Каждый обёрнут в memo: при перемещении и масштабе
// меняется только viewBox, и тысячи звёзд не перерисовываются.

type StarsById = ReadonlyMap<string, ProjectedStar>

export const ConstellationHighlightLayer = memo(
    function ConstellationHighlightLayer({
        highlights,
    }: {
        highlights: readonly ProjectedConstellationHighlight[]
    }) {
        return highlights.flatMap((highlight, highlightIndex) => {
            const className = [
                'sky-chart-constellation-highlight',
                highlight.status === 'correct'
                    ? 'sky-chart-constellation-highlight--correct'
                    : 'sky-chart-constellation-highlight--incorrect',
            ].join(' ')

            // У Змеи две отдельные области с одним id.
            return highlight.paths.map((path, pathIndex) => (
                <path
                    key={`highlight-${highlightIndex}-${pathIndex}`}
                    d={path}
                    className={className}
                    fillRule="evenodd"
                    clipRule="evenodd"
                    vectorEffect="non-scaling-stroke"
                />
            ))
        })
    },
)

export const MissingLineLayer = memo(function MissingLineLayer({
    lines,
    starsById,
}: {
    lines: readonly SkyChartLine[]
    starsById: StarsById
}) {
    return lines.map((line) => {
        const startStar = starsById.get(line.startStarId)
        const endStar = starsById.get(line.endStarId)

        if (!startStar || !endStar) {
            return null
        }

        return (
            <line
                key={`missing-${line.id}`}
                x1={startStar.x}
                y1={startStar.y}
                x2={endStar.x}
                y2={endStar.y}
                className={
                    'sky-chart-constellation-line '
                    + 'sky-chart-constellation-line--missing'
                }
                vectorEffect="non-scaling-stroke"
            />
        )
    })
})

export const DrawnLineLayer = memo(function DrawnLineLayer({
    lines,
    starsById,
    linesActive,
    correctLineIds,
    extraLineIds,
}: {
    lines: readonly SkyChartLine[]
    starsById: StarsById
    linesActive: boolean
    correctLineIds?: ReadonlySet<string>
    extraLineIds?: ReadonlySet<string>
}) {
    return lines.map((line) => {
        const startStar = starsById.get(line.startStarId)
        const endStar = starsById.get(line.endStarId)

        if (!startStar || !endStar) {
            return null
        }

        const lineClassName = [
            'sky-chart-constellation-line',
            !linesActive
                ? 'sky-chart-constellation-line--inactive'
                : '',
            correctLineIds?.has(line.id)
                ? 'sky-chart-constellation-line--correct'
                : '',
            extraLineIds?.has(line.id)
                ? 'sky-chart-constellation-line--extra'
                : '',
        ].filter(Boolean).join(' ')

        return (
            <line
                key={line.id}
                x1={startStar.x}
                y1={startStar.y}
                x2={endStar.x}
                y2={endStar.y}
                className={lineClassName}
                vectorEffect="non-scaling-stroke"
            />
        )
    })
})

export const StarLayer = memo(function StarLayer({
    stars,
}: {
    stars: readonly ProjectedStar[]
}) {
    return stars.map((star) => (
        <circle
            key={star.id}
            cx={star.x}
            cy={star.y}
            r={star.radius}
            className="sky-chart-star"
        />
    ))
})

function markerLabelPosition(marker: SkyChartMarker) {
    if (marker.labelPlacement !== 'inward') {
        return {
            x: 13,
            y: -11,
            textAnchor: 'start' as const,
        }
    }

    const deltaX = CHART_CENTER - marker.x
    const deltaY = CHART_CENTER - marker.y
    const length = Math.hypot(deltaX, deltaY) || 1
    const unitX = deltaX / length
    const unitY = deltaY / length
    const distance = 20

    return {
        x: unitX * distance,
        y: unitY * distance,
        textAnchor: (
            Math.abs(unitX) < 0.25
                ? 'middle'
                : unitX > 0
                    ? 'start'
                    : 'end'
        ) as 'start' | 'middle' | 'end',
    }
}

/*
 * Одна отметка. scale — сколько единиц карты в пикселе экрана:
 * отметка не растёт вместе с приближенной картой и не закрывает
 * место, которое ищут.
 */
export function MarkerGlyph({
    marker,
    scale,
    className = '',
}: {
    marker: SkyChartMarker
    scale: number
    className?: string
}) {
    const labelPosition = markerLabelPosition(marker)
    const status = marker.reference ? 'reference' : marker.status

    return (
        <g
            className={[
                'sky-chart-answer-marker',
                status ? `sky-chart-answer-marker--${status}` : '',
                marker.active === false
                    ? 'sky-chart-answer-marker--inactive'
                    : '',
                className,
            ].filter(Boolean).join(' ')}
            transform={
                `translate(${marker.x} ${marker.y}) scale(${scale})`
            }
        >
            {marker.shape === 'cross' && (
                <path d="M -7 -7 L 7 7 M -7 7 L 7 -7" />
            )}

            {marker.shape === 'triangle' && (
                <path d="M 0 -9 L 8 6 L -8 6 Z" />
            )}

            {marker.shape === 'dot' && <circle r="5" />}

            {marker.shape === 'ring' && (
                <circle className="sky-chart-answer-marker-ring" r="11" />
            )}

            {marker.label && (
                <text
                    x={labelPosition.x}
                    y={labelPosition.y}
                    textAnchor={labelPosition.textAnchor}
                    dominantBaseline={
                        marker.labelPlacement === 'inward'
                            ? 'middle'
                            : undefined
                    }
                    className="sky-chart-answer-marker-label"
                >
                    {withTextGlyphs(marker.label)}
                </text>
            )}

            {marker.secondaryLabel && (
                <text
                    x="13"
                    y="9"
                    className="sky-chart-answer-marker-label"
                >
                    {marker.secondaryLabel}
                </text>
            )}
        </g>
    )
}

export const MarkerLayer = memo(function MarkerLayer({
    markers,
    scale,
    movedMarkerId,
}: {
    markers: readonly SkyChartMarker[]
    scale: number
    // эту отметку тащат: на старом месте остаётся тень
    movedMarkerId?: string
}) {
    return markers.map((marker) => (
        <MarkerGlyph
            className={marker.id === movedMarkerId
                ? 'sky-chart-answer-marker--moved'
                : ''}
            key={marker.id}
            marker={marker}
            scale={scale}
        />
    ))
})

// Круг допуска рисуется ВНЕ clipPath, чтобы возле границы было
// видно всю область засчитывания.
export const ToleranceLayer = memo(function ToleranceLayer({
    markers,
}: {
    markers: readonly SkyChartMarker[]
}) {
    return markers
        .filter((marker) => (
            marker.reference
            && marker.toleranceRadius !== undefined
        ))
        .map((marker) => (
            <circle
                key={`tolerance-${marker.id}`}
                cx={marker.x}
                cy={marker.y}
                r={marker.toleranceRadius}
                className="sky-chart-tolerance"
                vectorEffect="non-scaling-stroke"
            />
        ))
})
