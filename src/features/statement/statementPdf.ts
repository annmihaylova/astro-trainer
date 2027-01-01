/*
 * Вырезает из официального PDF условие одной задачи.
 * Задача начинается с заголовка «D2» и кончается перед следующим,
 * даже если на странице их несколько. Поля и колонтитул срезаются.
 */
const LIBRARY_URL = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/build/'

// Колонтитул «Страница 1 из 5» стоит выше этой отметки.
const HEADER_HEIGHT = 74
// Место над строкой заголовка, чтобы не срезать верх букв.
const TITLE_SPACE = 20
// Поле вокруг вырезанного куска, в единицах PDF.
const MARGIN = 4


// Из pdf.js нужно немногое, поэтому типы описаны здесь.
type Viewport = { width: number, height: number }

type PdfPage = {
    getViewport: (options: { scale: number }) => Viewport
    getTextContent: () => Promise<{
        items: { str?: string, transform?: number[] }[]
    }>
    render: (options: {
        canvas: HTMLCanvasElement
        viewport: Viewport
    }) => { promise: Promise<void> }
}

type PdfDocument = {
    numPages: number
    getPage: (number: number) => Promise<PdfPage>
}

type PdfLibrary = {
    GlobalWorkerOptions: { workerSrc: string }
    getDocument: (options: { url: string }) => {
        promise: Promise<PdfDocument>
        destroy: () => Promise<void>
    }
}

// Кусок страницы: top и bottom отсчитаны от верха листа.
type Slice = { page: PdfPage, top: number, bottom: number }


let library: Promise<PdfLibrary> | null = null

function loadLibrary(): Promise<PdfLibrary> {
    library ??= import(/* @vite-ignore */ `${LIBRARY_URL}pdf.min.mjs`)
        .then((loaded: PdfLibrary) => {
            loaded.GlobalWorkerOptions.workerSrc =
                `${LIBRARY_URL}pdf.worker.min.mjs`

            return loaded
        })
        .catch((error: unknown) => {
            // следующая попытка загрузит ещё раз
            library = null
            throw error
        })

    return library
}


/*
 * Общий текст к нескольким задачам стоит перед первой из них.
 * Ключ — с чего начинается строка, значение — номер этой задачи.
 */
export type StatementIntros = Readonly<Record<string, string>>

// Заголовки «D2 …» и «T2. …», но не «D2.1 Дано».
async function findTitles(page: PdfPage, intros: StatementIntros) {
    const { height } = page.getViewport({ scale: 1 })
    const { items } = await page.getTextContent()
    const lines = new Map<number, { x: number, str: string }[]>()

    for (const { str, transform } of items) {
        if (str?.trim() && transform) {
            const y = Math.round(transform[5])

            lines.set(y, [
                ...(lines.get(y) ?? []),
                { x: transform[4], str },
            ])
        }
    }

    return [...lines].flatMap(([y, parts]) => {
        const line = parts
            .sort((a, b) => a.x - b.x)
            .map(({ str }) => str)
            .join('')
        const intro = Object.keys(intros).find(
            (start) => line.trimStart().startsWith(start),
        )
        const task = intro
            ? intros[intro]
            : /^\s*([DT]\d+)(?:\.(?!\d)|(?![\d.]))/.exec(line)?.[1]

        return task ? [{ task, top: height - y - TITLE_SPACE }] : []
    }).sort((a, b) => a.top - b.top)
}


async function findSlices(
    pdf: PdfDocument,
    task: string,
    intros: StatementIntros,
): Promise<Slice[]> {
    const slices: Slice[] = []
    let isInside = false

    for (let number = 1; number <= pdf.numPages; number += 1) {
        const page = await pdf.getPage(number)
        const titles = await findTitles(page, intros)
        const start = titles.find((title) => title.task === task)
        const end = titles.find((title) => (
            title.task !== task && (!start || title.top > start.top)
        ))

        if (!isInside && !start) {
            continue
        }

        isInside = true
        slices.push({
            page,
            top: start?.top ?? HEADER_HEIGHT,
            bottom: end?.top ?? page.getViewport({ scale: 1 }).height,
        })

        if (end) {
            break
        }
    }

    return slices
}


type Box = { left: number, top: number, right: number, bottom: number }

// Где на листе что-то нарисовано, в пикселях.
function findInk(
    context: CanvasRenderingContext2D,
    top: number,
    bottom: number,
): Box | null {
    const { width } = context.canvas
    const { data } = context.getImageData(0, top, width, bottom - top)
    const box = { left: width, top: bottom, right: 0, bottom: 0 }

    for (let index = 0; index < data.length; index += 4) {
        if (data[index] + data[index + 1] + data[index + 2] < 720) {
            const x = (index / 4) % width
            const y = top + Math.floor(index / 4 / width)

            box.left = Math.min(box.left, x)
            box.right = Math.max(box.right, x)
            box.top = Math.min(box.top, y)
            box.bottom = Math.max(box.bottom, y)
        }
    }

    return box.right > 0 ? box : null
}


/*
 * Рисует условие в картинки, по одной на страницу. scale —
 * сколько пикселей в единице PDF.
 */
export async function drawStatement(
    url: string,
    task: string,
    scale: number,
    intros: StatementIntros = {},
): Promise<HTMLCanvasElement[]> {
    const { getDocument } = await loadLibrary()
    const loading = getDocument({ url })

    try {
        const slices = await findSlices(await loading.promise, task, intros)
        const sheets = []

        for (const { page, top, bottom } of slices) {
            const viewport = page.getViewport({ scale })
            const canvas = document.createElement('canvas')
            canvas.width = Math.floor(viewport.width)
            canvas.height = Math.floor(viewport.height)
            const context = canvas.getContext('2d', {
                willReadFrequently: true,
            })

            if (!context) {
                throw new Error('canvas')
            }

            await page.render({ canvas, viewport }).promise
            const ink = findInk(
                context,
                Math.floor(top * scale),
                Math.min(canvas.height, Math.floor(bottom * scale)),
            )

            if (ink) {
                sheets.push({ canvas, ink })
            }
        }

        if (sheets.length === 0) {
            throw new Error('statement not found')
        }

        // Поля общие, чтобы буквы на всех листах были одного размера.
        const margin = Math.round(MARGIN * scale)
        const left = Math.min(...sheets.map(({ ink }) => ink.left)) - margin
        const right = Math.max(...sheets.map(({ ink }) => ink.right)) + margin

        return sheets.map(({ canvas, ink }) => {
            const part = document.createElement('canvas')
            part.width = right - left
            part.height = ink.bottom - ink.top + 2 * margin
            const context = part.getContext('2d')

            if (context) {
                context.fillStyle = '#ffffff'
                context.fillRect(0, 0, part.width, part.height)
                context.drawImage(
                    canvas,
                    left,
                    ink.top,
                    right - left,
                    ink.bottom - ink.top + 1,
                    0,
                    margin,
                    right - left,
                    ink.bottom - ink.top + 1,
                )
            }

            return part
        })
    } finally {
        void loading.destroy()
    }
}
