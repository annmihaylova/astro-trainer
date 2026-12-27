import type { ReactNode } from 'react'

import './settings.css'
import './OptionTiles.css'


export type OptionTile<Value extends string> = {
    value: Value
    title: string
    // что получится, если выбрать
    picture: ReactNode
    // когда это выбирать, двумя-тремя словами
    note?: string
}


/*
 * Выбор одного из нескольких видов. Каждый показан картинкой:
 * по названию не понять, что изменится.
 */
function OptionTiles<Value extends string>({
    label,
    options,
    value,
    onChange,
}: {
    label: string
    options: readonly OptionTile<Value>[]
    value: Value | null
    onChange: (value: Value) => void
}) {
    return (
        <section className="settings-section">
            <h3>{label}</h3>

            <div
                aria-label={label}
                className="option-tiles"
                data-count={options.length}
                role="group"
            >
                {options.map((option) => (
                    <button
                        aria-pressed={option.value === value}
                        key={option.value}
                        onClick={() => onChange(option.value)}
                        type="button"
                    >
                        <span className="option-tile-picture">
                            {option.picture}
                        </span>
                        <span>{option.title}</span>
                        {option.note ? <small>{option.note}</small> : null}
                    </button>
                ))}
            </div>
        </section>
    )
}


export default OptionTiles
