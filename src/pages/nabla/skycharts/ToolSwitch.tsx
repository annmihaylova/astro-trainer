type ToolSwitchProps = {
    eraseMode: boolean
    drawLabel: string
    onDraw: () => void
    onErase: () => void
}

// Переключатель «отметка/рисование — ластик» над списком целей.
function ToolSwitch({
    eraseMode,
    drawLabel,
    onDraw,
    onErase,
}: ToolSwitchProps) {
    return (
        <div className="skychart-tool-switch">
            <button
                type="button"
                className={
                    eraseMode
                        ? 'skychart-tool-button'
                        : 'skychart-tool-button skychart-tool-button--active'
                }
                onClick={onDraw}
            >
                {drawLabel}
            </button>
            <button
                type="button"
                className={
                    eraseMode
                        ? 'skychart-tool-button skychart-tool-button--active'
                        : 'skychart-tool-button'
                }
                onClick={onErase}
            >
                Ластик
            </button>
        </div>
    )
}

export default ToolSwitch
