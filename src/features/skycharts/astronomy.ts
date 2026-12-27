import type {
    CatalogStar,
    EquatorialFieldParameters,
    ProjectedStar,
    SkyChartParameters,
    VisibleHemisphereParameters,
} from './types'
import {
    clamp,
    DEG_TO_RAD,
    dotProduct,
    normalizeHours,
    normalizeRadians,
    RAD_TO_DEG,
    vectorFromRaDec,
} from './math'
import type { Point2, Vector3 } from './math'

const STAR_REFERENCE_MAGNITUDE = 0
const STAR_REFERENCE_DIAMETER = 5
const STAR_SIZE_SCALE = 1.5
const STAR_GLOBAL_SIZE_MULTIPLIER = 1.25

export type ProjectedSkyPosition = {
    x: number
    y: number
    angularDistanceDeg: number
    altitudeDeg: number | null
    azimuthDeg: number | null
}

// Та же зависимость, что в исходном Python-ноутбуке:
// d = d0 * 10 ** (-0.2 * (Vmag - m0))
// marker_sizes = (d * size_scale) ** 2
//
// В SVG задаём радиус напрямую. Поэтому линейный диаметр маркера
// равен d * size_scale, а радиус — половине этого значения.
function starRadius(magnitude: number) {
    const diameter = STAR_REFERENCE_DIAMETER * 10 ** (
        -0.2 * (magnitude - STAR_REFERENCE_MAGNITUDE)
    )

    return (
        diameter
        * STAR_SIZE_SCALE
        * STAR_GLOBAL_SIZE_MULTIPLIER
        / 2
    )
}

type HorizontalComponents = {
    east: number
    north: number
    up: number
}

// Направляющие косинусы точки в горизонтальной системе наблюдателя.
function horizontalComponents(
    raDeg: number,
    decDeg: number,
    parameters: VisibleHemisphereParameters,
): HorizontalComponents {
    const latitudeRad = parameters.latitudeDeg * DEG_TO_RAD
    const siderealTimeRad = (
        normalizeHours(parameters.siderealTimeHours)
        * 15
        * DEG_TO_RAD
    )
    const rightAscensionRad = raDeg * DEG_TO_RAD
    const declinationRad = decDeg * DEG_TO_RAD
    const hourAngle = Math.atan2(
        Math.sin(siderealTimeRad - rightAscensionRad),
        Math.cos(siderealTimeRad - rightAscensionRad),
    )

    const sinLatitude = Math.sin(latitudeRad)
    const cosLatitude = Math.cos(latitudeRad)
    const sinDeclination = Math.sin(declinationRad)
    const cosDeclination = Math.cos(declinationRad)
    const sinHourAngle = Math.sin(hourAngle)
    const cosHourAngle = Math.cos(hourAngle)

    return {
        east: -cosDeclination * sinHourAngle,
        north: (
            sinDeclination * cosLatitude
            - cosDeclination * cosHourAngle * sinLatitude
        ),
        up: (
            sinDeclination * sinLatitude
            + cosDeclination * cosHourAngle * cosLatitude
        ),
    }
}

function projectVisibleHemispherePosition(
    raDeg: number,
    decDeg: number,
    parameters: VisibleHemisphereParameters,
    viewportSize: number,
    chartPadding: number,
): ProjectedSkyPosition | null {
    const { east, north, up } = horizontalComponents(
        raDeg,
        decDeg,
        parameters,
    )

    if (up < 0) {
        return null
    }

    const altitudeRad = Math.asin(clamp(up, -1, 1))
    const azimuthRad = normalizeRadians(Math.atan2(east, north))
    const zenithDistanceDeg = 90 - altitudeRad * RAD_TO_DEG
    const chartCenter = viewportSize / 2
    const chartRadius = chartCenter - chartPadding
    const radialDistance = zenithDistanceDeg / 90 * chartRadius

    // Север сверху, восток слева — как в исходном ноутбуке.
    const x = chartCenter - radialDistance * Math.sin(azimuthRad)
    const y = chartCenter - radialDistance * Math.cos(azimuthRad)

    return {
        x,
        y,
        angularDistanceDeg: zenithDistanceDeg,
        altitudeDeg: altitudeRad * RAD_TO_DEG,
        azimuthDeg: azimuthRad * RAD_TO_DEG,
    }
}

// Как projectVisibleHemispherePosition, но без отсечения под
// горизонтом: так проецируются границы созвездий, которые затем
// обрезаются кругом карты.
function projectVisibleHemispherePointUnclipped(
    raDeg: number,
    decDeg: number,
    parameters: VisibleHemisphereParameters,
    viewportSize: number,
    chartPadding: number,
): Point2 {
    const { east, north, up } = horizontalComponents(
        raDeg,
        decDeg,
        parameters,
    )
    const zenithDistanceRad = Math.acos(clamp(up, -1, 1))
    const azimuthRad = normalizeRadians(Math.atan2(east, north))
    const chartCenter = viewportSize / 2
    const chartRadius = chartCenter - chartPadding
    const radialDistance = (
        zenithDistanceRad
        / (Math.PI / 2)
        * chartRadius
    )

    return {
        x: chartCenter - radialDistance * Math.sin(azimuthRad),
        y: chartCenter - radialDistance * Math.cos(azimuthRad),
    }
}

