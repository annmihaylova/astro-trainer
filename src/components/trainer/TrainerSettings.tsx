import type { ReactNode } from 'react'
import { defineText, useText } from '../../i18n/text'
import Dialog from '../Dialog'
import DeckActions from './DeckActions'
import '../settings.css'


const text = defineText({
    ru: {
        title: 'Настройки',
    },
    en: {
        title: 'Settings',
    },
})


/*
 * Всё, что меняется в тренажёре, в одном окне: вид карточки,
 * что в колоде и редкие действия в самом низу.
 */
function TrainerSettings({
    onClose,
    children,
    ...actions
}: {
    children: ReactNode
    queueLength: number
    resetTitle: string
    resetNote?: string
    isDisabled?: boolean
    onShuffle: () => void
    onReset: () => void
    onClose: () => void
}) {
    const t = useText(text)

    return (
        <Dialog onClose={onClose} size="small" title={t.title}>
            {children}
            <DeckActions onClose={onClose} {...actions} />
        </Dialog>
    )
}


export default TrainerSettings
