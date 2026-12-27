import type { AsterismSky } from './asterismStructure'
import {
    addVectors,
    clamp,
    crossProduct,
    dotProduct,
    normalizeVector,
    RAD_TO_DEG,
} from './math'
import type { Vector3 } from './math'
import type { SkyChartLine } from './types'

/*
 * Сравнение рисунка с фигурой созвездия по форме, а не по списку звёзд.
 *
 * Щит Ориона или голова Гидры — россыпь слабых звёзд: какие из них
 * соединять, каждый атлас решает сам. Поэтому линия считается верной,
 * если она идёт рядом с линией фигуры и в ту же сторону. Насколько
 * рядом, зависит от яркости: мимо Сириуса промахнуться нельзя,
 * а в россыпи звёзд 4–5ᵐ годится и соседняя.
 *
 * Пороги подобраны на рисунках МАС, Sky & Telescope и Г. Рея:
 * см. README, раздел о проверке созвездий.
 */

// Допуск в долях размера фигуры: у ярких звёзд и у слабых.
const BRIGHT_TOLERANCE_SHARE = 0.03
const FAINT_TOLERANCE_SHARE = 0.1
const BRIGHT_MAGNITUDE = 2
const FAINT_MAGNITUDE = 4.5
const MIN_TOLERANCE_DEG = 0.5
const MAX_TOLERANCE_DEG = 3

// Линии должны идти в одну сторону.
const MIN_DIRECTION_COS = Math.cos(25 / RAD_TO_DEG)
// У отрезка, который сравним с допуском, направление ничего не значит.
const SHORT_LINE_TOLERANCES = 1.5

// Какая часть фигуры должна быть нарисована
// и какая часть рисунка — относиться к фигуре.
const MIN_FIGURE_SHARE = 0.85
const MIN_DRAWING_SHARE = 0.8

// Звёзды ярче этой обязательны.
const KEY_STAR_MAGNITUDE = 3

// Линию между звёздами ярче этой видно хорошо, поэтому допуск у неё
// не больше четверти длины: иначе за ручку Ковша сошли бы линии рядом.
const CLEAR_LINE_MAGNITUDE = 3.5
const CLEAR_LINE_TOLERANCE_SHARE = 0.25

// Отрезок засчитан, если рядом идёт хотя бы половина его длины.
export const MIN_LINE_SHARE = 0.5

const MIN_SAMPLES = 8
const SAMPLES_PER_DEG = 2

type ShapeEnd = {
    vector: Vector3
    magnitude: number
}

export type ShapeLine = {
    id: string
    start: ShapeEnd
    end: ShapeEnd
    // Нормаль к большому кругу, на котором лежит линия.
    normal: Vector3
    middle: Vector3
    lengthDeg: number
}

function arcDeg(first: Vector3, second: Vector3) {
    return Math.acos(clamp(dotProduct(first, second), -1, 1)) * RAD_TO_DEG
}

export function buildShapeLines(
    lines: readonly SkyChartLine[],
    sky: AsterismSky,
): ShapeLine[] {
    return lines.flatMap((line) => {
        const start = sky.get(line.startStarId)
        const end = sky.get(line.endStarId)

        if (!start || !end) {
            return []
        }

        return [{
            id: line.id,
            start,
            end,
            normal: normalizeVector(
                crossProduct(start.vector, end.vector),
            ),
            middle: normalizeVector(
                addVectors(start.vector, end.vector),
            ),
            lengthDeg: arcDeg(start.vector, end.vector),
        }]
    })
}

// Размер фигуры — расстояние между самыми далёкими её звёздами.
export function measureFigureSize(lines: readonly ShapeLine[]) {
    const ends = lines.flatMap((line) => [line.start, line.end])
    let sizeDeg = 0

    for (const [index, first] of ends.entries()) {
        for (const second of ends.slice(index + 1)) {
            sizeDeg = Math.max(
                sizeDeg,
                arcDeg(first.vector, second.vector),
            )
        }
    }

    return sizeDeg
}

function toleranceDeg(magnitude: number, figureSizeDeg: number) {
    const faintness = clamp(
        (magnitude - BRIGHT_MAGNITUDE)
        / (FAINT_MAGNITUDE - BRIGHT_MAGNITUDE),
        0,
        1,
    )
    const share = (
        BRIGHT_TOLERANCE_SHARE
        + (FAINT_TOLERANCE_SHARE - BRIGHT_TOLERANCE_SHARE) * faintness
    )

    return clamp(
        figureSizeDeg * share,
        MIN_TOLERANCE_DEG,
        MAX_TOLERANCE_DEG,
    )
}

function distanceToLineDeg(point: Vector3, line: ShapeLine) {
    const height = dotProduct(point, line.normal)
    const foot = normalizeVector({
        x: point.x - height * line.normal.x,
        y: point.y - height * line.normal.y,
        z: point.z - height * line.normal.z,
    })

    if (
        arcDeg(foot, line.start.vector) <= line.lengthDeg
        && arcDeg(foot, line.end.vector) <= line.lengthDeg
    ) {
        return Math.abs(Math.asin(clamp(height, -1, 1))) * RAD_TO_DEG
    }

    return Math.min(
        arcDeg(point, line.start.vector),
        arcDeg(point, line.end.vector),
    )
}

