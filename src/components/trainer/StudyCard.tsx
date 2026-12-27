import { useRef } from 'react'
import type { ReactNode } from 'react'

import { useFlashcardControls } from '../../hooks/useFlashcardControls'
import { useText } from '../../i18n/text'
import AnswerButtons from './AnswerButtons'
import { answerText } from './answerText'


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
    const t = useText(answerText)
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

            <AnswerButtons
                isAnswerVisible={isAnswerVisible}
                onAnswer={controls.answer}
                onReveal={controls.reveal}
            />
        </article>
    )
}


export default StudyCard
