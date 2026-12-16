import type { ReactNode } from 'react'

import { useTouchLayout } from '../hooks/useTouchLayout'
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
            <div
                className="flashcard-instructions"
                role="note"
            >
                {isTouchDevice ? (
                    <>
                        <span className="flashcard-instruction-main">
                            Коснись карточки —
                            показать ответ
                        </span>

                        <span className="flashcard-instruction-action">
                            <span aria-hidden="true">
                                ←
                            </span>
                            не знаю
                        </span>

                        <span className="flashcard-instruction-action">
                            знаю
                            <span aria-hidden="true">
                                →
                            </span>
                        </span>
                    </>
                ) : (
                    <>
                        <span className="flashcard-instruction-main">
                            <kbd>Пробел</kbd>
                            {' '}или клик — показать ответ
                        </span>

                        <span className="flashcard-instruction-action">
                            <kbd>←</kbd>
                            не знаю
                        </span>

                        <span className="flashcard-instruction-action">
                            <kbd>→</kbd>
                            знаю
                        </span>
                    </>
                )}
            </div>

            {children}
        </div>
    )
}


export default FlashcardTrainer
