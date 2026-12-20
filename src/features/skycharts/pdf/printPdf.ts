import { jsPDF } from 'jspdf'
import { stars as starDeck } from '../../../data/stars'
import type { Language } from '../../../i18n/language'
import { starName } from '../../../i18n/localizedData'
import { defineText } from '../../../i18n/text'
import {
    projectEquatorialPointUnclipped,
    projectSkyChart,
} from '../astronomy'
import {
    projectBoundaryGroup,
    projectReferencePoint,
} from '../correctAnswerGeometry'
import { messierCoordinates } from '../coordinates'
import { DEFAULT_REFERENCE_POINT_IDS } from '../exercise'
import {
    BOUNDARY_CROSSING_GROUPS,
    REFERENCE_POINT_LABELS,
} from '../exerciseLabels'
import { clamp } from '../math'
import { buildDeckStarCatalogIdMap } from '../selectableStars'
import type { BoundStellariumReference } from '../stellariumReference'
import type {
    EquatorialFieldParameters,
    VisibleHemisphereParameters,
} from '../types'
import { renderMilkyWay } from './milkyWay'
import type { MilkyWayMap } from './milkyWay'
import {
    drawParagraph,
    drawText,
    drawVerticalText,
    PDF_FONTS,
    textWidth,
} from './pdfText'
import type { PdfFont } from './pdfText'
import {
    FIELD_HALF_HEIGHT,
    FIELD_HALF_WIDTH,
    isInsideField,
    projectToUnit,
} from './printVariant'
import type { PrintVariant } from './printVariant'

/*
 * PDF «как на квале»: лист с заданиями и три карты.
 * Вариант с ответами — те же листы с отметками.
 * Размеры сняты с бланков наблюдательного тура, в миллиметрах.
 */

export type PrintAssets = {
    fonts: Readonly<Record<PdfFont, string>>
    milkyWay: MilkyWayMap
}

type Point = { x: number, y: number }

type Chart = {
    center: Point
    radius: number
    halfWidth: number
    halfHeight: number
    parameters: VisibleHemisphereParameters | EquatorialFieldParameters
}

type Box = { left: number, top: number, right: number, bottom: number }

