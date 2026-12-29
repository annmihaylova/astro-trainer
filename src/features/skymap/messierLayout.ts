import type { Box, MapSize } from './camera'
import type { SafeArea } from './useViewportSize'


export type MessierLayout = {
    photoWidth: number
    // часть карты, которую не закрывают кнопки и верхняя строка
    open: Box
    // то же без места под фото: сюда попадает объект
    free: Box
}

const GAP = 12
const CAPTION_HEIGHT = 44

function toBox(
    left: number,
    top: number,
    right: number,
    bottom: number,
): Box {
    return { left, top, width: right - left, height: bottom - top }
}


/*
 * Где на экране фото, а где объект с подписью. Высота верхней строки
 * и кнопок — как в index.css, trainer.css и SkyMap.css.
 */
export function getMessierLayout(
    { width, height }: MapSize,
    photoRatio: number,
    safeArea: SafeArea,
): MessierLayout {
    const isLandscapePhone = width >= 480 && height <= 500
    const isPortrait = height > width
    const isNarrow = width <= 760
    const edge = isNarrow ? 12 : 16
    const edgeLeft = Math.max(edge, safeArea.left)
    const edgeRight = Math.max(edge, safeArea.right)
    const edgeBottom = Math.max(edge, safeArea.bottom)

    let top = 92

    if (width <= 640) {
        top = 72
    } else if (height <= 500) {
        top = 64
    }

    top += safeArea.top

    let bottom = height - edgeBottom - 52 - GAP

    if (isLandscapePhone) {
        bottom = height - edgeBottom - 44 - GAP
    } else if (isNarrow) {
        bottom -= 44 + GAP
    }

    const left = safeArea.left
    const right = width
        - (isLandscapePhone ? edgeRight + 172 : safeArea.right)
    const open = toBox(left, top, right, bottom)

    if (isPortrait) {
        const photoWidth = Math.min(
            width - edgeLeft - edgeRight,
            photoRatio * height * (height < 700 ? 0.32 : 0.38),
            560,
        )
        const photoBottom = top + photoWidth / photoRatio + CAPTION_HEIGHT

        return {
            photoWidth,
            open,
            free: toBox(left, photoBottom, right, bottom),
        }
    }

    const photoWidth = Math.min(
        width * 0.32,
        photoRatio * (isLandscapePhone
            ? height - top - CAPTION_HEIGHT - edgeBottom
            : Math.min(height * 0.56, bottom - top - CAPTION_HEIGHT)),
        460,
    )

    return {
        photoWidth,
        open,
        free: toBox(edgeLeft + photoWidth, top, right, bottom),
    }
}
