import type {
    SkyChartEvaluation,
} from '../../../features/skycharts/evaluateSkyChart'
import {
    TaskItemMark,
} from '../../../features/skycharts/TaskItemResult'
import { defineText, useText } from '../../../i18n/text'
import ToolSwitch from './ToolSwitch'

const text = defineText({
    ru: {
        eraseHint: 'Нажмите на линию, чтобы стереть её',
        nextStar: 'Выберите следующую звезду',
        firstStar: 'Выберите первую звезду',
        draw: 'Рисование',
        continuous: 'Непрерывная линия',
        undo: 'Отменить',
        finishLine: 'Завершить линию',
        clearAll: 'Очистить всё',
        checkTitle: 'После проверки линии нельзя будет изменить',
        check: 'Проверить',
        note: 'Звёзды почти на одной прямой можно соединять напрямую. Допускается одна лишняя ветка, а если их больше, созвездие не засчитывается.',
        perfect: 'Все видимые созвездия распознаны',
        score: (percent: number) => `Оценка: ${percent}%`,
        correct: 'Правильных созвездий:',
        incorrect: 'Неправильных:',
        extraLines: 'Лишних линий:',
        missingLines: 'Не дорисовано:',
    },
    en: {
        eraseHint: 'Click a line to erase it',
        nextStar: 'Choose the next star',
        firstStar: 'Choose the first star',
        draw: 'Draw',
        continuous: 'Continuous line',
        undo: 'Undo',
        finishLine: 'Finish line',
        clearAll: 'Clear all',
        checkTitle: 'After checking, the lines cannot be changed',
        check: 'Check',
        note: 'Stars that lie almost in a straight line can be joined directly. One extra branch is allowed; with more, the constellation is not counted.',
        perfect: 'All visible constellations recognized',
        score: (percent: number) => `Score: ${percent}%`,
        correct: 'Correct constellations:',
        incorrect: 'Incorrect:',
        extraLines: 'Extra lines:',
        missingLines: 'Missing lines:',
    },
})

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
    const t = useText(text)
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
                    ? t.eraseHint
                    : hasSelectedStar
                        ? t.nextStar
                        : t.firstStar}
            </strong>

            <ToolSwitch
                eraseMode={eraseMode}
                drawLabel={t.draw}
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
                <span>{t.continuous}</span>
            </label>

            <div className="skychart-drawing-actions">
                <button
                    type="button"
                    className="btn"
                    onClick={onUndo}
                    disabled={lineCount === 0}
                >
                    {t.undo}
                </button>
                <button
                    type="button"
                    className="btn"
                    onClick={onFinishChain}
                    disabled={!hasSelectedStar}
                >
                    {t.finishLine}
                </button>
                <button
                    type="button"
                    className="btn"
                    onClick={onReset}
                    disabled={lineCount === 0 && !hasSelectedStar}
                >
                    {t.clearAll}
                </button>
                <button
                    type="button"
                    className="btn skychart-check-button"
                    onClick={onCheck}
                    disabled={!canCheck}
                    title={t.checkTitle}
                >
                    {t.check}
                </button>
            </div>

            <p className="skychart-task-note">
                {t.note}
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
                            ? t.perfect
                            : t.score(evaluation.scorePercent)}
                    </strong>
                    <span>
                        {t.correct} {' '}
                        {evaluation.correctConstellationCount}
                        {' / '}
                        {evaluation.checkedConstellationCount}
                    </span>
                    <span>
                        {t.incorrect} {evaluation.incorrectConstellationCount}
                    </span>
                    <span>
                        {t.extraLines} {evaluation.extraLineCount}
                    </span>
                    <span>
                        {t.missingLines} {evaluation.missingLineCount}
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
