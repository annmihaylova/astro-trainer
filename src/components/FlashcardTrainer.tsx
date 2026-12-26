import type { ReactNode } from 'react'

import { useTouchLayout } from '../hooks/useTouchLayout'
import FlashcardHints from './FlashcardHints'
import './FlashcardTrainer.css'


type FlashcardKind =
    | 'messier'
    | 'stars'


type FlashcardTrainerProps = {
    kind: FlashcardKind
    children: ReactNode
}


/*
 * Оболочка тренажёров Мессье и звёзд:
 * подсказка по управлению и общие стили
 * карточки. Само управление (клик, клавиши,
 * свайпы) подключается в тренажёрах через
 * useFlashcardControls.
 */
function FlashcardTrainer({
    kind,
    children,
}: FlashcardTrainerProps) {
    const isTouchDevice =
        useTouchLayout()


    return (
        <div
            className={
                'flashcard-controller '
                + `flashcard-controller--${kind} `
                + (
                    isTouchDevice
                        ? 'flashcard-controller--touch'
                        : 'flashcard-controller--desktop'
                )
            }
        >
            <FlashcardHints />

            {children}
        </div>
    )
}


export default FlashcardTrainer
