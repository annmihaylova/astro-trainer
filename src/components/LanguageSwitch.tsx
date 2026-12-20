import { useState } from 'react'

import {
    setLanguage,
    useLanguage,
} from '../i18n/language'
import type { Language } from '../i18n/language'
import './LanguageSwitch.css'


const OPTIONS: readonly {
    language: Language
    label: string
    name: string
}[] = [
    { language: 'ru', label: 'RU', name: 'Русский' },
    { language: 'en', label: 'EN', name: 'English' },
]


/*
 * Переключатель языка: в шапке и на страницах
 * входа, где шапки нет.
 */
function LanguageSwitch() {
    const language = useLanguage()
    const [isSwitching, setIsSwitching] = useState(false)

    async function handleSelect(next: Language) {
        if (next === language || isSwitching) {
            return
        }

        setIsSwitching(true)

        try {
            await setLanguage(next)
        } catch {
            // Английские тексты не загрузились:
            // язык остаётся прежним.
        } finally {
            setIsSwitching(false)
        }
    }

    return (
        <div
            aria-label={
                language === 'en'
                    ? 'Language'
                    : 'Язык'
            }
            className="language-switch"
            role="group"
        >
            {OPTIONS.map((option) => (
                <button
                    aria-pressed={option.language === language}
                    className={
                        option.language === language
                            ? 'language-switch-option language-switch-option--active'
                            : 'language-switch-option'
                    }
                    disabled={isSwitching}
                    key={option.language}
                    lang={option.language}
                    onClick={() => {
                        void handleSelect(option.language)
                    }}
                    title={option.name}
                    type="button"
                >
                    {option.label}
                </button>
            ))}
        </div>
    )
}


export default LanguageSwitch
