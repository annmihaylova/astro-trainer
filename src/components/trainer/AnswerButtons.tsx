import { useText } from '../../i18n/text'
import { answerText } from './answerText'


// Кнопки под карточкой: сначала «Показать ответ», потом оценка.
function AnswerButtons({
    isAnswerVisible,
    onReveal,
    onAnswer,
}: {
    isAnswerVisible: boolean
    onReveal: () => void
    onAnswer: (knowsAnswer: boolean) => void
}) {
    const t = useText(answerText)

    return (
        <div className="study-actions">
            {isAnswerVisible ? (
                <>
                    <button
                        className="btn btn--danger"
                        key="unknown"
                        onClick={() => onAnswer(false)}
                        type="button"
                    >
                        {t.dontKnow}
                        <kbd aria-hidden="true">1</kbd>
                    </button>

                    <button
                        className="btn btn--success"
                        key="know"
                        onClick={() => onAnswer(true)}
                        type="button"
                    >
                        {t.know}
                        <kbd aria-hidden="true">2</kbd>
                    </button>
                </>
            ) : (
                <button
                    className="btn btn--primary"
                    key="reveal"
                    onClick={onReveal}
                    type="button"
                >
                    {t.showAnswer}
                    <kbd aria-hidden="true">{t.spaceKey}</kbd>
                </button>
            )}
        </div>
    )
}


export default AnswerButtons
