import { defineText, useText } from '../i18n/text'
import Dialog from './Dialog'


const text = defineText({
    ru: { cancel: 'Отмена' },
    en: { cancel: 'Cancel' },
})


export type Question = {
    title: string
    // что пропадёт
    note?: string
    action: string
    isDanger?: boolean
}


/*
 * Вопрос перед тем, что нельзя вернуть. Не window.confirm:
 * он выводит браузер из полного экрана.
 */
function ConfirmDialog({
    title,
    note,
    action,
    isDanger = false,
    onConfirm,
    onClose,
}: Question & {
    onConfirm: () => void
    onClose: () => void
}) {
    const t = useText(text)

    return (
        <Dialog
            footer={(
                <>
                    <button className="btn" onClick={onClose} type="button">
                        {t.cancel}
                    </button>

                    <button
                        className={isDanger
                            ? 'btn btn--danger'
                            : 'btn btn--primary'}
                        onClick={() => {
                            onClose()
                            onConfirm()
                        }}
                        type="button"
                    >
                        {action}
                    </button>
                </>
            )}
            onClose={onClose}
            size="small"
            title={title}
        >
            {note}
        </Dialog>
    )
}


export default ConfirmDialog