const text = defineText({
    ru: {
        name: 'Фамилия И. О.:',
        page: (page: number, count: number) => `Страница ${page} из ${count}`,
        variant: (number: number) => `Вариант ${number}`,
        answers: 'ОТВЕТЫ',
        solved: 'Решённый вариант',
        signReminder: 'Не забудьте подписать каждый лист!',
        task1: 'Отметьте на Карте 1 точки равноденствия (♈, ♎) и солнцестояния '
            + '(♋, ♑), точку пересечения галактического и небесного экваторов '
            + 'Γ и точку пересечения эклиптики и галактического экватора ε, '
            + 'если они есть на карте.',
        absentQuestion: 'Каких из этих точек на карте нет: ',
        noneAbsent: 'все есть',
        task2: 'Отметьте на Карте 1 точки пересечения с границей карты: небесного '
            + 'экватора — E1 и E2, галактического экватора — Γ1 и Γ2, '
            + 'эклиптики — ε1 и ε2.',
        task3: 'Отметьте на Карте 2 крестиками звёзды из списка и подпишите их '
            + '*обозначениями Байера*. Закрасьте ■ квадраты у звёзд, которых '
            + 'на карте нет:',
        task4: 'Отметьте на Карте 3 треугольниками объекты из списка и подпишите их. '
            + 'Закрасьте ■ квадраты у объектов, которых на карте нет:',
        task5: 'Нарисуйте на Карте 3 астеризмы созвездий, в том числе видимых '
            + 'частично. Дорисовывать линии за рамкой не нужно.',
        documentTitle: (number: number, withAnswers: boolean) => (
            `Скайчарт, вариант ${number}`
            + (withAnswers ? ', ответы' : '')
        ),
        chart1: 'Карта 1 к заданиям 1 и 2',
        chart2: 'Карта 2 к заданию 3',
        chart3: 'Карта 3 к заданиям 4 и 5',
        orientation: (latitude: string, siderealTime: string) => (
            'Широта '
            + latitude
            + '°, звёздное время '
            + `${siderealTime} ч`
        ),
    },
    en: {
        name: 'Name:',
        page: (page: number, count: number) => `Page ${page} of ${count}`,
        variant: (number: number) => `Variant ${number}`,
        answers: 'ANSWERS',
        solved: 'Answer key',
        signReminder: 'Remember to write your name on every sheet.',
        task1: 'On Chart 1, mark the equinoxes (♈, ♎) and the solstices '
            + '(♋, ♑), the intersection of the galactic and celestial equators Γ '
            + 'and the intersection of the ecliptic and the galactic equator ε, '
            + 'if they are on the chart.',
        absentQuestion: 'Which of these points are not on the chart: ',
        noneAbsent: 'none',
        task2: 'On Chart 1, mark where the chart boundary is crossed by the '
            + 'celestial equator (E1 and E2), the galactic equator (Γ1 and Γ2) '
            + 'and the ecliptic (ε1 and ε2).',
        task3: 'On Chart 2, mark the listed stars with crosses and label them '
            + 'with their *Bayer designations*. Fill in the ■ boxes next to '
            + 'stars that are not on the chart:',
        task4: 'On Chart 3, mark the listed objects with triangles and label them. '
            + 'Fill in the ■ boxes next to objects that are not on the chart:',
        task5: 'On Chart 3, draw the asterisms of the constellations, including '
            + 'those that are only partly visible. Lines beyond the frame '
            + 'are not needed.',
        documentTitle: (number: number, withAnswers: boolean) => (
            `Sky chart, variant ${number}`
            + (withAnswers ? ', answers' : '')
        ),
        chart1: 'Chart 1 for tasks 1 and 2',
        chart2: 'Chart 2 for task 3',
        chart3: 'Chart 3 for tasks 4 and 5',
        orientation: (latitude: string, siderealTime: string) => (
            `Latitude ${latitude}°, sidereal time ${siderealTime} h`
        ),
    },
})

const PAGE_COUNT = 4
const LEFT = 20
const RIGHT = 190
const BODY_SIZE = 11
const LINE = 5.8
const LABEL_SIZE = 8

// viewport и поля проекции в correctAnswerGeometry.ts
const ANSWER_CENTER = 500
const ANSWER_RADIUS = 472

function createDocument(assets: PrintAssets) {
    const doc = new jsPDF({ unit: 'mm', format: 'a4', compress: true })

    for (const font of Object.keys(PDF_FONTS) as PdfFont[]) {
        doc.addFileToVFS(PDF_FONTS[font], assets.fonts[font])
        doc.addFont(PDF_FONTS[font], font, 'normal')
    }

    return doc
}

function drawHeader(
    doc: jsPDF,
    page: number,
    variant: PrintVariant,
    withAnswers: boolean,
    language: Language,
) {
    const t = text[language]

    drawText(doc, 'Astro Trainer', LEFT, 20.3, 'sans', 11)
    drawText(doc, t.name, 49.5, 20.3, 'serifBold', 11)
    drawText(
        doc, t.page(page, PAGE_COUNT), RIGHT, 20.3, 'sans', 11,
        'right',
    )
    doc.setLineWidth(0.25)
    doc.line(LEFT, 22.2, RIGHT, 22.2)
    drawText(doc, t.variant(variant.number), LEFT, 26, 'sans', 8)

    if (withAnswers) {
        drawText(doc, t.answers, RIGHT, 26, 'sans', 8, 'right')
    }
}

