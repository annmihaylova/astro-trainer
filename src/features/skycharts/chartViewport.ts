import { clamp } from './math'
import type { Point2 } from './math'

// Геометрия видимой области SVG-карты (viewBox) в координатах карты.

export const VIEWPORT_SIZE = 1000
export const CHART_CENTER = VIEWPORT_SIZE / 2
export const CHART_RADIUS = 472
export const MIN_VIEWBOX_SIZE = 125

export type ViewBox = {
    x: number
    y: number
    width: number
    height: number
}

export const INITIAL_VIEWBOX: ViewBox = {
    x: 0,
    y: 0,
    width: VIEWPORT_SIZE,
    height: VIEWPORT_SIZE,
}

export function sameViewBox(first: ViewBox, second: ViewBox) {
    const epsilon = 1e-6

    return (
        Math.abs(first.x - second.x) < epsilon
        && Math.abs(first.y - second.y) < epsilon
        && Math.abs(first.width - second.width) < epsilon
        && Math.abs(first.height - second.height) < epsilon
    )
}

export function clampViewBox(viewBox: ViewBox): ViewBox {
    const width = clamp(viewBox.width, MIN_VIEWBOX_SIZE, VIEWPORT_SIZE)
    const height = width

    return {
        x: clamp(viewBox.x, 0, VIEWPORT_SIZE - width),
        y: clamp(viewBox.y, 0, VIEWPORT_SIZE - height),
        width,
        height,
    }
}

export function calculateZoomedViewBox(
    currentViewBox: ViewBox,
    targetX: number,
    targetY: number,
    scaleFactor: number,
) {
    const nextWidth = clamp(
        currentViewBox.width * scaleFactor,
        MIN_VIEWBOX_SIZE,
        VIEWPORT_SIZE,
    )
    const relativeX = (targetX - currentViewBox.x) / currentViewBox.width
    const relativeY = (targetY - currentViewBox.y) / currentViewBox.height

    return clampViewBox({
        x: targetX - relativeX * nextWidth,
        y: targetY - relativeY * nextWidth,
        width: nextWidth,
        height: nextWidth,
    })
}

export function clientPointToChartPoint(
    clientX: number,
    clientY: number,
    bounds: DOMRect,
    viewBox: ViewBox,
): Point2 {
    return {
        x: (
            viewBox.x
            + (clientX - bounds.left)
            / bounds.width
            * viewBox.width
        ),
        y: (
            viewBox.y
            + (clientY - bounds.top)
            / bounds.height
            * viewBox.height
        ),
    }
}

export function isInsideChart(point: Point2) {
    return Math.hypot(
        point.x - CHART_CENTER,
        point.y - CHART_CENTER,
    ) <= CHART_RADIUS + 1e-6
}
