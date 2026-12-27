/*
 * Что в колоде: одинаковые кнопки с числом карточек у всех
 * тренажёров. Выбор действует сразу.
 */
function DeckOptions<Value extends string>({
    title,
    options,
    isOn,
    onToggle,
}: {
    title: string
    options: readonly { value: Value, label: string, count: number }[]
    isOn: (value: Value) => boolean
    onToggle: (value: Value) => void
}) {
    return (
        <section className="settings-section">
            <h3>{title}</h3>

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
