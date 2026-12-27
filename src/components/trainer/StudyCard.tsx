import { useRef } from 'react'
import type { ReactNode } from 'react'

import { useFlashcardControls } from '../../hooks/useFlashcardControls'
import { defineText, useText } from '../../i18n/text'


const text = defineText({
    ru: {
        showAnswer: 'Показать ответ',
        spaceKey: 'Пробел',
        dontKnow: 'Не знаю',
        know: 'Знаю',
    },
    en: {
        showAnswer: 'Show answer',
        spaceKey: 'Space',
        dontKnow: 'I don\'t know',
        know: 'I know',
    },
})


type StudyCardProps = {
    question: ReactNode
    answer: ReactNode
    isAnswerVisible: boolean
    /*
     * Фон на всю карточку. Остаётся на месте, когда вопрос
     * сменяется ответом. Вместе с ним задаётся цветовая схема.
     */
    backdrop?: ReactNode
    scheme?: 'light' | 'dark'
    // например, пока открыт выбор колоды
    isPaused?: boolean
    onReveal: () => void
    onAnswer: (knowsAnswer: boolean) => void
}


/*
 * Карточка тренажёра: вопрос или ответ сверху,
 * кнопки всегда на одном месте внизу.
 * Клик, клавиши и свайпы — в useFlashcardControls.
 */
function StudyCard({
    question,
    answer,
    isAnswerVisible,
    backdrop,
    scheme,
    isPaused = false,
    onReveal,
    onAnswer,
}: StudyCardProps) {
    const t = useText(text)
    const cardRef = useRef<HTMLElement | null>(null)

    const controls = useFlashcardControls({
        cardRef,
        cardClassName: backdrop
            ? 'study-card study-card--sky'
            : 'study-card',
        classPrefix: 'study',
        canReveal: !isPaused && !isAnswerVisible,
        canAnswer: !isPaused && isAnswerVisible,
        onReveal,
        onAnswer,
        animateSwipeCommit: true,
    })

    return (
        <article
            aria-live="polite"
            data-know={t.know}
            data-scheme={scheme}
            data-unknown={t.dontKnow}
            ref={cardRef}
            {...controls.cardProps}
        >
            {backdrop}

            <div
                className={
                    isAnswerVisible
                        ? 'study-body study-body--answer'
                        : 'study-body study-body--question'
                }
            >
                {isAnswerVisible ? answer : question}
            </div>

            <div className="study-actions">
                {isAnswerVisible ? (
                    <>
                        <button
                            className="btn btn--danger"
                            key="unknown"
                            onClick={() => controls.answer(false)}
                            type="button"
                        >
                            <kbd aria-hidden="true">←</kbd>
                            {t.dontKnow}
                        </button>

                        <button
                            className="btn btn--success"
                            key="know"
                            onClick={() => controls.answer(true)}
                            type="button"
                        >
                            {t.know}
                            <kbd aria-hidden="true">→</kbd>
                        </button>
                    </>
                ) : (
                    <button
                        className="btn btn--primary"
                        key="reveal"
                        onClick={controls.reveal}
                        type="button"
                    >
                        {t.showAnswer}
                        <kbd aria-hidden="true">{t.spaceKey}</kbd>
                    </button>
                )}
            </div>
        </article>
    )
}


export default StudyCard
