import { useMemo, useState } from 'react'

import { createCamera, createRandom } from './camera'
import type { SkyCamera, SkyTarget } from './camera'
import { createNight } from './night'
import type { Night } from './night'
import { SKY_LOOKS } from './skyLooks'
import type { SkyLook } from './skyLooks'
import { useSkySettings } from './skySettings'


export type SkyView = {
    seed: string
    target: SkyTarget
    camera: SkyCamera
    look: SkyLook
    night: Night
    isAnswer: boolean
    // карту сдвинули или приблизили
    isMoved: boolean
    // считает от последнего положения: два пальца шлют события подряд
    moveCamera: (update: (camera: SkyCamera) => SkyCamera) => void
    reset: () => void
}


/*
 * Положение карты живёт в тренажёре, а не в самой карте:
 * после «Показать ответ» остаётся тот же вид. Для новой
 * карточки (новый seed) начинается заново.
 *
 * Сложность меняет небо только в вопросе «что это?». Ответ
 * всегда показан в планетарии, и вопрос «где это?» тоже:
 * там небо до ответа размыто.
 */
export function useSkyView(
    target: SkyTarget,
    seed: string,
    isNameQuestion: boolean,
    isAnswer: boolean,
    // место объекта на экране, если он не просто у середины
    frame?: (camera: SkyCamera) => SkyCamera,
): SkyView {
    const { raDeg, decDeg } = target
    const { level } = useSkySettings()
    const [moved, setMoved] = useState<{
        seed: string
        camera: SkyCamera
    } | null>(null)
    const { initialCamera, night, randomLook } = useMemo(() => {
        const place = { raDeg, decDeg }
        const created = createCamera(place, seed)
        const camera = frame ? frame(created) : created

        return {
            initialCamera: camera,
            night: createNight(place, camera, seed),
            randomLook: SKY_LOOKS[Math.floor(
                createRandom(`${seed}:look`)() * SKY_LOOKS.length,
            )],
        }
    }, [decDeg, frame, raDeg, seed])
    const movedCamera = moved?.seed === seed ? moved.camera : null
    const questionLook = level === 'mixed' ? randomLook : level

    return {
        seed,
        target,
        camera: movedCamera ?? initialCamera,
        look: isAnswer || isNameQuestion ? 'planetarium' : questionLook,
        night,
        isAnswer,
        isMoved: movedCamera !== null,
        moveCamera: (update) => setMoved((current) => ({
            seed,
            camera: update(
                current?.seed === seed ? current.camera : initialCamera,
            ),
        })),
        reset: () => setMoved(null),
    }
}