// Та же шапка на альбомном листе: вдоль правого края.
function drawSideHeader(
    doc: jsPDF,
    variant: PrintVariant,
    withAnswers: boolean,
    language: Language,
) {
    const t = text[language]
    const textX = 278

    drawVerticalText(doc, 'Astro Trainer', textX, LEFT, 'sans', 11)
    drawVerticalText(doc, t.name, textX, 49.5, 'serifBold', 11)
    drawVerticalText(
        doc, t.page(PAGE_COUNT, PAGE_COUNT), textX, RIGHT,
        'sans', 11, 'right',
    )
    doc.setLineWidth(0.25)
    doc.line(276, LEFT, 276, RIGHT)
    drawVerticalText(doc, t.variant(variant.number), 271.5, LEFT, 'sans', 8)

    if (withAnswers) {
        drawVerticalText(doc, t.answers, 271.5, RIGHT, 'sans', 8, 'right')
    }
}

// Список с квадратиками в три столбца, сверху вниз.
function drawCheckList(
    doc: jsPDF,
    items: readonly { text: string, filled: boolean }[],
    y: number,
) {
    const rows = Math.ceil(items.length / 3)
    const step = 6.5

    items.forEach((item, index) => {
        const x = 25 + Math.floor(index / rows) * 55.5
        const baseline = y + index % rows * step

        doc.setLineWidth(0.2)
        doc.rect(x, baseline - 2.6, 2.6, 2.6, item.filled ? 'FD' : 'S')
        drawText(doc, item.text, x + 5, baseline, 'serif', BODY_SIZE)
    })

    return y + rows * step
}

function drawTasks(
    doc: jsPDF,
    variant: PrintVariant,
    hiddenStarIds: ReadonlySet<string>,
    withAnswers: boolean,
    language: Language,
) {
    const t = text[language]
    const x = 25
    const width = RIGHT - x
    let y = 35

    const paragraph = (source: string) => {
        y = drawParagraph(
            doc, source, x, y, width, 'serif', BODY_SIZE, LINE,
        )
    }
    const number = (value: number) => {
        drawText(doc, `${value}.`, LEFT, y, 'serif', BODY_SIZE)
    }

    drawText(
        doc,
        withAnswers ? t.solved : t.signReminder,
        LEFT, y, 'serifBoldItalic', BODY_SIZE,
    )
    y += 8

    number(1)
    paragraph(t.task1)

    const question = t.absentQuestion
    const lineStart = drawText(doc, question, x, y, 'serif', BODY_SIZE)

    doc.setLineWidth(0.2)
    doc.line(lineStart, y + 0.8, RIGHT, y + 0.8)

    if (withAnswers) {
        const absent = DEFAULT_REFERENCE_POINT_IDS
            .filter((id) => !projectReferencePoint(id, variant.hemisphere))
            .map((id) => REFERENCE_POINT_LABELS[id])

        drawText(
            doc, absent.join(', ') || t.noneAbsent, lineStart + 2, y,
            'sans', 10,
        )
    }

    y += LINE + 1.2
    number(2)
    paragraph(t.task2)
    y += 1.2
    number(3)
    paragraph(t.task3)
    y = drawCheckList(
        doc,
        variant.starIds.map((id) => {
            const star = starDeck.find((item) => item.id === id)

            return {
                text: star ? starName(star, language) : id,
                filled: withAnswers && hiddenStarIds.has(id),
            }
        }),
        y + 0.6,
    ) + 1.8
    number(4)
    paragraph(t.task4)
    y = drawCheckList(
        doc,
        variant.messier.map((object) => ({
            text: `M ${object.number}`,
            filled: withAnswers && !object.onChart,
        })),
        y + 0.6,
    ) + 1.8
    number(5)
    paragraph(t.task5)
}

/*
 * Размер звезды. Закон тот же экспоненциальный, что на сайте,
 * но положе: на бумаге яркие звёзды иначе становятся кляксами,
 * а слабые пропадают.
 */
function starRadius(magnitude: number) {
    return clamp(0.65 * 10 ** (-0.155 * magnitude), 0.09, 0.95)
}

