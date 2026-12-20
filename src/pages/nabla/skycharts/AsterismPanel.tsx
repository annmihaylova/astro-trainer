import type {
    SkyChartEvaluation,
} from '../../../features/skycharts/evaluateSkyChart'
import {
    TaskItemMark,
} from '../../../features/skycharts/TaskItemResult'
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
    // Сначала незасчитанные созвездия, внутри — по алфавиту.
    const constellationResults = evaluation
        ? [...evaluation.constellations].sort((first, second) => (
            Number(first.isCorrect) - Number(second.isCorrect)
            || first.name.localeCompare(second.name)
        ))
        : []

    return (
        <div className="skychart-drawing-panel">
            <strong>
                {eraseMode
                    ? 'Нажмите на линию, чтобы стереть её'
                    : hasSelectedStar
                        ? 'Выберите следующую звезду'
                        : 'Выберите первую звезду'}
            </strong>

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
                    className="btn"
                    onClick={onUndo}
                    disabled={lineCount === 0}
                >
                    Отменить
                </button>
                <button
                    type="button"
                    className="btn"
                    onClick={onFinishChain}
                    disabled={!hasSelectedStar}
                >
                    Завершить линию
                </button>
                <button
                    type="button"
                    className="btn"
                    onClick={onReset}
                    disabled={lineCount === 0 && !hasSelectedStar}
                >
                    Очистить всё
                </button>
                <button
                    type="button"
                    className="btn skychart-check-button"
                    onClick={onCheck}
                    disabled={!canCheck}
                    title="После проверки линии нельзя будет изменить"
                >
                    Проверить
                </button>
            </div>

            <p className="skychart-task-note">
                Звёзды почти на одной прямой можно соединять
                напрямую. Допускается одна лишняя ветка, а если
                их больше, созвездие не засчитывается.
            </p>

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

                    {constellationResults.length > 0 && (
                        <ul className="skychart-constellation-results">
                            {constellationResults.map((constellation) => (
                                <li key={constellation.iau}>
                                    <TaskItemMark
                                        status={
                                            constellation.isCorrect
                                                ? 'correct'
                                                : 'incorrect'
                                        }
                                    />
                                    <span>{constellation.name}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            )}
        </div>
    )
}

export default AsterismPanel
