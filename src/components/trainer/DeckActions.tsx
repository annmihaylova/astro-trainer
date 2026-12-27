import { useState } from 'react'

import { defineText, useText } from '../../i18n/text'
import ConfirmDialog from '../ConfirmDialog'


const text = defineText({
    ru: {
        shuffle: 'Перемешать',
        reset: 'Сбросить прогресс',
        confirm: 'Сбросить',
    },
    en: {
        shuffle: 'Shuffle',
        reset: 'Reset progress',
        confirm: 'Reset',
    },
})


/*
 * Редкие действия с колодой, внизу её окна.
 */
function DeckActions({
    queueLength,
    resetTitle,
    resetNote,
    isDisabled = false,
    onShuffle,
    onReset,
    onClose,
}: {
    queueLength: number
    // вопрос перед сбросом
    resetTitle: string
    resetNote?: string
    // колода ещё загружается или выбрана, но не начата
    isDisabled?: boolean
    onShuffle: () => void
    onReset: () => void
    onClose: () => void
}) {
    const t = useText(text)
    const [isAsking, setIsAsking] = useState(false)

    function run(action: () => void) {
        onClose()
        action()
    }

    return (
        <section className="settings-section">
            <div className="settings-buttons">
                <button
                    className="btn"
                    disabled={isDisabled || queueLength === 0}
                    onClick={() => run(onShuffle)}
                    type="button"
                >
                    {t.shuffle}
                </button>

                <button
                    className="btn btn--danger"
                    disabled={isDisabled}
                    onClick={() => setIsAsking(true)}
                    type="button"
                >
                    {t.reset}
                </button>
            </div>

            {isAsking ? (
                <ConfirmDialog
                    action={t.confirm}
                    isDanger
                    note={resetNote}
                    onClose={() => setIsAsking(false)}
                    onConfirm={() => run(onReset)}
                    title={resetTitle}
                />
            ) : null}
        </section>
    )
}


export default DeckActions
