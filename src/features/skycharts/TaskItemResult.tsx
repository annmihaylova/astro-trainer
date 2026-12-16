import { Check, X } from 'lucide-react'
import type {
    SkyChartMarkerEvaluationStatus,
    SkyChartTaskItemEvaluation,
} from './exerciseEvaluation'


const STATUS_LABELS: Readonly<Record<
    SkyChartMarkerEvaluationStatus,
    string
>> = {
    correct: 'Верно',
    partial: 'Частично верно',
    incorrect: 'Неверно',
}


// Маленькая отметка итога у строки списка: ✓, ½ или ✗.
export function TaskItemMark({
    status,
}: {
    status: SkyChartMarkerEvaluationStatus
}) {
    return (
        <span
            className={`skychart-item-mark skychart-item-mark--${status}`}
            title={STATUS_LABELS[status]}
            aria-label={STATUS_LABELS[status]}
            role="img"
        >
            {status === 'correct' ? (
                <Check size={14} strokeWidth={2.25} aria-hidden="true" />
            ) : status === 'incorrect' ? (
                <X size={14} strokeWidth={2.25} aria-hidden="true" />
            ) : (
                '½'
            )}
        </span>
    )
}


// Короткая строка с правильным ответом под неверной строкой.
export function TaskItemCorrection({
    item,
}: {
    item: SkyChartTaskItemEvaluation | undefined
}) {
    if (!item?.correctText) {
        return null
    }

    return (
        <small className="skychart-item-correction">
            Правильно: {item.correctText}
        </small>
    )
}