type FieldGeometry = {
    angularRadiusRad: number
    angularDistanceRad: number
    sinDistance: number
    // Скалярные произведения точки на оси «восток» и «север»
    // в центре карты (ещё не делённые на sinDistance).
    eastDot: number
    northDot: number
    rotationRad: number
}

function fieldGeometry(
    raDeg: number,
    decDeg: number,
    parameters: EquatorialFieldParameters,
): FieldGeometry {
    const centerRaRad = (
        normalizeHours(parameters.centerRaHours)
        * 15
        * DEG_TO_RAD
    )
    const centerDecRad = (
        clamp(parameters.centerDecDeg, -90, 90)
        * DEG_TO_RAD
    )
    const angularRadiusRad = (
        clamp(parameters.angularDiameterDeg, 2, 180)
        / 2
        * DEG_TO_RAD
    )

    const sinCenterRa = Math.sin(centerRaRad)
    const cosCenterRa = Math.cos(centerRaRad)
    const sinCenterDec = Math.sin(centerDecRad)
    const cosCenterDec = Math.cos(centerDecRad)

    const centerVector = {
        x: cosCenterDec * cosCenterRa,
        y: cosCenterDec * sinCenterRa,
        z: sinCenterDec,
    }
    const eastVector = {
        x: -sinCenterRa,
        y: cosCenterRa,
        z: 0,
    }
    const northVector = {
        x: -sinCenterDec * cosCenterRa,
        y: -sinCenterDec * sinCenterRa,
        z: cosCenterDec,
    }
    const positionVector = vectorFromRaDec(raDeg, decDeg)
    const angularDistanceRad = Math.acos(
        clamp(dotProduct(positionVector, centerVector), -1, 1),
    )

    return {
        angularRadiusRad,
        angularDistanceRad,
        sinDistance: Math.sin(angularDistanceRad),
        eastDot: dotProduct(positionVector, eastVector),
        northDot: dotProduct(positionVector, northVector),
        rotationRad: parameters.rotationDeg * DEG_TO_RAD,
    }
}

function rotatedChartPoint(
    baseDx: number,
    baseDy: number,
    rotationRad: number,
    viewportSize: number,
): Point2 {
    const cosRotation = Math.cos(rotationRad)
    const sinRotation = Math.sin(rotationRad)
    const chartCenter = viewportSize / 2

    return {
        x: chartCenter + (baseDx * cosRotation - baseDy * sinRotation),
        y: chartCenter + (baseDx * sinRotation + baseDy * cosRotation),
    }
}

function projectEquatorialFieldPosition(
    raDeg: number,
    decDeg: number,
    parameters: EquatorialFieldParameters,
    viewportSize: number,
    chartPadding: number,
): ProjectedSkyPosition | null {
    const geometry = fieldGeometry(raDeg, decDeg, parameters)

    if (geometry.angularDistanceRad > geometry.angularRadiusRad) {
        return null
    }

    let baseDx = 0
    let baseDy = 0

    if (geometry.sinDistance > 1e-12) {
        const eastComponent = geometry.eastDot / geometry.sinDistance
        const northComponent = geometry.northDot / geometry.sinDistance
        const chartCenter = viewportSize / 2
        const chartRadius = chartCenter - chartPadding
        const radialDistance = (
            geometry.angularDistanceRad
            / geometry.angularRadiusRad
            * chartRadius
        )

        baseDx = -radialDistance * eastComponent
        baseDy = -radialDistance * northComponent
    }

    return {
        ...rotatedChartPoint(
            baseDx,
            baseDy,
            geometry.rotationRad,
            viewportSize,
        ),
        angularDistanceDeg: geometry.angularDistanceRad * RAD_TO_DEG,
        altitudeDeg: null,
        azimuthDeg: null,
    }
}

// Вариант без отсечения за краем поля — для границ созвездий.
function projectEquatorialFieldPointUnclipped(
    raDeg: number,
    decDeg: number,
    parameters: EquatorialFieldParameters,
    viewportSize: number,
    chartPadding: number,
): Point2 {
    const geometry = fieldGeometry(raDeg, decDeg, parameters)
    const chartCenter = viewportSize / 2
    const chartRadius = chartCenter - chartPadding
    const radialDistance = (
        geometry.angularDistanceRad
        / geometry.angularRadiusRad
        * chartRadius
    )
    let baseDx = radialDistance
    let baseDy = 0

    if (geometry.sinDistance > 1e-9) {
        const eastComponent = geometry.eastDot / geometry.sinDistance
        const northComponent = geometry.northDot / geometry.sinDistance

        baseDx = -radialDistance * eastComponent
        baseDy = -radialDistance * northComponent
    }

    return rotatedChartPoint(
        baseDx,
        baseDy,
        geometry.rotationRad,
        viewportSize,
    )
}

