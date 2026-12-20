import { defineText, useText } from '../../../i18n/text'

const text = defineText({
    ru: {
        notSaved: 'Результат пока не сохранён в аккаунт.',
        saving: 'Сохраняем…',
        retry: 'Повторить',
    },
    en: {
        notSaved: 'The result has not been saved to your account yet.',
        saving: 'Saving…',
        retry: 'Try again',
    },
})

type ResultSaveNoticeProps = {
    saveError: string
    isRetrying: boolean
    onRetry: () => void
}

// Видна, только если результат не удалось сохранить в аккаунт.
function ResultSaveNotice({
    saveError,
    isRetrying,
    onRetry,
}: ResultSaveNoticeProps) {
    const t = useText(text)

    if (!saveError) {
        return null
    }

    return (
        <div className="skychart-save-notice" role="status">
            <p>
                {t.notSaved} {saveError}
            </p>
            <button
                type="button"
                className="btn"
                onClick={onRetry}
                disabled={isRetrying}
            >
                {isRetrying ? t.saving : t.retry}
            </button>
        </div>
    )
}

export default ResultSaveNotice
