import type { ReactNode } from 'react'
import { Check } from 'lucide-react'

import LevelBars from './LevelBars'


export type LevelOption<Value extends string> = {
    value: Value
    // 1–3 полоски, 0 — каждый раз разная
    level: number
    title: string
    // картинка вместо пояснения
    preview?: ReactNode
}


// Список уровней сложности, выбран всегда один.
function LevelOptions<Value extends string>({
    label,
    options,
    value,
    onChange,
}: {
    label: string
    options: readonly LevelOption<Value>[]
    value: Value | null
    onChange: (value: Value) => void
}) {
    return (
        <div
            aria-label={label}
            className="settings-options level-options"
            role="group"
        >
            {options.map((option) => (
                <button
                    aria-pressed={option.value === value}
                    key={option.value}
                    onClick={() => onChange(option.value)}
                    type="button"
                >
                    {option.preview}
                    <LevelBars level={option.level} />
                    <span>{option.title}</span>

                    {option.value === value ? (
                        <Check aria-hidden="true" size={18} />
                    ) : null}
                </button>
            ))}
        </div>
    )
}


export default LevelOptions