export function projectEquatorialPointUnclipped(
    raDeg: number,
    decDeg: number,
    parameters: SkyChartParameters,
    viewportSize = 1000,
    chartPadding = 28,
): Point2 {
    if (parameters.mode === 'visible-hemisphere') {
        return projectVisibleHemispherePointUnclipped(
            raDeg,
            decDeg,
            parameters,
            viewportSize,
            chartPadding,
        )
    }

    return projectEquatorialFieldPointUnclipped(
        raDeg,
        decDeg,
        parameters,
        viewportSize,
        chartPadding,
    )
}

export function projectEquatorialPosition(
    raDeg: number,
    decDeg: number,
    parameters: SkyChartParameters,
    viewportSize = 1000,
    chartPadding = 28,
): ProjectedSkyPosition | null {
    if (parameters.mode === 'visible-hemisphere') {
        return projectVisibleHemispherePosition(
            raDeg,
            decDeg,
            parameters,
            viewportSize,
            chartPadding,
        )
    }

    return projectEquatorialFieldPosition(
        raDeg,
        decDeg,
        parameters,
        viewportSize,
        chartPadding,
    )
}

export function projectSkyChart(
    stars: readonly CatalogStar[],
    parameters: SkyChartParameters,
    viewportSize = 1000,
    chartPadding = 28,
): ProjectedStar[] {
    const projectedStars: ProjectedStar[] = []

    for (const star of stars) {
        if (
            star.magnitude > parameters.limitingMagnitude
            && !star.isAsterismVertex
        ) {
            continue
        }

        const projectedPosition = projectEquatorialPosition(
            star.raDeg,
            star.decDeg,
            parameters,
            viewportSize,
            chartPadding,
        )

        if (!projectedPosition) {
            continue
        }

        projectedStars.push({
            ...star,
            ...projectedPosition,
            radius: starRadius(star.magnitude),
        })
    }

    return projectedStars
}


/*
 * Обратный ход: точка круга карты → направление на небе.
 * Обе карты строятся одинаково: от центра расстояние
 * пропорционально углу, поэтому хватает центра и осей.
 */
export type ChartFrame = {
    center: Vector3
    east: Vector3
    north: Vector3
    radiusRad: number
    rotationRad: number
}

export function chartFrame(parameters: SkyChartParameters): ChartFrame {
    const isHemisphere = parameters.mode === 'visible-hemisphere'
    const ra = 15 * DEG_TO_RAD * normalizeHours(
        isHemisphere
            ? parameters.siderealTimeHours
            : parameters.centerRaHours,
    )
    const dec = DEG_TO_RAD * clamp(
        isHemisphere ? parameters.latitudeDeg : parameters.centerDecDeg,
        -90,
        90,
    )

    return {
        center: {
            x: Math.cos(dec) * Math.cos(ra),
            y: Math.cos(dec) * Math.sin(ra),
            z: Math.sin(dec),
        },
        east: { x: -Math.sin(ra), y: Math.cos(ra), z: 0 },
        north: {
            x: -Math.sin(dec) * Math.cos(ra),
            y: -Math.sin(dec) * Math.sin(ra),
            z: Math.cos(dec),
        },
        radiusRad: isHemisphere
            ? Math.PI / 2
            : clamp(parameters.angularDiameterDeg, 2, 180) / 2 * DEG_TO_RAD,
        rotationRad: isHemisphere ? 0 : parameters.rotationDeg * DEG_TO_RAD,
    }
}

export function chartPointToSky(
    { center, east, north, radiusRad, rotationRad }: ChartFrame,
    point: Point2,
    viewportSize = 1000,
    chartPadding = 28,
): Vector3 {
    const middle = viewportSize / 2
    const dx = point.x - middle
    const dy = point.y - middle
    const distance = Math.hypot(dx, dy)

    if (distance < 1e-9) {
        return center
    }

    const cosRotation = Math.cos(rotationRad)
    const sinRotation = Math.sin(rotationRad)
    const angle = distance / (middle - chartPadding) * radiusRad
    const side = Math.sin(angle) / distance
    const toEast = -(dx * cosRotation + dy * sinRotation) * side
    const toNorth = (dx * sinRotation - dy * cosRotation) * side
    const forward = Math.cos(angle)

    return {
        x: center.x * forward + east.x * toEast + north.x * toNorth,
        y: center.y * forward + east.y * toEast + north.y * toNorth,
        z: center.z * forward + east.z * toEast + north.z * toNorth,
    }
}
