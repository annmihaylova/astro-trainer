import { currentText, defineText } from '../../i18n/text'
import { projectEquatorialPointUnclipped } from './astronomy'
import { fetchSkyChartJson, isRecord } from './staticData'
import { DEG_TO_RAD } from './math'
import type { SkyChartParameters } from './types'

// Готовится скриптом scripts/build_skychart_reference.py из
// зафиксированного коммита d3-celestial.
const CONSTELLATION_BOUNDARIES_URL = '/skycharts/constellation-boundaries.json'

const LOAD_ERROR = defineText({
    ru: 'Не удалось загрузить границы созвездий',
    en: 'Could not load the constellation boundaries',
})

const MAX_INTERPOLATION_STEP_DEG = 0.75
const DEFAULT_VIEWPORT_SIZE = 1000
const DEFAULT_CHART_PADDING = 28

export type ConstellationEvaluationStatus = 'correct' | 'incorrect'

export type EquatorialBoundaryPoint = {
    raDeg: number
    decDeg: number
}

export type ConstellationBoundaryPolygon = readonly (
    readonly EquatorialBoundaryPoint[]
)[]

export type ConstellationBoundary = {
    iau: string
    polygons: readonly ConstellationBoundaryPolygon[]
}

export type ProjectedConstellationHighlight = {
    id: string
    status: ConstellationEvaluationStatus
    paths: readonly string[]
}

export function normalizeConstellationId(value: string) {
    return value.trim().toUpperCase()
}

// Кольцо хранится плоским списком [ra0, dec0, ra1, dec1, ...].
function parseFlatRing(value: unknown) {
    if (
        !Array.isArray(value)
        || value.length < 6
        || value.length % 2 !== 0
        || !value.every((item) => (
            typeof item === 'number' && Number.isFinite(item)
        ))
    ) {
        return null
    }

    const points: EquatorialBoundaryPoint[] = []

    for (let index = 0; index < value.length; index += 2) {
        points.push({
            raDeg: value[index] as number,
            decDeg: value[index + 1] as number,
        })
    }

    return points
}

function parsePolygon(value: unknown) {
    if (!Array.isArray(value)) {
        return null
    }

    const rings = value
        .map(parseFlatRing)
        .filter((ring): ring is EquatorialBoundaryPoint[] => ring !== null)

    return rings.length > 0 ? rings : null
}

function parseConstellationBoundaries(value: unknown) {
    if (!isRecord(value) || !Array.isArray(value.boundaries)) {
        throw new Error('В данных нет границ созвездий IAU.')
    }

    const boundaries: ConstellationBoundary[] = []

    for (const rawBoundary of value.boundaries) {
        if (
            !isRecord(rawBoundary)
            || typeof rawBoundary.iau !== 'string'
            || !Array.isArray(rawBoundary.polygons)
        ) {
            continue
        }

        const polygons = rawBoundary.polygons
            .map(parsePolygon)
            .filter((polygon): polygon is EquatorialBoundaryPoint[][] => (
                polygon !== null
            ))

        if (polygons.length === 0) {
            continue
        }

        boundaries.push({
            iau: normalizeConstellationId(rawBoundary.iau),
            polygons,
        })
    }

    if (boundaries.length === 0) {
        throw new Error('Не удалось разобрать границы созвездий IAU.')
    }

    return boundaries
}

export async function loadConstellationBoundaries(
    signal: AbortSignal,
): Promise<readonly ConstellationBoundary[]> {
    return parseConstellationBoundaries(
        await fetchSkyChartJson(
            CONSTELLATION_BOUNDARIES_URL,
            signal,
            currentText(LOAD_ERROR),
        ),
    )
}

function unwrapRightAscensionDelta(deltaDeg: number) {
    return ((deltaDeg + 540) % 360) - 180
}