// Какая доля линии идёт рядом с линиями targets и в ту же сторону
// и какая доля её середины. Середина — всё, что дальше допуска от концов:
// у самых концов рядом всегда есть соседние линии фигуры.
function matchAlong(
    line: ShapeLine,
    targets: readonly ShapeLine[],
    figureSizeDeg: number,
) {
    // Далёкие линии отсекаем сразу: на карте их сотни.
    const closeTargets = targets.filter((target) => (
        arcDeg(line.middle, target.middle)
        <= (line.lengthDeg + target.lengthDeg) / 2 + MAX_TOLERANCE_DEG
    ))

    if (closeTargets.length === 0) {
        return { share: 0, middleShare: 0 }
    }

    const steps = Math.max(
        MIN_SAMPLES,
        Math.ceil(line.lengthDeg * SAMPLES_PER_DEG),
    )
    const { start, end } = line
    const maxTolerance = (
        Math.max(start.magnitude, end.magnitude) <= CLEAR_LINE_MAGNITUDE
    )
        ? line.lengthDeg * CLEAR_LINE_TOLERANCE_SHARE
        : MAX_TOLERANCE_DEG
    const toleranceAt = (magnitude: number) => Math.min(
        toleranceDeg(magnitude, figureSizeDeg),
        maxTolerance,
    )
    const startTolerance = toleranceAt(start.magnitude)
    const endTolerance = toleranceAt(end.magnitude)
    let matchedCount = 0
    let middleCount = 0
    let middleMatchedCount = 0

    for (let step = 0; step <= steps; step += 1) {
        const position = step / steps
        const point = normalizeVector({
            x: start.vector.x
                + (end.vector.x - start.vector.x) * position,
            y: start.vector.y
                + (end.vector.y - start.vector.y) * position,
            z: start.vector.z
                + (end.vector.z - start.vector.z) * position,
        })
        const tolerance = toleranceAt(
            start.magnitude
            + (end.magnitude - start.magnitude) * position,
        )
        const isMiddle = (
            position * line.lengthDeg > startTolerance
            && (1 - position) * line.lengthDeg > endTolerance
        )
        const shortLength = tolerance * SHORT_LINE_TOLERANCES

        if (closeTargets.some((target) => (
            distanceToLineDeg(point, target) <= tolerance
            && (
                line.lengthDeg < shortLength
                || target.lengthDeg < shortLength
                || Math.abs(dotProduct(line.normal, target.normal))
                    >= MIN_DIRECTION_COS
            )
        ))) {
            matchedCount += 1
            middleMatchedCount += Number(isMiddle)
        }

        middleCount += Number(isMiddle)
    }

    return {
        share: matchedCount / (steps + 1),
        // Короче двух допусков — это россыпь: середины нет, и строгости тоже.
        middleShare: middleCount === 0
            ? 1
            : middleMatchedCount / middleCount,
    }
}

export function shareAlong(
    line: ShapeLine,
    targets: readonly ShapeLine[],
    figureSizeDeg: number,
) {
    return matchAlong(line, targets, figureSizeDeg).share
}

function totalLength(lines: readonly ShapeLine[]) {
    return lines.reduce((sum, line) => sum + line.lengthDeg, 0)
}

/*
 * Нарисована ли фигура figure линиями drawn: почти вся длина на месте,
 * ни одна линия не пропущена посередине, а яркие звёзды — все до одной.
 */
export function coversFigure(
    figure: readonly ShapeLine[],
    drawn: readonly ShapeLine[],
) {
    if (figure.length === 0 || drawn.length === 0) {
        return false
    }

    const figureSizeDeg = measureFigureSize(figure)
    let coveredLength = 0

    for (const line of figure) {
        const { share, middleShare } = matchAlong(
            line,
            drawn,
            figureSizeDeg,
        )

        if (middleShare < MIN_LINE_SHARE) {
            return false
        }

        const missesKeyStar = [line.start, line.end].some((star) => (
            star.magnitude <= KEY_STAR_MAGNITUDE
            && !drawn.some((drawnLine) => (
                distanceToLineDeg(star.vector, drawnLine)
                <= toleranceDeg(star.magnitude, figureSizeDeg)
            ))
        ))

        if (missesKeyStar) {
            return false
        }

        coveredLength += line.lengthDeg * share
    }

    return coveredLength >= totalLength(figure) * MIN_FIGURE_SHARE
}

// Лишнего немного: рисунок в основном состоит из линий фигуры.
export function isMostlyFigure(
    ownLines: readonly ShapeLine[],
    extraLines: readonly ShapeLine[],
) {
    const ownLength = totalLength(ownLines)

    return ownLength > 0 && (
        ownLength
        >= (ownLength + totalLength(extraLines)) * MIN_DRAWING_SHARE
    )
}