function place(chart: Chart, point: Point): Point {
    return {
        x: chart.center.x + point.x * chart.radius,
        y: chart.center.y + point.y * chart.radius,
    }
}

function drawSky(
    doc: jsPDF,
    chart: Chart,
    reference: BoundStellariumReference,
    milkyWay: MilkyWayMap,
) {
    const { parameters, radius, halfWidth, halfHeight } = chart
    const isField = parameters.mode === 'equatorial-field'
    // Карта 3 крупнее по масштабу, и звёзды на ней крупнее.
    const starScale = isField ? 1.35 : 1
    const left = chart.center.x - halfWidth * radius
    const top = chart.center.y - halfHeight * radius
    const width = halfWidth * 2 * radius
    const height = halfHeight * 2 * radius
    const background = renderMilkyWay(
        milkyWay, parameters, halfWidth, halfHeight, 200,
    )

    doc.addImage(
        background as unknown as ImageData, 'RGBA', left, top, width, height,
        `milky-way-${parameters.mode}`, 'FAST',
    )

    for (const star of projectSkyChart(
        reference.catalog, parameters, 2, 0,
    )) {
        const point = { x: star.x - 1, y: star.y - 1 }

        // Слабые вершины астеризмов каталог добавляет всегда.
        if (isField && !isInsideField(point)) {
            continue
        }

        const { x, y } = place(chart, point)

        doc.circle(x, y, starRadius(star.magnitude) * starScale, 'F')
    }

    doc.setLineWidth(isField ? 0.25 : 0.4)

    if (isField) {
        doc.rect(left, top, width, height)
    } else {
        doc.circle(chart.center.x, chart.center.y, radius)
    }
}

function overlaps(first: Box, second: Box) {
    return (
        first.left < second.right
        && first.right > second.left
        && first.top < second.bottom
        && first.bottom > second.top
    )
}

// Целиком ли подпись лежит на карте.
function isBoxOnChart(box: Box, chart: Chart) {
    return [
        [box.left, box.top],
        [box.right, box.top],
        [box.left, box.bottom],
        [box.right, box.bottom],
    ].every(([x, y]) => {
        const dx = Math.abs(x - chart.center.x) / chart.radius
        const dy = Math.abs(y - chart.center.y) / chart.radius

        return chart.parameters.mode === 'equatorial-field'
            ? dx < chart.halfWidth && dy < chart.halfHeight
            : Math.hypot(dx, dy) < 1
    })
}

/*
 * Отметки с подписями. Подпись встаёт на первое место вокруг
 * отметки, где она не закрывает другие подписи и отметки
 * и не вылезает за край карты.
 */
function drawMarks(
    doc: jsPDF,
    chart: Chart,
    marks: readonly {
        point: Point
        label: string
        shape: 'cross' | 'triangle' | 'dot'
    }[],
) {
    const size = 1.5
    const boxes: Box[] = marks.map(({ point }) => ({
        left: point.x - size,
        top: point.y - size,
        right: point.x + size,
        bottom: point.y + size,
    }))

    doc.setLineWidth(0.3)

    marks.forEach(({ point, shape }) => {
        const { x, y } = point

        if (shape === 'cross') {
            doc.line(x - size, y - size, x + size, y + size)
            doc.line(x - size, y + size, x + size, y - size)
        } else if (shape === 'triangle') {
            doc.triangle(
                x, y - size, x - size, y + size, x + size, y + size, 'S',
            )
        } else {
            doc.circle(x, y, 0.8, 'F')
        }
    })

    for (const { point, label } of marks) {
        const width = textWidth(doc, label, 'sans', LABEL_SIZE)
        const height = 2.5
        const near = size + 0.6
        const candidates: Point[] = [
            { x: near, y: -0.6 },
            { x: near, y: 3 },
            { x: -near - width, y: -0.6 },
            { x: -near - width, y: 3 },
            { x: -width / 2, y: -near },
            { x: -width / 2, y: near + height },
            { x: near, y: -4 },
            { x: near, y: 6.4 },
            { x: -near - width, y: -4 },
            { x: -near - width, y: 6.4 },
        ]
        const toBox = (offset: Point): Box => ({
            left: point.x + offset.x - 0.3,
            top: point.y + offset.y - height - 0.2,
            right: point.x + offset.x + width + 0.3,
            bottom: point.y + offset.y + 0.6,
        })
        const free = candidates.filter(
            (candidate) => !boxes.some(
                (box) => overlaps(box, toBox(candidate)),
            ),
        )
        const offset = free.find(
            (candidate) => isBoxOnChart(toBox(candidate), chart),
        ) ?? free[0] ?? candidates[0]
        const box = toBox(offset)

        boxes.push(box)
        doc.setFillColor(255, 255, 255)
        doc.rect(
            box.left, box.top, box.right - box.left, box.bottom - box.top,
            'F',
        )
        doc.setFillColor(0, 0, 0)
        drawText(
            doc, label, point.x + offset.x, point.y + offset.y, 'sans',
            LABEL_SIZE,
        )
    }
}

