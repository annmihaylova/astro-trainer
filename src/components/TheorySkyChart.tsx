import { useId } from 'react'

import theorySky from '../data/theorySky.json'
import {
    projectEquatorialPointUnclipped,
    projectEquatorialPosition,
} from '../features/skycharts/astronomy'
import {
    CHART_CENTER,
    CHART_RADIUS,
} from '../features/skycharts/chartViewport'
import {
    greatCirclePoints,
    projectBoundaryGroup,
    projectReferencePoint,
} from '../features/skycharts/correctAnswerGeometry'
import {
    BOUNDARY_CROSSING_LABELS,
    REFERENCE_POINT_LABELS,
} from '../features/skycharts/exerciseLabels'
import type {
    BoundaryCrossingGroupId,
} from '../features/skycharts/exerciseLabels'
import { DEG_TO_RAD } from '../features/skycharts/math'
import type { Point2 } from '../features/skycharts/math'
import type {
    TheoryFigure,
    TheoryLabelSide,
    TheorySkyPoint,
} from '../features/skycharts/theoryFigure'
import type {
    EquatorialFieldParameters,
} from '../features/skycharts/types'
import './TheorySkyChart.css'


// [α в градусах, δ, звёздная величина]
const skyStars = theorySky.stars as readonly (readonly number[])[]

// Ломаные созвездий: номера звёзд в skyStars.
const skyLines = theorySky.lines as Readonly<
    Record<string, readonly (readonly number[])[]>
>

// Подписи по краю стоят снаружи круга.
const RIM_LABEL_RADIUS = CHART_RADIUS + 34
// После знака зодиака: показывать символом, а не эмодзи.
const TEXT_GLYPH = '\uFE0E'
const VIEW_BOX = '-50 -50 1100 1100'

// Направления от центра: доля окружности от севера
// против часовой стрелки (север сверху, восток слева).
const DIRECTIONS = [
    { label: 'N', angleDeg: 0 },
    { label: 'E', angleDeg: 90 },
    { label: 'S', angleDeg: 180 },
    { label: 'W', angleDeg: 270 },
] as const

const LABEL_OFFSETS: Readonly<
    Record<TheoryLabelSide, {
        dx: number
        dy: number
        anchor: 'start' | 'middle' | 'end'
    }>
> = {
    right: { dx: 18, dy: 11, anchor: 'start' },
    left: { dx: -18, dy: 11, anchor: 'end' },
    above: { dx: 0, dy: -20, anchor: 'middle' },
    below: { dx: 0, dy: 44, anchor: 'middle' },
}

const CIRCLE_LABELS: Readonly<
    Record<BoundaryCrossingGroupId, string>
> = {
    'celestial-equator':
        BOUNDARY_CROSSING_LABELS['celestial-equator-1'],
    ecliptic: BOUNDARY_CROSSING_LABELS['ecliptic-1'],
    'galactic-equator':
        BOUNDARY_CROSSING_LABELS['galactic-equator-1'],
}


/*
 * Полусфера для широты φ и звёздного времени S —
 * это поле 180° с центром α = S, δ = φ. Поэтому
 * оба вида карт рисуем как поле: у него есть поворот.
 */
function fieldParameters(
    figure: TheoryFigure,
): EquatorialFieldParameters {
    const { chart } = figure
    const common = {
        mode: 'equatorial-field',
        rotationDeg: figure.turnDeg ?? 0,
        limitingMagnitude: 6,
    } as const

    return 'latitudeDeg' in chart
        ? {
            ...common,
            centerRaHours: chart.siderealTimeHours,
            centerDecDeg: chart.latitudeDeg,
            angularDiameterDeg: 180,
        }
        : {
            ...common,
            ...chart,
        }
}


// Точка на луче от центра; угол считаем от направления
// на север против часовой стрелки.
function rimPoint(
    angleDeg: number,
    radius: number,
    turnDeg: number,
): Point2 {
    const angle = (angleDeg - turnDeg) * DEG_TO_RAD

    return {
        x: CHART_CENTER - radius * Math.sin(angle),
        y: CHART_CENTER - radius * Math.cos(angle),
    }
}


