import type {
    SkyChartExerciseEvaluationResult,
} from '../../../features/skycharts/exerciseEvaluation'

type ExerciseResultsProps = {
    checked: boolean
    canCheck: boolean
    generatorOpen: boolean
    evaluation: SkyChartExerciseEvaluationResult | null
    activeTaskId: string | null
    onCheckAll: () => void
    onOpenGenerator: () => void
    onSelectTask: (taskId: string) => void
}

// Баллы с половинками: 8, 2.5.
function formatScore(value: number) {
    return String(Math.round(value * 100) / 100)
}

// Кнопка общей проверки и короткий итог по заданиям.
// Подробности (что именно неверно) — в списке каждого задания.
function ExerciseResults({
    checked,
    canCheck,
    generatorOpen,
    evaluation,
    activeTaskId,
    onCheckAll,
    onOpenGenerator,
    onSelectTask,
}: ExerciseResultsProps) {
    return (
        <div className="skychart-global-check">
            {checked ? (
                <button
                    type="button"
                    className="btn"
                    onClick={onOpenGenerator}
                    disabled={generatorOpen}
                >
                    Новая карта и задания
                </button>
            ) : (
                <button
                    type="button"
                    className="btn btn--primary"
                    onClick={onCheckAll}
                    disabled={!canCheck}
                    title="После проверки ответы нельзя будет изменить"
                >
                    Проверить все ответы
                </button>
            )}

            {evaluation && (
                <div className="skychart-global-result">
                    <div className="skychart-global-result-summary">
                        <span>Общий результат</span>
                        <strong>{evaluation.scorePercent}%</strong>
                    </div>

                    {evaluation.tasks.map((taskEvaluation) => (
                        <button
                            type="button"
                            className={[
                                'skychart-global-result-row',
                                taskEvaluation.taskId === activeTaskId
                                    ? 'skychart-global-result-row--active'
                                    : '',
                                taskEvaluation.scorePercent === 100
                                    ? 'skychart-global-result-row--correct'
                                    : '',
                                taskEvaluation.scorePercent === 0
                                    ? 'skychart-global-result-row--incorrect'
                                    : '',
                            ].filter(Boolean).join(' ')}
                            key={taskEvaluation.taskId}
                            aria-current={
                                taskEvaluation.taskId === activeTaskId
                                    ? 'true'
                                    : undefined
                            }
                            onClick={() => onSelectTask(taskEvaluation.taskId)}
                        >
                            <span className="skychart-global-result-title">
                                {taskEvaluation.title}
                            </span>
                            <span className="skychart-global-result-score">
                                {formatScore(taskEvaluation.earnedScore)}
                                {' из '}
                                {formatScore(taskEvaluation.maxScore)}
                            </span>
                            <span
                                className="skychart-global-result-bar"
                                aria-hidden="true"
                            >
                                <span
                                    style={{
                                        width: `${taskEvaluation.scorePercent}%`,
                                    }}
                                />
                            </span>
                            <strong>{taskEvaluation.scorePercent}%</strong>
                        </button>
                    ))}

                    <p className="skychart-global-result-note">
                        Ошибки отмечены в списке каждого задания и на карте
                    </p>
                </div>
            )}
        </div>
    )
}

export default ExerciseResults
