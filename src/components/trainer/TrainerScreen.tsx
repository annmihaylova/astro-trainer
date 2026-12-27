import { useState } from 'react'
import type { ReactNode } from 'react'
import { Layers } from 'lucide-react'

import { defineText, useText } from '../../i18n/text'
import type { SectionKey } from '../../siteSections'
import BarButton from '../BarButton'
import FullScreen from '../FullScreen'
import type { Difficulty } from '../FullScreen'


const text = defineText({
    ru: {
        deck: 'Колода',
        learned: 'Выучено',
        count: (learned: number, total: number) => `${learned} из ${total}`,
        allLearned: 'Всё выучено',
        saveError: 'Ответы не сохраняются.',
    },
    en: {
        deck: 'Deck',
        learned: 'Learned',
        count: (learned: number, total: number) => `${learned} of ${total}`,
        allLearned: 'All learned',
        saveError: 'Your answers are not being saved.',
    },
})


type TrainerScreenProps = {
    section: SectionKey
    title: string
    difficulty: Difficulty
    learned: number
    total: number
    queueLength: number
    saveError: string
    // false, пока колода не загружена: выбирать ещё нечего
    isReady: boolean
    renderDeck: (close: () => void) => ReactNode
    children: ReactNode
}


/*
 * Тренажёр на весь экран: карточка от края до края,
 * сверху название с прогрессом, сложность и колода.
 */
function TrainerScreen({
    section,
    title,
    difficulty,
    learned,
    total,
    queueLength,
    saveError,
    isReady,
    renderDeck,
    children,
}: TrainerScreenProps) {
    const t = useText(text)
    const [isDeckOpen, setIsDeckOpen] = useState(false)

    return (
        <FullScreen
            difficulty={isReady ? difficulty : undefined}
            note={isReady && total > 0 ? (
                <span className="trainer-progress">
                    <span className="visually-hidden">{t.learned}</span>

                    <span aria-hidden="true" className="trainer-progress-bar">
                        <span style={{ width: `${learned / total * 100}%` }} />
                    </span>

                    {queueLength === 0
                        ? t.allLearned
                        : t.count(learned, total)}
                </span>
            ) : null}
            section={section}
            title={title}
            tools={isReady ? (
                <BarButton
                    icon={Layers}
                    label={t.deck}
                    isLabelled
                    onClick={() => setIsDeckOpen(true)}
                    opensDialog
                />
            ) : null}
        >
            {children}

            {saveError ? (
                <p className="trainer-error" role="alert">
                    {t.saveError}
                    {' '}
                    {saveError}
                </p>
            ) : null}

            {isDeckOpen
                ? renderDeck(() => setIsDeckOpen(false))
                : null}
        </FullScreen>
    )
}


export default TrainerScreen
