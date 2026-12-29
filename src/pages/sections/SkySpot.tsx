import { useEffect, useRef, useState } from 'react'

import { drawSky } from '../../features/skymap/drawSky'
import { createNight, perpendicular } from '../../features/skymap/night'
import { loadSkyData } from '../../features/skymap/skyData'
import { vectorFromRaDec } from '../../features/skycharts/math'


const MAX_PIXEL_RATIO = 2


/*
 * Кусочек карты неба со звездой или объектом посередине, север
 * сверху. Выглядит как ответ в тренажёре.
 */
function SkySpot({
    raDeg,
    decDeg,
    size,
    fieldDeg,
    hasNames = false,
    alt,
    fallbackImage,
}: {
    raDeg: number
    decDeg: number
    // сторона рисунка; на странице он растягивается по месту
    size: number
    fieldDeg: number
    hasNames?: boolean
    alt: string
    // готовая картинка, если карта не загрузилась
    fallbackImage: string
}) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null)
    const [hasFailed, setHasFailed] = useState(false)

    useEffect(() => {
        let isActive = true

        loadSkyData().then((data) => {
            const canvas = canvasRef.current
            const context = canvas?.getContext('2d')

            if (!isActive || !canvas || !context) {
                return
            }

            const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO)
            const center = vectorFromRaDec(raDeg, decDeg)
            const camera = {
                center,
                up: perpendicular({ x: 0, y: 0, z: 1 }, center),
                fieldDeg,
            }

            canvas.width = size * ratio
            canvas.height = size * ratio
            context.setTransform(ratio, 0, 0, ratio, 0, 0)
            drawSky(context, data, { width: size, height: size }, {
                camera,
                target: center,
                look: 'planetarium',
                night: createNight({ raDeg, decDeg }, camera, ''),
                showLines: true,
                showNames: hasNames,
                showGrid: false,
            })
        }).catch(() => {
            if (isActive) {
                setHasFailed(true)
            }
        })

        return () => {
            isActive = false
        }
    }, [decDeg, fieldDeg, hasNames, raDeg, size])

    return hasFailed ? (
        <img alt={alt} src={fallbackImage} />
    ) : (
        <canvas aria-label={alt} ref={canvasRef} role="img" />
    )
}


export default SkySpot
