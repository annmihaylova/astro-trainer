import { useEffect, useRef } from 'react'

import { createCamera } from './camera'
import { drawSky } from './drawSky'
import { createNight } from './night'
import { vectorFromRaDec } from '../skycharts/math'
import { loadSkyData } from './skyData'
import type { SkyLevel } from './skySettings'
import { SKY_LOOKS } from './skyLooks'
import type { SkyLook } from './skyLooks'


const SIZE = { width: 180, height: 108 }
// Рисуем крупнее и уменьшаем: иначе звёзды были бы кляксами.
const REDUCTION = 2
const DRAWN_SIZE = {
    width: SIZE.width * REDUCTION,
    height: SIZE.height * REDUCTION,
}
// Пояс Ориона: узнаётся и на маленьком кусочке.
const TARGET = { raDeg: 84, decDeg: -1 }
const SEED = 'preview'
const FIELD_DEG = 30

function drawLook(
    look: SkyLook,
    data: Parameters<typeof drawSky>[1],
    isPlain: boolean,
    ratio: number,
    faintest?: number,
) {
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('2d')

    canvas.width = SIZE.width * ratio
    canvas.height = SIZE.height * ratio

    if (context) {
        const camera = {
            ...createCamera(TARGET, SEED),
            center: vectorFromRaDec(TARGET.raDeg, TARGET.decDeg),
            up: { x: 0, y: 0, z: 1 },
            fieldDeg: FIELD_DEG,
        }

        const scale = ratio / REDUCTION

        context.setTransform(scale, 0, 0, scale, 0, 0)
        drawSky(context, data, DRAWN_SIZE, {
            camera,
            target: camera.center,
            look,
            night: createNight(TARGET, camera, SEED),
            showLines: !isPlain && look !== 'sky',
            showNames: false,
            showGrid: !isPlain && look === 'planetarium',
            faintest,
        })
    }

    return canvas
}


// Кусочек неба в выбранном виде; «вперемешку» — полосками всех трёх.
function SkyPreview({ level, isPlain, faintest }: {
    level: SkyLevel
    // без линий созвездий и сетки
    isPlain: boolean
    faintest?: number
}) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null)

    useEffect(() => {
        let isActive = true

        loadSkyData().then((data) => {
            const canvas = canvasRef.current
            const context = canvas?.getContext('2d')

            if (!isActive || !canvas || !context) {
                return
            }

            const ratio = Math.min(window.devicePixelRatio || 1, 2)
            const looks = level === 'mixed' ? SKY_LOOKS : [level]

            canvas.width = SIZE.width * ratio
            canvas.height = SIZE.height * ratio

            const step = canvas.width / looks.length

            looks.forEach((look, index) => {
                context.drawImage(
                    drawLook(look, data, isPlain, ratio, faintest),
                    index * step,
                    0,
                    step,
                    canvas.height,
                    index * step,
                    0,
                    step,
                    canvas.height,
                )
            })
        }).catch(() => {
            // без картинки остаётся название
        })

        return () => {
            isActive = false
        }
    }, [faintest, isPlain, level])

    return (
        <canvas aria-hidden="true" className="sky-preview" ref={canvasRef} />
    )
}


export default SkyPreview
