import { useId, useMemo } from 'react'
import { defineText, useText } from '../../i18n/text'
import {
    findNearestErasableMarker,
    findNearestLine,
    findNearestStar,
} from './chartHitTesting'
import type { SkyChartMarker } from './chartTypes'
import { isInsideChart } from './chartViewport'
import type {
    ProjectedConstellationHighlight,
} from './constellationBoundaries'
import {
    ConstellationHighlightLayer,
    DrawnLineLayer,
    MarkerLayer,
    MissingLineLayer,
    StarLayer,
    ToleranceLayer,
} from './SkyChartLayers'
import type { ProjectedStar, SkyChartLine } from './types'
import { useChartViewport } from './useChartViewport'
import type { ChartPointer } from './useChartViewport'

export type {
    SkyChartMarker,
    SkyChartMarkerLabelPlacement,
    SkyChartMarkerShape,
    SkyChartMarkerStatus,
} from './chartTypes'

const text = defineText({
    ru: {
        zoomIn: 'Приблизить карту',
        zoomOut: 'Отдалить карту',
        resetZoom: 'Вернуть исходный масштаб',
        chart: 'Интерактивная звёздная карта',
    },
    en: {
        zoomIn: 'Zoom in',
        zoomOut: 'Zoom out',
        resetZoom: 'Reset zoom',
        chart: 'Interactive star chart',
    },
})

const STAR_HIT_RADIUS_PX = 10
const LINE_HIT_RADIUS_PX = 12
const MARKER_HIT_RADIUS_PX = 22

// Пустые значения по умолчанию — константы, чтобы memo-слои
// не перерисовывались из-за нового [] на каждом рендере.
const NO_MARKERS: readonly SkyChartMarker[] = []
const NO_LINES: readonly SkyChartLine[] = []
const NO_HIGHLIGHTS: readonly ProjectedConstellationHighlight[] = []

export type SkyChartSvgProps = {
    stars: readonly ProjectedStar[]
    selectableStars: readonly ProjectedStar[]
    lines: readonly SkyChartLine[]
    linesActive?: boolean
    selectedStarId: string | null
    onStarSelect: (star: ProjectedStar) => void
    starSelectionEnabled?: boolean
    preferredStarIds?: ReadonlySet<string>
    pointSelectionEnabled?: boolean
    onChartPointSelect?: (
        point: {
            x: number
            y: number
        },
    ) => void
    markers?: readonly SkyChartMarker[]
    eraseMode?: boolean
    markerEraseEnabled?: boolean
    onMarkerErase?: (
        marker: SkyChartMarker,
    ) => void
    onLineErase?: (
        line: SkyChartLine,
    ) => void
    correctLineIds?: ReadonlySet<string>
    extraLineIds?: ReadonlySet<string>
    missingLines?: readonly SkyChartLine[]
    constellationHighlights?: readonly ProjectedConstellationHighlight[]
}

