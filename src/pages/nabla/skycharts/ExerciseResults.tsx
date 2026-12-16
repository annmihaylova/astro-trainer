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
                    className="button button-secondary"
                    onClick={onOpenGenerator}
                    disabled={generatorOpen}
                >
                    Новая карта и задания
                </button>
            ) : (
                <button
                    type="button"
                    className="button button-primary"
                    onClick={onCheckAll}
                    disabled={!canCheck}
                    title="После проверки ответы нельзя будет изменить"
                >
                    Проверить все ответы
                </button>
            )}

            {evaluation && (
                <div className="skychart-global-result">
                    <strong>
                        Общий результат: {' '}
                        {evaluation.scorePercent}%
                    </strong>

                    {evaluation.tasks.map((taskEvaluation) => (
                        <div
                            className="skychart-global-result-row"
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
