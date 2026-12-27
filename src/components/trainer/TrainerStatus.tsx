import { defineText, useText } from '../../i18n/text'
import TrainerNotice from './TrainerNotice'


const text = defineText({
    ru: {
        loading: 'Загрузка…',
        failed: 'Карточки не загрузились',
        retry: 'Повторить',
    },
    en: {
        loading: 'Loading…',
        failed: 'The cards did not load',
        retry: 'Try again',
    },
})


/*
 * Состояние до первой карточки:
 * загрузка или ошибка загрузки.
 */
function TrainerStatus({
    error,
}: {
    error: string
}) {
    const t = useText(text)

    if (!error) {
        return (
            <TrainerNotice>
                <p>{t.loading}</p>
            </TrainerNotice>
        )
    }

    return (
        <TrainerNotice>
            <h2>{t.failed}</h2>

            <p>{error}</p>

            <button
                className="btn"
                onClick={() => window.location.reload()}
                type="button"
            >
                {t.retry}
            </button>
        </TrainerNotice>
    )
}


export default TrainerStatus
