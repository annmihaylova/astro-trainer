import { Eraser, Pencil, Trash2, Undo2 } from 'lucide-react'

import { defineText, useText } from '../../../i18n/text'

const text = defineText({
    ru: {
        label: 'Инструменты',
        draw: 'Рисование',
        eraser: 'Ластик',
        clear: 'Стереть все линии',
        undo: 'Отменить последнее действие',
    },
    en: {
        label: 'Tools',
        draw: 'Draw',
        eraser: 'Eraser',
        clear: 'Erase all lines',
        undo: 'Undo the last action',
    },
})

type ChartToolsProps = {
    // карандаш и ластик есть только у астеризмов
    drawing?: {
        eraseMode: boolean
        onEraseModeChange: (eraseMode: boolean) => void
        canClear: boolean
        onClear: () => void
    }
    onUndo: () => void
    canUndo: boolean
}

// Инструменты активного задания, стоят у самой карты.
function ChartTools({ drawing, onUndo, canUndo }: ChartToolsProps) {
    const t = useText(text)

    return (
        <div
            aria-label={t.label}
            className="sky-chart-tool-group sky-chart-task-tools"
            role="group"
        >
            {drawing ? (
                <>
                    <button
                        aria-label={t.draw}
                        aria-pressed={!drawing.eraseMode}
                        className="sky-chart-tool"
                        onClick={() => drawing.onEraseModeChange(false)}
                        title={t.draw}
                        type="button"
                    >
                        <Pencil aria-hidden="true" size={18} />
                    </button>

                    <button
                        aria-label={t.eraser}
                        aria-pressed={drawing.eraseMode}
                        className="sky-chart-tool"
                        onClick={() => drawing.onEraseModeChange(true)}
                        title={t.eraser}
                        type="button"
                    >
                        <Eraser aria-hidden="true" size={18} />
                    </button>

                    <button
                        aria-label={t.clear}
                        className="sky-chart-tool"
                        disabled={!drawing.canClear}
                        onClick={drawing.onClear}
                        title={t.clear}
                        type="button"
                    >
                        <Trash2 aria-hidden="true" size={18} />
                    </button>
                </>
            ) : null}

            <button
                aria-label={t.undo}
                className="sky-chart-tool"
                disabled={!canUndo}
                onClick={onUndo}
                title={t.undo}
                type="button"
            >
                <Undo2 aria-hidden="true" size={18} />
            </button>
        </div>
    )
}

export default ChartTools
