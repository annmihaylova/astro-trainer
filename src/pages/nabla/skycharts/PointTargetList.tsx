import {
    TaskItemCorrection,
    TaskItemMark,
} from '../../../features/skycharts/TaskItemResult'
import type {
    SkyChartTaskItemEvaluation,
} from '../../../features/skycharts/exerciseEvaluation'
import { defineText, useText } from '../../../i18n/text'

const text = defineText({
    ru: {
        absent: 'нет',
        absentButton: 'Нет на карте',
    },
    en: {
        absent: 'absent',
        absentButton: 'Not on the chart',
    },
})

export type PointTarget = {
    id: string
    labels: readonly string[]
    marked: boolean
    absent: boolean
}

type PointTargetListProps = {
    targets: readonly PointTarget[]
    activeTargetId: string | null
    // Итоги проверки по id цели; null — проверки ещё не было.
    results: ReadonlyMap<string, SkyChartTaskItemEvaluation> | null
    onSelect: (targetId: string) => void
    onToggleAbsent: (targetId: string) => void
}

// Список целей с кнопкой «Нет на карте»: опорные точки и объекты Мессье.
function PointTargetList({
    targets,
    activeTargetId,
    results,
    onSelect,
    onToggleAbsent,
}: PointTargetListProps) {
    const t = useText(text)

    return (
        <div className="skychart-target-list">
            {targets.map((target) => {
                const result = results?.get(target.id)

                return (
                    <div
                        className="skychart-target-row"
                        key={target.id}
                    >
                        <button
                            type="button"
                            className={[
                                'skychart-target-button',
                                activeTargetId === target.id
                                    ? 'skychart-target-button--active'
                                    : '',
                            ].filter(Boolean).join(' ')}
                            onClick={() => onSelect(target.id)}
                        >
                            {target.labels.map((label, index) => (
                                <span key={index}>{label}</span>
                            ))}
                            {result ? (
                                <TaskItemMark status={result.status} />
                            ) : (
                                <span className={
                                    target.marked
                                        ? 'skychart-target-status skychart-target-status--marked'
                                        : 'skychart-target-status'
                                }>
                                    {target.marked ? '✓' : target.absent ? t.absent : ''}
                                </span>
                            )}
                        </button>
                        <button
                            type="button"
                            className={
                                target.absent
                                    ? 'btn skychart-absent-button skychart-absent-button--active'
                                    : 'btn skychart-absent-button'
                            }
                            aria-pressed={target.absent}
                            onClick={() => onToggleAbsent(target.id)}
                        >
                            {t.absentButton}
                        </button>
                        <TaskItemCorrection item={result} />
                    </div>
                )
            })}
        </div>
    )
}

export default PointTargetList
