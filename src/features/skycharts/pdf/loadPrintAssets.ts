import type { MilkyWayMap } from './milkyWay'
import { PDF_FONTS } from './pdfText'
import type { PdfFont } from './pdfText'
import type { PrintAssets } from './printPdf'

// Шрифты и карта Млечного Пути лежат в public/skychart-pdf.
// Загружаются один раз, когда впервые понадобился PDF.
const BASE_URL = '/skychart-pdf/'

let assetsPromise: Promise<PrintAssets> | null = null

async function fetchAsset(name: string) {
    const response = await fetch(BASE_URL + name)

    if (!response.ok) {
        throw new Error(`Не загрузился файл ${name}: ${response.status}`)
    }

    return response
}

// jsPDF принимает шрифт строкой base64.
async function loadFont(name: string) {
    const bytes = new Uint8Array(
        await (await fetchAsset(name)).arrayBuffer(),
    )
    let binary = ''

    for (const byte of bytes) {
        binary += String.fromCharCode(byte)
    }

    return btoa(binary)
}

async function loadMilkyWay(): Promise<MilkyWayMap> {
    const bitmap = await createImageBitmap(
        await (await fetchAsset('milky-way.png')).blob(),
    )
    const canvas = document.createElement('canvas')
    const { width, height } = bitmap

    canvas.width = width
    canvas.height = height

    const context = canvas.getContext('2d')

    if (!context) {
        throw new Error('Браузер не дал нарисовать карту.')
    }

    context.drawImage(bitmap, 0, 0)

    const { data } = context.getImageData(0, 0, width, height)

    // Картинка серая: хватает одного канала из четырёх.
    return {
        width,
        height,
        values: Uint8Array.from(
            { length: width * height },
            (_, index) => data[index * 4],
        ),
    }
}

async function loadAll(): Promise<PrintAssets> {
    const names = Object.keys(PDF_FONTS) as PdfFont[]
    const [milkyWay, ...fonts] = await Promise.all([
        loadMilkyWay(),
        ...names.map((name) => loadFont(PDF_FONTS[name])),
    ])

    return {
        milkyWay,
        fonts: Object.fromEntries(
            names.map((name, index) => [name, fonts[index]]),
        ) as Record<PdfFont, string>,
    }
}

export function loadPrintAssets() {
    assetsPromise ??= loadAll().catch((error: unknown) => {
        // Чтобы можно было попробовать ещё раз.
        assetsPromise = null
        throw error
    })

    return assetsPromise
}
