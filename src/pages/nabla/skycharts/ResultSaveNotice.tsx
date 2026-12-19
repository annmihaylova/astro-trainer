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
    if (!saveError) {
        return null
    }

    return (
        <div className="skychart-save-notice" role="status">
            <p>
                Результат пока не сохранён в аккаунт. {saveError}
            </p>
            <button
                type="button"
                className="btn"
                onClick={onRetry}
                disabled={isRetrying}
            >
                {isRetrying ? 'Сохраняем…' : 'Повторить'}
            </button>
        </div>
    )
}

export default ResultSaveNotice
