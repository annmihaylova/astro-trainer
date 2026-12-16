import type {
    SkyChartEvaluation,
} from '../../../features/skycharts/evaluateSkyChart'
import ToolSwitch from './ToolSwitch'

type AsterismPanelProps = {
    eraseMode: boolean
    hasSelectedStar: boolean
    lineCount: number
    continuousDrawing: boolean
    canCheck: boolean
    evaluation: SkyChartEvaluation | null
    onDraw: () => void
    onErase: () => void
    onContinuousDrawingChange: (value: boolean) => void
    onUndo: () => void
    onFinishChain: () => void
    onReset: () => void
    onCheck: () => void
}

// Панель рисования линий созвездий и результат их проверки.
function AsterismPanel({
    eraseMode,
    hasSelectedStar,
    lineCount,
    continuousDrawing,
    canCheck,
    evaluation,
    onDraw,
    onErase,
    onContinuousDrawingChange,
    onUndo,
    onFinishChain,
    onReset,
    onCheck,
}: AsterismPanelProps) {
    return (
        <div className="skychart-drawing-panel">
            <div>
                <span className="skychart-drawing-label">
                    Линии созвездий
                </span>
                <strong>
                    {eraseMode
                        ? 'Нажмите на линию, чтобы стереть её'
                        : hasSelectedStar
                            ? 'Выберите следующую звезду'
                            : 'Выберите первую звезду'}
                </strong>
            </div>

            <ToolSwitch
                eraseMode={eraseMode}
                drawLabel="Рисование"
                onDraw={onDraw}
                onErase={onErase}
            />

            <label className="skychart-chain-toggle">
                <input
                    type="checkbox"
                    checked={continuousDrawing}
                    onChange={(event) => onContinuousDrawingChange(
                        event.target.checked,
                    )}
                />
                <span>Непрерывная линия</span>
            </label>

            <div className="skychart-drawing-actions">
                <button
                    type="button"
                    onClick={onUndo}
                    disabled={lineCount === 0}
                >
                    Отменить
                </button>
                <button
                    type="button"
                    onClick={onFinishChain}
                    disabled={!hasSelectedStar}
                >
                    Завершить линию
                </button>
                <button
                    type="button"
                    onClick={onReset}
                    disabled={lineCount === 0 && !hasSelectedStar}
                >
                    Очистить всё
                </button>
                <button
                    type="button"
                    className="skychart-check-button"
                    onClick={onCheck}
                    disabled={!canCheck}
                    title="После проверки линии нельзя будет изменить"
                >
                    Проверить
                </button>
            </div>

            {evaluation && (
                <div className={[
                    'skychart-evaluation',
                    evaluation.isPerfect
                        ? 'skychart-evaluation--perfect'
                        : '',
                ].filter(Boolean).join(' ')}>
                    <strong>
                        {evaluation.isPerfect
                            ? 'Все видимые созвездия распознаны'
                            : `Оценка: ${evaluation.scorePercent}%`}
                    </strong>
                    <span>
                        Правильных созвездий: {' '}
                        {evaluation.correctConstellationCount}
                        {' / '}
                        {evaluation.checkedConstellationCount}
                    </span>
                    <span>
                        Неправильных: {evaluation.incorrectConstellationCount}
                    </span>
                    <span>
                        Лишних линий: {evaluation.extraLineCount}
                    </span>
                    <span>
                        Не дорисовано: {evaluation.missingLineCount}
                    </span>
                </div>
            )}
        </div>
    )
}

export default AsterismPanel
