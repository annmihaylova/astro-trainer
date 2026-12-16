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
                            Не знаю
                        </span>

                        <span className="flashcard-instruction-action">
                            Знаю
                            <span aria-hidden="true">
                                →
                            </span>
                        </span>
                    </>
                ) : (
                    <>
                        <span className="flashcard-instruction-main">
                            Клик по карточке или
                            {' '}
                            <kbd>Пробел</kbd>
                            {' '}— показать ответ
                        </span>

                        <span className="flashcard-instruction-action">
                            <kbd>←</kbd>
                            Не знаю
                        </span>

                        <span className="flashcard-instruction-action">
                            <kbd>→</kbd>
                            Знаю
                        </span>
                    </>
                )}
            </div>

            {children}
        </div>
    )
}


export default FlashcardTrainer
