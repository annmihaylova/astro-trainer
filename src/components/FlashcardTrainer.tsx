import type { ReactNode } from 'react'

import { useTouchLayout } from '../hooks/useTouchLayout'
import {
    defineText,
    useText,
} from '../i18n/text'
import './FlashcardTrainer.css'


const text = defineText({
    ru: {
        tapToReveal: 'Касание карточки — показать ответ',
        spaceKey: 'Пробел',
        clickToReveal: 'или клик — показать ответ',
        dontKnow: 'не знаю',
        know: 'знаю',
    },
    en: {
        tapToReveal: 'Tap the card to show the answer',
        spaceKey: 'Space',
        clickToReveal: 'or click to show the answer',
        dontKnow: 'don\'t know',
        know: 'know',
    },
})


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

    const t = useText(text)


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
                            {t.tapToReveal}
                        </span>

                        <span className="flashcard-instruction-action">
                            <span aria-hidden="true">
                                ←
                            </span>
                            {t.dontKnow}
                        </span>

                        <span className="flashcard-instruction-action">
                            {t.know}
                            <span aria-hidden="true">
                                →
                            </span>
                        </span>
                    </>
                ) : (
                    <>
                        <span className="flashcard-instruction-main">
                            <kbd>{t.spaceKey}</kbd>
                            {' '}{t.clickToReveal}
                        </span>

                        <span className="flashcard-instruction-action">
                            <kbd>←</kbd>
                            {t.dontKnow}
                        </span>

                        <span className="flashcard-instruction-action">
                            <kbd>→</kbd>
                            {t.know}
                        </span>
                    </>
                )}
            </div>

            {children}
        </div>
    )
}


export default FlashcardTrainer
