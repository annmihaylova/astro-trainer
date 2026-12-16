import type { SkyChartGenerationMode } from '../../../features/skycharts/exercise'
import { clamp, normalizeHours } from '../../../features/skycharts/math'
import type {
    EquatorialFieldParameters,
    SkyChartParameters,
    VisibleHemisphereParameters,
} from '../../../features/skycharts/types'

export const DEFAULT_VISIBLE_PARAMETERS: VisibleHemisphereParameters = {
    mode: 'visible-hemisphere',
    latitudeDeg: 55.75,
    siderealTimeHours: 12,
    limitingMagnitude: 6.5,
}

export const DEFAULT_FIELD_PARAMETERS: EquatorialFieldParameters = {
    mode: 'equatorial-field',
    centerRaHours: 12,
    centerDecDeg: 20,
    angularDiameterDeg: 70,
    rotationDeg: 0,
    limitingMagnitude: 6.5,
}

function finiteOr(value: number, fallback: number) {
    return Number.isFinite(value) ? value : fallback
}

function normalizeRotation(value: number) {
    return ((value % 360) + 540) % 360 - 180
}

// Параметры из формы могут быть пустыми или выходить за пределы.
export function normalizeParameters(
    parameters: SkyChartParameters,
): SkyChartParameters {
    if (parameters.mode === 'visible-hemisphere') {
        return {
            mode: 'visible-hemisphere',
            latitudeDeg: clamp(
                finiteOr(parameters.latitudeDeg, 0),
                -90,
                90,
            ),
            siderealTimeHours: normalizeHours(
                finiteOr(parameters.siderealTimeHours, 0),
            ),
            limitingMagnitude: clamp(
                finiteOr(parameters.limitingMagnitude, 6.5),
                -2,
                8,
            ),
        }
    }

    return {
        mode: 'equatorial-field',
        centerRaHours: normalizeHours(
            finiteOr(parameters.centerRaHours, 0),
        ),
        centerDecDeg: clamp(
            finiteOr(parameters.centerDecDeg, 0),
            -90,
            90,
        ),
        angularDiameterDeg: clamp(
            finiteOr(parameters.angularDiameterDeg, 70),
            2,
            180,
        ),
        rotationDeg: normalizeRotation(
            finiteOr(parameters.rotationDeg, 0),
        ),
        limitingMagnitude: clamp(
            finiteOr(parameters.limitingMagnitude, 6.5),
            -2,
            8,
        ),
    }
}

export function randomParameters(
    currentParameters: SkyChartParameters,
): SkyChartParameters {
    if (currentParameters.mode === 'visible-hemisphere') {
        return {
            mode: 'visible-hemisphere',
            latitudeDeg: Math.round(
                (Math.random() * 140 - 70) * 10,
            ) / 10,
            siderealTimeHours: Math.floor(
                Math.random() * 240,
            ) / 10,
            limitingMagnitude: currentParameters.limitingMagnitude,
        }
    }

    const randomDeclination = (
        Math.asin(Math.random() * 2 - 1)
        * 180
        / Math.PI
    )

    return {
        mode: 'equatorial-field',
        centerRaHours: Math.floor(Math.random() * 240) / 10,
        centerDecDeg: Math.round(randomDeclination * 10) / 10,
        angularDiameterDeg: currentParameters.angularDiameterDeg,
        rotationDeg: Math.round(Math.random() * 360 - 180),
        limitingMagnitude: currentParameters.limitingMagnitude,
    }
}

// Режимы 'random-north-hemisphere' / 'random-south-hemisphere' есть
// в типе SkyChartGenerationMode, но кнопки для них пока нет.
export function randomGenerationMode(
    parameters: SkyChartParameters,
): SkyChartGenerationMode {
    if (parameters.mode === 'visible-hemisphere') {
        return 'random-hemisphere'
    }

    return parameters.centerDecDeg >= 0
        ? 'random-north-field'
        : 'random-south-field'
}

export function newSeed() {
    return Math.floor(Math.random() * 0xFFFFFFFF)
}
