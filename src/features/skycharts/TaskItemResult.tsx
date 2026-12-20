import { Check, X } from 'lucide-react'
import { defineText, useText } from '../../i18n/text'
import type {
    SkyChartMarkerEvaluationStatus,
    SkyChartTaskItemEvaluation,
} from './exerciseEvaluation'


const text = defineText<{
    statuses: Readonly<Record<SkyChartMarkerEvaluationStatus, string>>
    correctAnswer: string
}>({
    ru: {
        statuses: {
            correct: 'Верно',
            partial: 'Частично верно',
            incorrect: 'Неверно',
        },
        correctAnswer: 'Правильно:',
    },
    en: {
        statuses: {
            correct: 'Correct',
            partial: 'Partly correct',
            incorrect: 'Incorrect',
        },
        correctAnswer: 'Correct answer:',
    },
})


// Маленькая отметка итога у строки списка: ✓, ½ или ✗.
export function TaskItemMark({
    status,
}: {
    status: SkyChartMarkerEvaluationStatus
}) {
    const t = useText(text)

    return (
        <span
            className={`skychart-item-mark skychart-item-mark--${status}`}
            title={t.statuses[status]}
            aria-label={t.statuses[status]}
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
    const t = useText(text)

    if (!item?.correctText) {
        return null
    }

    return (
        <small className="skychart-item-correction">
            {t.correctAnswer} {item.correctText}
        </small>
    )
}
