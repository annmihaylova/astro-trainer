import { defineText, useText } from '../i18n/text'
import './LoadError.css'


const text = defineText({
    ru: { retry: 'Повторить' },
    en: { retry: 'Try again' },
})


// Что-то не загрузилось: везде одинаково и сразу с кнопкой.
function LoadError({ message, onRetry = () => window.location.reload() }: {
    message: string
    onRetry?: () => void
}) {
    const t = useText(text)

    return (
        <div className="load-error" role="alert">
            <p>{message}</p>

            <button className="btn" onClick={onRetry} type="button">
                {t.retry}
            </button>
        </div>
    )
}


export default LoadError
