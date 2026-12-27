import { useState } from 'react'
import type { ReactNode } from 'react'
import { SlidersHorizontal } from 'lucide-react'

import { defineText, useText } from '../../i18n/text'
import type { SectionKey } from '../../siteSections'
import BarButton from '../BarButton'
import FullScreen from '../FullScreen'


const text = defineText({
    ru: {
        settings: 'Настройки',
        learned: 'Выучено',
        count: (learned: number, total: number) => `${learned} из ${total}`,
        allLearned: 'Всё выучено',
        saveError: 'Ответы не сохраняются.',
    },
    en: {
        settings: 'Settings',
        learned: 'Learned',
        count: (learned: number, total: number) => `${learned} of ${total}`,
        allLearned: 'All learned',
        saveError: 'Your answers are not being saved.',
    },
})


type TrainerScreenProps = {
    section: SectionKey
    title: string
    learned: number
    total: number
    queueLength: number
    saveError: string
    // false, пока колода не загружена: выбирать ещё нечего
    isReady: boolean
    renderSettings: (close: () => void) => ReactNode
    children: ReactNode
}


/*
 * Тренажёр на весь экран: карточка от края до края,
 * сверху название с прогрессом и настройки.
 */
function TrainerScreen({
    section,
    title,
    learned,
    total,
    queueLength,
    saveError,
    isReady,
    renderSettings,
    children,
}: TrainerScreenProps) {
    const t = useText(text)
    const [isSettingsOpen, setIsSettingsOpen] = useState(false)

    return (
        <FullScreen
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
                    icon={SlidersHorizontal}
                    label={t.settings}
                    isLabelled
                    onClick={() => setIsSettingsOpen(true)}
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

            {isSettingsOpen
                ? renderSettings(() => setIsSettingsOpen(false))
                : null}
        </FullScreen>
    )
}


export default TrainerScreen
