import { memo } from 'react'
import { CHART_CENTER } from './chartViewport'
import type { SkyChartMarker } from './chartTypes'
import type { ProjectedConstellationHighlight } from './constellationBoundaries'
import type { ProjectedStar, SkyChartLine } from './types'

// Слои SVG-карты. Каждый обёрнут в memo: при перемещении и масштабе
// меняется только viewBox, и тысячи звёзд не перерисовываются.

const REFERENCE_COLOR = '#148a52'

type StarsById = ReadonlyMap<string, ProjectedStar>

export const ConstellationHighlightLayer = memo(
    function ConstellationHighlightLayer({
        highlights,
    }: {
        highlights: readonly ProjectedConstellationHighlight[]
    }) {
        // У Змеи две отдельные области с одним id, поэтому в ключе
        // есть и номер области.
        return highlights.flatMap((highlight, highlightIndex) => {
            const className = [
                'sky-chart-constellation-highlight',
                highlight.status === 'correct'
                    ? 'sky-chart-constellation-highlight--correct'
                    : 'sky-chart-constellation-highlight--incorrect',
            ].join(' ')

            return highlight.paths.map((path, pathIndex) => (
                <path
                    key={`highlight-${highlight.id}-${highlightIndex}-${pathIndex}`}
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
            fill="#000000"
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

function markerStatusColor(marker: SkyChartMarker) {
    if (marker.reference) {
        return REFERENCE_COLOR
    }

    if (marker.status === 'correct') {
        return '#1f9d55'
    }

    if (marker.status === 'partial') {
        return '#d38b22'
    }

    if (marker.status === 'incorrect') {
        return '#d94d4d'
    }

    return '#111111'
}

export const MarkerLayer = memo(function MarkerLayer({
    markers,
}: {
    markers: readonly SkyChartMarker[]
}) {
    return markers.map((marker) => {
        const labelPosition = markerLabelPosition(marker)
        const statusColor = markerStatusColor(marker)
        const shapeStyle = { stroke: statusColor }
        const labelStyle = { fill: statusColor }

        return (
            <g
                key={marker.id}
                className={[
                    'sky-chart-answer-marker',
                    marker.active === false
                        ? 'sky-chart-answer-marker--inactive'
                        : '',
                ].filter(Boolean).join(' ')}
                transform={`translate(${marker.x} ${marker.y})`}
            >
                {marker.shape === 'cross' && (
                    <>
                        <line
                            x1="-8"
                            y1="-8"
                            x2="8"
                            y2="8"
                            style={shapeStyle}
                            vectorEffect="non-scaling-stroke"
                        />
                        <line
                            x1="-8"
                            y1="8"
                            x2="8"
                            y2="-8"
                            style={shapeStyle}
                            vectorEffect="non-scaling-stroke"
                        />
                    </>
                )}

                {marker.shape === 'triangle' && (
                    <path
                        d="M 0 -10 L 9 7 L -9 7 Z"
                        style={shapeStyle}
                        vectorEffect="non-scaling-stroke"
                    />
                )}

                {marker.shape === 'dot' && (
                    <circle
                        r="5"
                        style={shapeStyle}
                        vectorEffect="non-scaling-stroke"
                    />
                )}

                {marker.shape === 'ring' && (
                    <circle
                        r="12"
                        fill="none"
                        stroke={statusColor}
                        strokeWidth="2.3"
                        vectorEffect="non-scaling-stroke"
                    />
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
                        style={labelStyle}
                        className="sky-chart-answer-marker-label"
                    >
                        {marker.label}
                    </text>
                )}

                {marker.secondaryLabel && (
                    <text
                        x="13"
                        y="9"
                        style={labelStyle}
                        className="sky-chart-answer-marker-secondary-label"
                    >
                        {marker.secondaryLabel}
                    </text>
                )}
            </g>
        )
    })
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
                fill="none"
                stroke={REFERENCE_COLOR}
                strokeWidth="1.5"
                strokeDasharray="7 6"
                opacity={marker.active === false ? 0.25 : 0.9}
                pointerEvents="none"
                vectorEffect="non-scaling-stroke"
            />
        ))
})