function radiusOf(point: Point2) {
    return Math.hypot(
        point.x - CHART_CENTER,
        point.y - CHART_CENTER,
    )
}


// Сдвиг точки по лучу из центра на заданный радиус.
function atRadius(point: Point2, radius: number): Point2 {
    const scale = radius / radiusOf(point)

    return {
        x: CHART_CENTER + (point.x - CHART_CENTER) * scale,
        y: CHART_CENTER + (point.y - CHART_CENTER) * scale,
    }
}


// Ломаная без участков далеко за краем карты: рядом
// с противоположной точкой неба они перечеркнули бы круг.
function pathThrough(points: readonly Point2[]) {
    let path = ''
    let isDrawing = false

    for (const point of points) {
        if (radiusOf(point) > CHART_RADIUS * 1.3) {
            isDrawing = false
            continue
        }

        path += (
            `${isDrawing ? 'L' : 'M'}`
            + `${point.x.toFixed(1)} ${point.y.toFixed(1)}`
        )
        isDrawing = true
    }

    return path
}


function crossPath({ x, y }: Point2, size: number) {
    return (
        `M${x - size} ${y - size}L${x + size} ${y + size}`
        + `M${x - size} ${y + size}L${x + size} ${y - size}`
    )
}


function TheorySkyChart({
    figure,
}: {
    figure: TheoryFigure
}) {
    const clipId = useId()
    const parameters = fieldParameters(figure)
    const turnDeg = parameters.rotationDeg

    const project = (point: TheorySkyPoint) => (
        projectEquatorialPointUnclipped(
            point.raHours * 15,
            point.decDeg,
            parameters,
        )
    )
    const pole = figure.pole
        ? project({
            raHours: 0,
            decDeg: figure.pole === 'north' ? 90 : -90,
        })
        : null

    return (
        <svg
            aria-label={figure.alt}
            className="theory-chart"
            role="img"
            viewBox={VIEW_BOX}
        >
            <clipPath id={clipId}>
                <circle
                    cx={CHART_CENTER}
                    cy={CHART_CENTER}
                    r={CHART_RADIUS}
                />
            </clipPath>

            <circle
                className="theory-chart-sky"
                cx={CHART_CENTER}
                cy={CHART_CENTER}
                r={CHART_RADIUS}
            />

            <g clipPath={`url(#${clipId})`}>
                {figure.altitudeRings && [30, 60].map(
                    (altitudeDeg) => (
                        <circle
                            className="theory-chart-ring"
                            cx={CHART_CENTER}
                            cy={CHART_CENTER}
                            key={altitudeDeg}
                            r={
                                CHART_RADIUS
                                * (1 - altitudeDeg / 90)
                            }
                        />
                    ),
                )}

                {figure.meridian && (
                    <path
                        className="theory-chart-meridian"
                        d={pathThrough([
                            rimPoint(0, CHART_RADIUS, turnDeg),
                            rimPoint(180, CHART_RADIUS, turnDeg),
                        ])}
                    />
                )}

                {figure.constellations?.flatMap((iau) => (
                    (skyLines[iau] ?? []).map((line, index) => (
                        <path
                            className="theory-chart-figure"
                            d={pathThrough(line.map(
                                (starIndex) => project({
                                    raHours:
                                        skyStars[starIndex][0] / 15,
                                    decDeg: skyStars[starIndex][1],
                                }),
                            ))}
                            key={`${iau}-${index}`}
                        />
                    ))
                ))}

                {figure.circles?.map((circleId) => (
                    <path
                        className={
                            'theory-chart-circle '
                            + `theory-chart-circle--${circleId}`
                        }
                        d={pathThrough(
                            greatCirclePoints(circleId).map(
                                (point) => (
                                    projectEquatorialPointUnclipped(
                                        point.raDeg,
                                        point.decDeg,
                                        parameters,
                                    )
                                ),
                            ),
                        )}
                        key={circleId}
                    />
                ))}

                {figure.guides?.map((guide, index) => (
                    <path
                        className="theory-chart-guide"
                        d={pathThrough(guide.map(project))}
                        key={index}
                    />
                ))}

                {figure.rays?.map((target, index) => (
                    <path
                        className="theory-chart-guide"
                        d={pathThrough([
                            {
                                x: CHART_CENTER,
                                y: CHART_CENTER,
                            },
                            atRadius(
                                project(target),
                                CHART_RADIUS,
                            ),
                        ])}
                        key={index}
                    />
                ))}

                {skyStars.map(([raDeg, decDeg, magnitude], index) => {
                    const position = projectEquatorialPosition(
                        raDeg,
                        decDeg,
                        parameters,
                    )

                    return position && (
                        <circle
                            className="theory-chart-star"
                            cx={position.x.toFixed(1)}
                            cy={position.y.toFixed(1)}
                            key={index}
                            r={Math.max(
                                1.6,
                                9 * 10 ** (-0.2 * magnitude),
                            ).toFixed(1)}
                        />
                    )
                })}
            </g>

            <circle
                className="theory-chart-rim"
                cx={CHART_CENTER}
                cy={CHART_CENTER}
                r={CHART_RADIUS}
            />

            {(figure.directions || figure.azimuths)
                && DIRECTIONS.map(({ label, angleDeg }) => (
                    <text
                        className="theory-chart-rim-label"
                        dy="0.35em"
                        key={label}
                        {...rimPoint(
                            angleDeg,
                            RIM_LABEL_RADIUS,
                            turnDeg,
                        )}
                    >
                        {label}
                    </text>
                ))}

            {figure.azimuths && [0, 45, 90, 135, 180, 225, 270, 315]
                .map((azimuthDeg) => {
                    const label = rimPoint(
                        azimuthDeg + 180,
                        CHART_RADIUS - 44,
                        turnDeg,
                    )

                    return (
                        <text
                            className="theory-chart-label"
                            dy="0.35em"
                            key={azimuthDeg}
                            textAnchor="middle"
                            x={label.x}
                            y={label.y}
                        >
                            {azimuthDeg}°
                        </text>
                    )
                })}

            {figure.circles?.flatMap((circleId) => (
                projectBoundaryGroup(circleId, parameters).map(
                    (point, index) => (
                        <g key={`${circleId}-${index}`}>
                            <circle
                                className={
                                    'theory-chart-crossing '
                                    + 'theory-chart-crossing--'
                                    + circleId
                                }
                                cx={point.x}
                                cy={point.y}
                                r={10}
                            />

                            <text
                                className="theory-chart-rim-label"
                                dy="0.35em"
                                {...atRadius(
                                    point,
                                    RIM_LABEL_RADIUS,
                                )}
                            >
                                {CIRCLE_LABELS[circleId]}
                            </text>
                        </g>
                    ),
                )
            ))}

            {figure.points?.map((pointId) => {
                const point = projectReferencePoint(
                    pointId,
                    parameters,
                )

                return point && (
                    <g key={pointId}>
                        <path
                            className="theory-chart-cross"
                            d={crossPath(point, 12)}
                        />

                        <text
                            className={
                                'theory-chart-label '
                                + 'theory-chart-label--point'
                            }
                            x={point.x + 20}
                            y={point.y - 12}
                        >
                            {REFERENCE_POINT_LABELS[pointId] + TEXT_GLYPH}
                            {pointId === 'december-solstice'
                                ? ', ε'
                                : null}
                        </text>
                    </g>
                )
            })}

            {figure.crosses?.map((cross, index) => (
                <path
                    className="theory-chart-cross"
                    d={crossPath(project(cross), 14)}
                    key={index}
                />
            ))}

            {pole && (
                <g>
                    <circle
                        className="theory-chart-pole"
                        cx={pole.x}
                        cy={pole.y}
                        r={13}
                    />

                    <text
                        className={
                            'theory-chart-label '
                            + 'theory-chart-label--point'
                        }
                        x={pole.x + 22}
                        y={pole.y + 12}
                    >
                        P
                    </text>
                </g>
            )}

            {figure.labels?.map((label) => {
                const point = project(label)
                const offset = LABEL_OFFSETS[label.side]

                return (
                    <text
                        className="theory-chart-label"
                        key={label.text}
                        textAnchor={offset.anchor}
                        x={point.x + offset.dx}
                        y={point.y + offset.dy}
                    >
                        {label.text}
                    </text>
                )
            })}
        </svg>
    )
}


export default TheorySkyChart
