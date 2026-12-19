import type { jsPDF } from 'jspdf'

/*
 * Текст в PDF: свои шрифты, подстановка шрифта для греческих
 * букв и знаков зодиака, выравнивание по ширине.
 * Размеры в миллиметрах, кегль в пунктах.
 */

export const PDF_FONTS = {
    serif: 'serif-regular.ttf',
    serifBold: 'serif-bold.ttf',
    serifItalic: 'serif-italic.ttf',
    serifBoldItalic: 'serif-bolditalic.ttf',
    sans: 'sans-regular.ttf',
    greek: 'greek.ttf',
    zodiac: 'zodiac.ttf',
} as const

export type PdfFont = keyof typeof PDF_FONTS

type TextRun = { text: string, font: PdfFont }

// Закрашенный квадрат в тексте рисуем сами: в шрифте его нет.
const SQUARE = '■'
const POINT_TO_MM = 25.4 / 72

function fontFor(char: string, font: PdfFont): PdfFont {
    if (/[α-ωΓ]/u.test(char)) {
        return 'greek'
    }

    return /[♈♋♎♑]/u.test(char) ? 'zodiac' : font
}

function splitRuns(text: string, font: PdfFont) {
    const runs: TextRun[] = []

    for (const char of text) {
        const charFont = fontFor(char, font)
        const last = runs.at(-1)

        if (last && last.font === charFont && char !== SQUARE
            && last.text !== SQUARE) {
            last.text += char
        } else {
            runs.push({ text: char, font: charFont })
        }
    }

    return runs
}

function squareSize(size: number) {
    return size * POINT_TO_MM * 0.62
}

function runWidth(doc: jsPDF, run: TextRun, size: number) {
    if (run.text === SQUARE) {
        return squareSize(size)
    }

    doc.setFont(run.font)
    doc.setFontSize(size)

    return doc.getTextWidth(run.text)
}

export function textWidth(
    doc: jsPDF,
    text: string,
    font: PdfFont,
    size: number,
) {
    return splitRuns(text, font).reduce(
        (sum, run) => sum + runWidth(doc, run, size),
        0,
    )
}

export function drawText(
    doc: jsPDF,
    text: string,
    x: number,
    y: number,
    font: PdfFont,
    size: number,
    align: 'left' | 'center' | 'right' = 'left',
) {
    const width = textWidth(doc, text, font, size)
    let cursor = x

    if (align === 'center') {
        cursor -= width / 2
    } else if (align === 'right') {
        cursor -= width
    }

    for (const run of splitRuns(text, font)) {
        const advance = runWidth(doc, run, size)

        if (run.text === SQUARE) {
            doc.rect(cursor, y - advance, advance, advance, 'F')
        } else {
            doc.text(run.text, cursor, y)
        }

        cursor += advance
    }

    return cursor
}

// Одна строка, повёрнутая по часовой стрелке: сверху вниз.
export function drawVerticalText(
    doc: jsPDF,
    text: string,
    x: number,
    y: number,
    font: PdfFont,
    size: number,
    align: 'left' | 'right' = 'left',
) {
    const width = textWidth(doc, text, font, size)

    doc.setFont(font)
    doc.setFontSize(size)
    doc.text(text, x, align === 'right' ? y - width : y, { angle: -90 })
}

// Абзац, выровненный по ширине. Курсив выделяется *звёздочками*.
// Возвращает координату y следующей строки.
export function drawParagraph(
    doc: jsPDF,
    text: string,
    x: number,
    y: number,
    width: number,
    font: PdfFont,
    size: number,
    lineHeight: number,
) {
    let italic = false
    const words = text.split(' ').map((source) => {
        const starts = source.startsWith('*')
        const ends = /\*[.,;:]?$/u.test(source)

        if (starts) {
            italic = true
        }

        const word = {
            text: source.replaceAll('*', ''),
            font: italic ? 'serifItalic' as const : font,
        }

        if (ends) {
            italic = false
        }

        return {
            ...word,
            width: textWidth(doc, word.text, word.font, size),
        }
    })
    const space = textWidth(doc, ' ', font, size)
    let line: typeof words = []
    let lineWidth = 0
    let baseline = y

    function flush(justify: boolean) {
        const gap = justify && line.length > 1
            ? (width - lineWidth) / (line.length - 1)
            : space
        let cursor = x

        for (const word of line) {
            drawText(doc, word.text, cursor, baseline, word.font, size)
            cursor += word.width + gap
        }

        baseline += lineHeight
        line = []
        lineWidth = 0
    }

    for (const word of words) {
        if (
            line.length > 0
            && lineWidth + line.length * space + word.width > width
        ) {
            flush(true)
        }

        line.push(word)
        lineWidth += word.width
    }

    flush(false)

    return baseline
}
