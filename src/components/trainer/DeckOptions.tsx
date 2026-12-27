import type { ReactNode } from 'react'


/*
 * Что в колоде: одинаковые кнопки с числом карточек у всех
 * тренажёров. Выбор действует сразу.
 */
function DeckOptions<Value extends string>({
    title,
    action,
    options,
    isOn,
    onToggle,
}: {
    title: string
    // например «Выбрать все»
    action?: ReactNode
    options: readonly { value: Value, label: string, count: number }[]
    isOn: (value: Value) => boolean
    onToggle: (value: Value) => void
}) {
    return (
        <section className="settings-section">
            <div className="deck-options-header">
                <h3>{title}</h3>
                {action}
            </div>

            <div aria-label={title} className="deck-options" role="group">
                {options.map(({ value, label, count }) => (
                    <button
                        aria-pressed={isOn(value)}
                        key={value}
                        onClick={() => onToggle(value)}
                        type="button"
                    >
                        <span>{label}</span>
                        <strong>{count}</strong>
                    </button>
                ))}
            </div>
        </section>
    )
}


export default DeckOptions
