import type {
    SkyChartExerciseEvaluationResult,
} from '../../../features/skycharts/exerciseEvaluation'

type ExerciseResultsProps = {
    checked: boolean
    canCheck: boolean
    generatorOpen: boolean
    evaluation: SkyChartExerciseEvaluationResult | null
    onCheckAll: () => void
    onOpenGenerator: () => void
}

// Кнопка общей проверки и итог по всем заданиям.
function ExerciseResults({
    checked,
    canCheck,
    generatorOpen,
    evaluation,
    onCheckAll,
    onOpenGenerator,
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
                        <div
                            className={[
                                'skychart-global-result-row',
                                taskEvaluation.scorePercent === 100
                                    ? 'skychart-global-result-row--correct'
                                    : '',
                                taskEvaluation.scorePercent === 0
                                    ? 'skychart-global-result-row--incorrect'
                                    : '',
                            ].filter(Boolean).join(' ')}
                            key={taskEvaluation.taskId}
                        >
                            <div>
                                <span>{taskEvaluation.title}</span>
                                <small>
                                    {taskEvaluation.details.join(' · ')}
                                </small>
                            </div>
                            <strong>{taskEvaluation.scorePercent}%</strong>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}

export default ExerciseResults