// Часть отрезка внутри прямоугольника карты (Лян — Барский).
function clipToField(start: Point, end: Point): [Point, Point] | null {
    const dx = end.x - start.x
    const dy = end.y - start.y
    let from = 0
    let to = 1

    for (const [direction, distance] of [
        [-dx, start.x + FIELD_HALF_WIDTH],
        [dx, FIELD_HALF_WIDTH - start.x],
        [-dy, start.y + FIELD_HALF_HEIGHT],
        [dy, FIELD_HALF_HEIGHT - start.y],
    ]) {
        if (direction === 0) {
            if (distance < 0) {
                return null
            }
        } else if (direction < 0) {
            from = Math.max(from, distance / direction)
        } else {
            to = Math.min(to, distance / direction)
        }
    }

    return from < to
        ? [
            { x: start.x + dx * from, y: start.y + dy * from },
            { x: start.x + dx * to, y: start.y + dy * to },
        ]
        : null
}

function drawAsterisms(
    doc: jsPDF,
    chart: Chart,
    reference: BoundStellariumReference,
) {
    const starsById = new Map(
        reference.catalog.map((star) => [star.id, star]),
    )

    doc.setLineWidth(0.22)

    for (const constellation of reference.constellations) {
        for (const line of constellation.lines) {
            const points = line.flatMap((id) => {
                const star = starsById.get(id)

                if (!star) {
                    return []
                }

                const point = projectEquatorialPointUnclipped(
                    star.raDeg, star.decDeg, chart.parameters, 2, 0,
                )

                return [{ x: point.x - 1, y: point.y - 1 }]
            })

            for (let index = 1; index < points.length; index += 1) {
                const start = points[index - 1]
                const end = points[index]

                // Далеко от центра проекция растягивает фигуры:
                // такие линии до рамки не доходят.
                if (
                    Math.hypot(start.x, start.y) > 2
                    || Math.hypot(end.x, end.y) > 2
                ) {
                    continue
                }

                const segment = clipToField(start, end)

                if (segment) {
                    const [from, to] = segment.map(
                        (point) => place(chart, point),
                    )

                    doc.line(from.x, from.y, to.x, to.y)
                }
            }
        }
    }
}

