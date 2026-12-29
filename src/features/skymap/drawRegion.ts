import { scaleVector } from '../skycharts/math'
import type { createProjection, SkyCamera } from './camera'
import type { ConstellationRegion } from './constellationRegion'


/*
 * Созвездие ответа: его площадь чуть светлее неба, границы обведены.
 * Цвет — акцент сайта.
 */
export function drawRegion(
    context: CanvasRenderingContext2D,
    { projectAnywhere }: ReturnType<typeof createProjection>,
    camera: SkyCamera,
    region: ConstellationRegion,
    color: string,
) {
    const behind = scaleVector(camera.center, -1)

    context.beginPath()

    for (const { rings, contains } of region.parts) {
        // область прямо за спиной вывернулась бы на весь экран
        if (contains(behind)) {
            continue
        }

        for (const ring of rings) {
            ring.forEach((place, index) => {
                const { x, y } = projectAnywhere(place)

                if (index === 0) {
                    context.moveTo(x, y)
                } else {
                    context.lineTo(x, y)
                }
            })
            context.closePath()
        }
    }

    context.save()
    context.fillStyle = color
    context.strokeStyle = color
    context.lineJoin = 'round'
    context.lineWidth = 1.5
    context.globalAlpha = 0.11
    context.fill('evenodd')
    context.globalAlpha = 0.75
    context.stroke()
    context.restore()
}
