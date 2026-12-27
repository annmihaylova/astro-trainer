import type { MilkyWayMap } from './milkyWay'

export async function loadMilkyWay(): Promise<MilkyWayMap> {
    const response = await fetch('/skychart-pdf/milky-way.png')

    if (!response.ok) {
        throw new Error(
            `Не загрузилась карта Млечного Пути: ${response.status}`,
        )
    }

    const bitmap = await createImageBitmap(await response.blob())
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