function interpolateBoundarySegment(
    startPoint: EquatorialBoundaryPoint,
    endPoint: EquatorialBoundaryPoint,
) {
    const raDeltaDeg = unwrapRightAscensionDelta(
        endPoint.raDeg - startPoint.raDeg,
    )
    const decDeltaDeg = endPoint.decDeg - startPoint.decDeg
    const middleDecRad = (
        (startPoint.decDeg + endPoint.decDeg)
        / 2
        * DEG_TO_RAD
    )
    const approximateAngularLengthDeg = Math.hypot(
        raDeltaDeg * Math.cos(middleDecRad),
        decDeltaDeg,
    )
    const stepCount = Math.max(
        1,
        Math.ceil(
            approximateAngularLengthDeg
            / MAX_INTERPOLATION_STEP_DEG,
        ),
    )
    const points: EquatorialBoundaryPoint[] = []

    for (let stepIndex = 0; stepIndex < stepCount; stepIndex += 1) {
        const fraction = stepIndex / stepCount

        points.push({
            raDeg: startPoint.raDeg + raDeltaDeg * fraction,
            decDeg: startPoint.decDeg + decDeltaDeg * fraction,
        })
    }

    return points
}

export function interpolateBoundaryRing(
    ring: readonly EquatorialBoundaryPoint[],
) {
    const points: EquatorialBoundaryPoint[] = []

    for (let pointIndex = 0; pointIndex < ring.length; pointIndex += 1) {
        const startPoint = ring[pointIndex]
        const endPoint = ring[(pointIndex + 1) % ring.length]

        points.push(...interpolateBoundarySegment(
            startPoint,
            endPoint,
        ))
    }

    return points
}

function numberForPath(value: number) {
    return Number(value.toFixed(2))
}

function buildProjectedPolygonPath(
    polygon: ConstellationBoundaryPolygon,
    parameters: SkyChartParameters,
    viewportSize: number,
    chartPadding: number,
) {
    const pathParts: string[] = []

    for (const ring of polygon) {
        const projectedPoints = interpolateBoundaryRing(ring).map(
            (point) => projectEquatorialPointUnclipped(
                point.raDeg,
                point.decDeg,
                parameters,
                viewportSize,
                chartPadding,
            ),
        )

        if (projectedPoints.length < 3) {
            continue
        }

        pathParts.push(
            `M ${numberForPath(projectedPoints[0].x)} ${numberForPath(projectedPoints[0].y)}`,
        )

        for (const point of projectedPoints.slice(1)) {
            pathParts.push(
                `L ${numberForPath(point.x)} ${numberForPath(point.y)}`,
            )
        }

        pathParts.push('Z')
    }

    return pathParts.join(' ')
}

export function projectEvaluatedConstellationBoundaries(
    boundaries: readonly ConstellationBoundary[],
    statusesByConstellationId: ReadonlyMap<
        string,
        ConstellationEvaluationStatus
    >,
    parameters: SkyChartParameters,
    viewportSize = DEFAULT_VIEWPORT_SIZE,
    chartPadding = DEFAULT_CHART_PADDING,
): readonly ProjectedConstellationHighlight[] {
    const highlights: ProjectedConstellationHighlight[] = []

    for (const boundary of boundaries) {
        const status = statusesByConstellationId.get(boundary.iau)

        if (!status) {
            continue
        }

        const paths = boundary.polygons
            .map((polygon) => buildProjectedPolygonPath(
                polygon,
                parameters,
                viewportSize,
                chartPadding,
            ))
            .filter((path) => path.length > 0)

        if (paths.length === 0) {
            continue
        }

        highlights.push({
            id: boundary.iau,
            status,
            paths,
        })
    }

    return highlights
}

// Созвездие, в границах которого лежит точка карты.
export function findHighlightAt(
    highlights: readonly ProjectedConstellationHighlight[],
    point: { x: number, y: number },
) {
    const context = document.createElement('canvas').getContext('2d')

    return highlights.find(({ paths }) => paths.some((path) => (
        context?.isPointInPath(new Path2D(path), point.x, point.y, 'evenodd')
    ))) ?? null
}
