import type { ReactNode } from 'react'
import { defineText, useText } from '../../i18n/text'
import Dialog from '../Dialog'
import DeckActions from './DeckActions'


const text = defineText({
    ru: {
        title: 'Колода',
    },
    en: {
        title: 'Deck',
    },
})


/*
 * Колода звёзд и Мессье: что в ней, порядок и прогресс.
 */
function DeckDialog({
    queueLength,
    resetTitle,
    resetNote,
    isDisabled,
    onShuffle,
    onReset,
    onClose,
    children,
}: {
    queueLength: number
    resetTitle: string
    resetNote?: string
    isDisabled?: boolean
    onShuffle: () => void
    onReset: () => void
    onClose: () => void
    // выбор колоды
    children?: ReactNode
}) {
    const t = useText(text)

    return (
        <Dialog
            onClose={onClose}
            size="small"
            title={t.title}
        >
            {children}

            <DeckActions
                isDisabled={isDisabled}
                onClose={onClose}
                onReset={onReset}
                onShuffle={onShuffle}
                queueLength={queueLength}
                resetNote={resetNote}
                resetTitle={resetTitle}
            />
        </Dialog>
    )
}


export default DeckDialog
