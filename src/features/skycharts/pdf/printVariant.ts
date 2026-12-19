import { messierObjects } from '../../../data/messierObjects'
import {
    projectEquatorialPosition,
    projectSkyChart,
} from '../astronomy'
import { messierCoordinates } from '../coordinates'
import {
    buildSkyChartExercise,
    mulberry32,
    shuffle,
} from '../exerciseGenerator'
import type { RandomSource } from '../exerciseGenerator'
import type {
    CatalogStar,
    EquatorialFieldParameters,
    VisibleHemisphereParameters,
} from '../types'

/*
 * Вариант для печати «как на квале»: карты 1 и 2 — видимая
 * полусфера, карта 3 — прямоугольный участок другой части неба.
 * Всё определяется номером варианта, поэтому по номеру
 * с распечатки всегда можно получить ответы.
 */

const LIST_SIZE = 21
const LIMITING_MAGNITUDE = 5.5

// Поле карты 3 — прямоугольник 16:9, вписанный в круг
// такого диаметра (около 96° × 54°).
const FIELD_DIAMETER_DEG = 110

// Полуширина и полувысота прямоугольника в долях радиуса круга.
export const FIELD_HALF_WIDTH = 16 / Math.hypot(16, 9)
export const FIELD_HALF_HEIGHT = 9 / Math.hypot(16, 9)

// Сколько объектов из списка попадает на карту 3: каждый раз
// по-разному, чтобы число не было подсказкой.
const MIN_VISIBLE_MESSIER = 9
const MAX_VISIBLE_MESSIER = 13
const EDGE_MARGIN = 0.02
const FIELD_ATTEMPTS = 200

export const MAX_VARIANT = 999_999

export type PrintMessier = {
    number: number
    onChart: boolean
}

export type PrintVariant = {
    number: number
    hemisphere: VisibleHemisphereParameters
    field: EquatorialFieldParameters
    starIds: readonly string[]
    messier: readonly PrintMessier[]
}

// Координаты в единицах радиуса карты: центр (0, 0), y вниз.
// null — точка не попала на карту.
export function projectToUnit(
    raDeg: number,
    decDeg: number,
    parameters: VisibleHemisphereParameters | EquatorialFieldParameters,
) {
    const point = projectEquatorialPosition(raDeg, decDeg, parameters, 2, 0)

    return point ? { x: point.x - 1, y: point.y - 1 } : null
}

export function isInsideField(
    point: { x: number, y: number } | null,
    margin = 0,
): point is { x: number, y: number } {
    return (
        point !== null
        && Math.abs(point.x) <= FIELD_HALF_WIDTH - margin
        && Math.abs(point.y) <= FIELD_HALF_HEIGHT - margin
    )
}

function randomHemisphere(
    random: RandomSource,
): VisibleHemisphereParameters {
    return {
        mode: 'visible-hemisphere',
        latitudeDeg: Math.round((random() * 140 - 70) * 10) / 10,
        siderealTimeHours: Math.floor(random() * 240) / 10,
        limitingMagnitude: LIMITING_MAGNITUDE,
    }
}

function randomField(random: RandomSource): EquatorialFieldParameters {
    return {
        mode: 'equatorial-field',
        centerRaHours: Math.floor(random() * 240) / 10,
        centerDecDeg: Math.round(
            Math.asin(random() * 2 - 1) * 180 / Math.PI * 10,
        ) / 10,
        angularDiameterDeg: FIELD_DIAMETER_DEG,
        rotationDeg: Math.round(random() * 60 - 30),
        limitingMagnitude: LIMITING_MAGNITUDE,
    }
}

// Объекты у самой рамки в список не берём: на бумаге
// не понять, попали они на карту или нет.
function splitMessier(field: EquatorialFieldParameters) {
    const visible: number[] = []
    const hidden: number[] = []

    for (const { number } of messierObjects) {
        const coordinates = messierCoordinates(number)

        if (!coordinates) {
            continue
        }

        const point = projectToUnit(
            coordinates.raDeg,
            coordinates.decDeg,
            field,
        )

        if (isInsideField(point, EDGE_MARGIN)) {
            visible.push(number)
        } else if (!isInsideField(point, -EDGE_MARGIN)) {
            hidden.push(number)
        }
    }

    return { visible, hidden }
}

export function buildPrintVariant(
    number: number,
    catalog: readonly CatalogStar[],
): PrintVariant {
    const random = mulberry32(number)
    const hemisphere = randomHemisphere(random)
    const exercise = buildSkyChartExercise({
        parameters: hemisphere,
        catalog,
        projectedStars: projectSkyChart(catalog, hemisphere),
        generationMode: 'random-hemisphere',
        seed: number,
        starListSize: LIST_SIZE,
    })
    const starsTask = exercise.tasks.find((task) => task.kind === 'stars')

    const visibleCount = MIN_VISIBLE_MESSIER + Math.floor(
        random() * (MAX_VISIBLE_MESSIER - MIN_VISIBLE_MESSIER + 1),
    )
    let field = randomField(random)
    let messier = splitMessier(field)

    for (
        let attempt = 0;
        attempt < FIELD_ATTEMPTS
        && messier.visible.length < visibleCount;
        attempt += 1
    ) {
        field = randomField(random)
        messier = splitMessier(field)
    }

    const onChart = shuffle(messier.visible, random)
        .slice(0, visibleCount)
    const offChart = shuffle(messier.hidden, random)
        .slice(0, LIST_SIZE - onChart.length)

    return {
        number,
        hemisphere,
        field,
        starIds: starsTask?.kind === 'stars' ? starsTask.starIds : [],
        messier: [
            ...onChart.map((value) => ({ number: value, onChart: true })),
            ...offChart.map((value) => ({ number: value, onChart: false })),
        ].sort((first, second) => first.number - second.number),
    }
}

export function randomVariantNumber() {
    return 1 + Math.floor(Math.random() * MAX_VARIANT)
}
