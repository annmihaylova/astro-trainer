import type {
    SkyChartExerciseEvaluationResult,
} from '../../../features/skycharts/exerciseEvaluation'
import { defineText, useText } from '../../../i18n/text'

const text = defineText({
    ru: {
        newChart: 'Новая карта и задания',
        checkTitle: 'После проверки ответы нельзя будет изменить',
        checkAll: 'Проверить все ответы',
        total: 'Общий результат',
        outOf: ' из ',
        note: 'Ошибки отмечены в списке каждого задания и на карте',
    },
    en: {
        newChart: 'New chart and tasks',
        checkTitle: 'After checking, the answers cannot be changed',
        checkAll: 'Check all answers',
        total: 'Overall result',
        outOf: ' of ',
        note: 'Mistakes are marked in each task list and on the chart',
    },
})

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
    const t = useText(text)

    return (
        <div className="skychart-global-check">
            {checked ? (
                <button
                    type="button"
                    className="btn"
                    onClick={onOpenGenerator}
                    disabled={generatorOpen}
                >
                    {t.newChart}
                </button>
            ) : (
                <button
                    type="button"
                    className="btn btn--primary"
                    onClick={onCheckAll}
                    disabled={!canCheck}
                    title={t.checkTitle}
                >
                    {t.checkAll}
                </button>
            )}

            {evaluation && (
                <div className="skychart-global-result">
                    <div className="skychart-global-result-summary">
                        <span>{t.total}</span>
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
                                {t.outOf}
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
                        {t.note}
                    </p>
                </div>
            )}
        </div>
    )
}

export default ExerciseResults
