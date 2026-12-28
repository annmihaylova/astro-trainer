import { useState } from 'react'

import { getAccessToken } from '../../../auth/tokenStorage'
import { ApiError } from '../../../api/client'
import { sendSkyChartComplaint } from '../../../api/skyChartResults'
import type { SkyChartComplaint } from '../../../api/skyChartResults'
import Dialog from '../../../components/Dialog'
import { defineText, useText } from '../../../i18n/text'


const text = defineText({
    ru: {
        note: 'Рисунок этого созвездия придёт авторам сайта на почту.',
        comment: 'Почему его нужно засчитать (необязательно)',
        cancel: 'Отмена',
        send: 'Отправить',
        failed: 'Не удалось отправить. Проверьте интернет.',
    },
    en: {
        note: 'Your drawing of this constellation will be emailed '
            + 'to the site authors.',
        comment: 'Why it should count (optional)',
        cancel: 'Cancel',
        send: 'Send',
        failed: 'Could not send. Check your connection.',
    },
})

const MAX_COMMENT_LENGTH = 1000


// «Это созвездие должно быть засчитано» — письмо авторам сайта.
function ComplaintDialog({ name, complaint, onSent, onClose }: {
    name: string
    complaint: Omit<SkyChartComplaint, 'comment'>
    onSent: () => void
    onClose: () => void
}) {
    const t = useText(text)
    const [comment, setComment] = useState('')
    const [isSending, setIsSending] = useState(false)
    const [error, setError] = useState<string | null>(null)

    async function send() {
        const token = getAccessToken()

        if (!token) {
            setError(t.failed)
            return
        }

        setIsSending(true)
        setError(null)

        try {
            await sendSkyChartComplaint(token, { ...complaint, comment })
            onSent()
            onClose()
        } catch (reason) {
            setError(reason instanceof ApiError ? reason.message : t.failed)
            setIsSending(false)
        }
    }

    return (
        <Dialog
            footer={(
                <>
                    <button className="btn" onClick={onClose} type="button">
                        {t.cancel}
                    </button>

                    <button
                        className="btn btn--primary"
                        disabled={isSending}
                        onClick={() => void send()}
                        type="button"
                    >
                        {t.send}
                    </button>
                </>
            )}
            onClose={onClose}
            size="small"
            title={name}
        >
            <div className="skychart-complaint-form">
                <p>{t.note}</p>

                <label>
                    {t.comment}

                    <textarea
                        maxLength={MAX_COMMENT_LENGTH}
                        onChange={(event) => setComment(event.target.value)}
                        rows={3}
                        value={comment}
                    />
                </label>

                {error ? <p role="alert">{error}</p> : null}
            </div>
        </Dialog>
    )
}


export default ComplaintDialog
