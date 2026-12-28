import { Check } from 'lucide-react'

import type {
    SkyChartEvaluation,
} from '../../../features/skycharts/evaluateSkyChart'
import {
    TaskItemMark,
} from '../../../features/skycharts/TaskItemResult'
import { useMediaQuery } from '../../../hooks/useMediaQuery'
import { defineText, useText } from '../../../i18n/text'

const text = defineText({
    ru: {
        perfect: 'Все созвездия на месте',
        score: (correct: number, total: number) => `Верно ${correct} из ${total}`,
        showReference: 'Привычные фигуры',
        mouseNote: 'Если созвездие нужно было засчитать, нажмите '
            + 'на него на карте правой кнопкой мыши.',
        touchNote: 'Если созвездие нужно было засчитать, '
            + 'задержите на нём палец на карте.',
        complaintSent: 'отправлено авторам',
    },
    en: {
        perfect: 'All constellations are in place',
        score: (correct: number, total: number) => `${correct} of ${total} correct`,
        showReference: 'Usual figures',
        mouseNote: 'If a constellation should have counted, '
            + 'right-click it on the chart.',
        touchNote: 'If a constellation should have counted, '
            + 'touch and hold it on the chart.',
        complaintSent: 'sent to the authors',
    },
})

type AsterismResultProps = {
    evaluation: SkyChartEvaluation
    showReference: boolean
    onShowReferenceChange: (value: boolean) => void
    // созвездия, о которых уже написали
    sentComplaints: ReadonlySet<string>
}

function AsterismResult({
    evaluation,
    showReference,
    onShowReferenceChange,
    sentComplaints,
}: AsterismResultProps) {
    const t = useText(text)
    const hasMouse = useMediaQuery('(hover: hover)')
    // Сначала незасчитанные созвездия, внутри — по алфавиту.
    const constellations = [...evaluation.constellations].sort(
        (first, second) => (
            Number(first.isCorrect) - Number(second.isCorrect)
            || first.name.localeCompare(second.name)
        ),
    )

    return (
        <div className="skychart-task-panel">
            <strong>
                {evaluation.isPerfect
                    ? t.perfect
                    : t.score(
                        evaluation.correctConstellationCount,
                        evaluation.checkedConstellationCount,
                    )}
            </strong>

            <label className="skychart-check-option">
                <input
                    type="checkbox"
                    checked={showReference}
                    onChange={(event) => onShowReferenceChange(
                        event.target.checked,
                    )}
                />
                <span>{t.showReference}</span>
            </label>

            {evaluation.incorrectConstellationCount > 0 && (
                <p className="skychart-complaint-note">
                    {hasMouse ? t.mouseNote : t.touchNote}
                </p>
            )}

            {constellations.length > 0 && (
                <ul className="skychart-constellation-results">
                    {constellations.map((constellation) => (
                        <li key={constellation.iau}>
                            <TaskItemMark
                                status={
                                    constellation.isCorrect
                                        ? 'correct'
                                        : 'incorrect'
                                }
                            />
                            <span>{constellation.name}</span>

                            {sentComplaints.has(constellation.iau) ? (
                                <span
                                    aria-label={t.complaintSent}
                                    className="skychart-complaint-sent"
                                    role="img"
                                    title={t.complaintSent}
                                >
                                    <Check aria-hidden="true" size={16} />
                                </span>
                            ) : null}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}

export default AsterismResult
