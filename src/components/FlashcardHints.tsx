import { useTouchLayout } from '../hooks/useTouchLayout'
import {
    defineText,
    useText,
} from '../i18n/text'
import './FlashcardHints.css'


const text = defineText({
    ru: {
        tap: 'Касание',
        spaceKey: 'Пробел',
        reveal: 'показать ответ',
        dontKnow: 'не знаю',
        know: 'знаю',
    },
    en: {
        tap: 'Tap',
        spaceKey: 'Space',
        reveal: 'show answer',
        dontKnow: 'don\'t know',
        know: 'know',
    },
})


/*
 * Подсказка по управлению карточкой, общая
 * для Мессье, звёзд и блица: клавиши
 * на компьютере, свайпы на телефоне.
 */
function FlashcardHints() {
    const isTouchLayout =
        useTouchLayout()

    const t = useText(text)

    const Key = isTouchLayout
        ? 'b'
        : 'kbd'


    return (
        <p className="flashcard-hints">
            <span>
                <Key>
                    {isTouchLayout
                        ? t.tap
                        : t.spaceKey}
                </Key>
                {t.reveal}
            </span>

            <span>
                <Key>←</Key>
                {t.dontKnow}
            </span>

            <span>
                <Key>→</Key>
                {t.know}
            </span>
        </p>
    )
}


export default FlashcardHints