export function buildPrintPdf(
    variant: PrintVariant,
    reference: BoundStellariumReference,
    assets: PrintAssets,
    withAnswers: boolean,
    language: Language,
) {
    const t = text[language]
    const doc = createDocument(assets)
    const catalogIds = buildDeckStarCatalogIdMap(reference.catalog)
    const starsById = new Map(
        reference.catalog.map((star) => [star.id, star]),
    )
    const listedStars = variant.starIds.map((id) => {
        const star = starsById.get(catalogIds.get(id) ?? '')

        return {
            id,
            designation: starDeck.find((item) => item.id === id)
                ?.designation ?? '',
            point: star
                ? projectToUnit(star.raDeg, star.decDeg, variant.hemisphere)
                : null,
        }
    })
    const hemisphere: Chart = {
        center: { x: 105, y: 160.5 },
        radius: 85,
        halfWidth: 1,
        halfHeight: 1,
        parameters: variant.hemisphere,
    }
    const fieldWidth = 224.6
    const field: Chart = {
        center: { x: 141.5, y: 110 },
        radius: fieldWidth / 2 / FIELD_HALF_WIDTH,
        halfWidth: FIELD_HALF_WIDTH,
        halfHeight: FIELD_HALF_HEIGHT,
        parameters: variant.field,
    }
    const fromAnswer = (point: Point) => place(hemisphere, {
        x: (point.x - ANSWER_CENTER) / ANSWER_RADIUS,
        y: (point.y - ANSWER_CENTER) / ANSWER_RADIUS,
    })

    doc.setProperties({
        title: t.documentTitle(variant.number, withAnswers),
        creator: 'Astro Trainer',
    })

    drawHeader(doc, 1, variant, withAnswers, language)
    drawTasks(
        doc,
        variant,
        new Set(
            listedStars.filter((star) => !star.point).map((star) => star.id),
        ),
        withAnswers,
        language,
    )

    doc.addPage('a4', 'portrait')
    drawHeader(doc, 2, variant, withAnswers, language)
    drawText(doc, t.chart1, 105, 69, 'sans', 17, 'center')
    drawSky(doc, hemisphere, reference, assets.milkyWay)

    if (withAnswers) {
        drawMarks(doc, hemisphere, [
            ...DEFAULT_REFERENCE_POINT_IDS.flatMap((id) => {
                const point = projectReferencePoint(id, variant.hemisphere)

                return point ? [{
                    point: fromAnswer(point),
                    label: REFERENCE_POINT_LABELS[id],
                    shape: 'cross' as const,
                }] : []
            }),
            ...BOUNDARY_CROSSING_GROUPS.flatMap((group) => (
                projectBoundaryGroup(group.id, variant.hemisphere)
                    .map((point, index) => ({
                        point: fromAnswer(point),
                        label: `${group.label}${index + 1}`,
                        shape: 'dot' as const,
                    }))
            )),
        ])
        drawText(
            doc,
            t.orientation(
                variant.hemisphere.latitudeDeg.toFixed(1).replace('-', '−'),
                variant.hemisphere.siderealTimeHours.toFixed(1),
            ),
            105, 255, 'sans', 10, 'center',
        )
    }

    doc.addPage('a4', 'portrait')
    drawHeader(doc, 3, variant, withAnswers, language)
    drawText(doc, t.chart2, 105, 69, 'sans', 17, 'center')
    drawSky(doc, hemisphere, reference, assets.milkyWay)

    if (withAnswers) {
        drawMarks(doc, hemisphere, listedStars.flatMap((star) => (star.point ? [{
            point: place(hemisphere, star.point),
            label: star.designation,
            shape: 'cross' as const,
        }] : [])))
    }

    doc.addPage('a4', 'landscape')
    drawSideHeader(doc, variant, withAnswers, language)
    drawText(
        doc, t.chart3, field.center.x, 41, 'sans', 17,
        'center',
    )
    drawSky(doc, field, reference, assets.milkyWay)

    if (withAnswers) {
        drawAsterisms(doc, field, reference)
        drawMarks(doc, field, variant.messier.flatMap((object) => {
            const coordinates = messierCoordinates(object.number)
            const point = object.onChart && coordinates
                ? projectToUnit(
                    coordinates.raDeg, coordinates.decDeg, variant.field,
                )
                : null

            return point ? [{
                point: place(field, point),
                label: `M ${object.number}`,
                shape: 'triangle' as const,
            }] : []
        }))
    }

    return doc
}