function SkyChartSvg({
    stars,
    selectableStars,
    lines,
    linesActive = true,
    selectedStarId,
    onStarSelect,
    starSelectionEnabled = true,
    preferredStarIds,
    pointSelectionEnabled = false,
    onChartPointSelect,
    markers = NO_MARKERS,
    eraseMode = false,
    markerEraseEnabled = false,
    onMarkerErase,
    onLineErase,
    correctLineIds,
    extraLineIds,
    missingLines = NO_LINES,
    constellationHighlights = NO_HIGHLIGHTS,
}: SkyChartSvgProps) {
    const t = useText(text)
    const clipPathId = `sky-chart-${useId().replaceAll(':', '')}`

    const starsById = useMemo(
        () => new Map(stars.map((star) => [star.id, star])),
        [stars],
    )

    const selectedStar = selectedStarId
        ? starsById.get(selectedStarId) ?? null
        : null

    function eraseNearestMarker(pointer: ChartPointer) {
        if (!onMarkerErase || markers.length === 0) {
            return
        }

        const marker = findNearestErasableMarker(
            pointer.point,
            pointer.hitRadius(MARKER_HIT_RADIUS_PX),
            markers,
        )

        if (marker) {
            onMarkerErase(marker)
        }
    }

    function handleTap(pointer: ChartPointer) {
        if (eraseMode) {
            if (!onLineErase || lines.length === 0) {
                return
            }

            const line = findNearestLine(
                pointer.point,
                pointer.hitRadius(LINE_HIT_RADIUS_PX),
                lines,
                starsById,
            )

            if (line) {
                onLineErase(line)
            }
        } else if (pointSelectionEnabled) {
            if (onChartPointSelect && isInsideChart(pointer.point)) {
                onChartPointSelect(pointer.point)
            }
        } else if (starSelectionEnabled) {
            const star = findNearestStar(
                pointer.point,
                pointer.hitRadius(STAR_HIT_RADIUS_PX),
                selectableStars,
                preferredStarIds,
            )

            if (star) {
                onStarSelect(star)
            }
        }
    }

    const {
        svgRef,
        viewBox,
        isZoomed,
        zoomFromCenter,
        resetViewBox,
        pointerHandlers,
    } = useChartViewport({
        strokeMode: eraseMode && markerEraseEnabled,
        onStroke: eraseNearestMarker,
        onTap: handleTap,
    })

    return (
        <div className="sky-chart-viewer">
            <div className="sky-chart-zoom-controls">
                <button
                    type="button"
                    aria-label={t.zoomIn}
                    onClick={() => zoomFromCenter(0.75)}
                >
                    +
                </button>

                <button
                    type="button"
                    aria-label={t.zoomOut}
                    onClick={() => zoomFromCenter(1.34)}
                >
                    −
                </button>

                <button
                    type="button"
                    aria-label={t.resetZoom}
                    onClick={resetViewBox}
                    disabled={!isZoomed}
                >
                    1:1
                </button>
            </div>

            <svg
                ref={svgRef}
                className={[
                    'sky-chart-svg',
                    isZoomed ? 'sky-chart-svg--zoomed' : '',
                    eraseMode ? 'sky-chart-svg--erase-mode' : '',
                    pointSelectionEnabled
                        ? 'sky-chart-svg--point-selection'
                        : '',
                ].filter(Boolean).join(' ')}
                viewBox={[
                    viewBox.x,
                    viewBox.y,
                    viewBox.width,
                    viewBox.height,
                ].join(' ')}
                role="img"
                aria-label={t.chart}
                style={eraseMode ? { touchAction: 'none' } : undefined}
                {...pointerHandlers}
            >
                <defs>
                    <clipPath id={clipPathId}>
                        <circle cx="500" cy="500" r="472" />
                    </clipPath>
                </defs>

                <rect x="0" y="0" width="1000" height="1000" fill="#ffffff" />

                <g clipPath={`url(#${clipPathId})`}>
                    <circle cx="500" cy="500" r="472" fill="#ffffff" />

                    <ConstellationHighlightLayer
                        highlights={constellationHighlights}
                    />
                    <MissingLineLayer
                        lines={missingLines}
                        starsById={starsById}
                    />
                    <DrawnLineLayer
                        lines={lines}
                        starsById={starsById}
                        linesActive={linesActive}
                        correctLineIds={correctLineIds}
                        extraLineIds={extraLineIds}
                    />
                    <StarLayer stars={stars} />

                    {selectedStar && (
                        <circle
                            cx={selectedStar.x}
                            cy={selectedStar.y}
                            r={Math.max(selectedStar.radius + 7, 10)}
                            className="sky-chart-selected-star"
                            vectorEffect="non-scaling-stroke"
                        />
                    )}

                    <MarkerLayer markers={markers} />
                </g>

                <ToleranceLayer markers={markers} />

                <circle
                    cx="500"
                    cy="500"
                    r="472"
                    fill="none"
                    stroke="#111111"
                    strokeWidth="2.2"
                    vectorEffect="non-scaling-stroke"
                />
            </svg>
        </div>
    )
}

export default SkyChartSvg
