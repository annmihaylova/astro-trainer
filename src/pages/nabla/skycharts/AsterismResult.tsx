import { useState } from 'react'
import { Check, Flag } from 'lucide-react'

import type { SkyChartComplaint } from '../../../api/skyChartResults'
import type {
    EvaluatedConstellation,
    SkyChartEvaluation,
} from '../../../features/skycharts/evaluateSkyChart'
import {
    TaskItemMark,
} from '../../../features/skycharts/TaskItemResult'
import { defineText, useText } from '../../../i18n/text'
import ComplaintDialog from './ComplaintDialog'

const text = defineText({
    ru: {
        perfect: 'Все созвездия на месте',
        score: (correct: number, total: number) => `Верно ${correct} из ${total}`,
        showReference: 'Привычные фигуры',
        complaintNote: 'Если созвездие нужно было засчитать, '
            + 'нажмите флажок рядом с ним.',
        complain: (name: string) => `${name}: должно быть засчитано`,
        complaintSent: (name: string) => `${name}: отправлено`,
    },
    en: {
        perfect: 'All constellations are in place',
        score: (correct: number, total: number) => `${correct} of ${total} correct`,
        showReference: 'Usual figures',
        complaintNote: 'If a constellation should have counted, '
            + 'press the flag next to it.',
        complain: (name: string) => `${name}: should have counted`,
        complaintSent: (name: string) => `${name}: sent`,
    },
})

type AsterismResultProps = {
    evaluation: SkyChartEvaluation
    showReference: boolean
    onShowReferenceChange: (value: boolean) => void
    // созвездия, о которых уже написали
    sentComplaints: ReadonlySet<string>
    buildComplaint: (
        constellation: EvaluatedConstellation,
    ) => Omit<SkyChartComplaint, 'comment'>
    onComplaintSent: (iau: string) => void
}

function AsterismResult({
    evaluation,
    showReference,
    onShowReferenceChange,
    sentComplaints,
    buildComplaint,
    onComplaintSent,
}: AsterismResultProps) {
    const t = useText(text)
    const [disputed, setDisputed] =
        useState<EvaluatedConstellation | null>(null)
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
                <p className="skychart-complaint-note">{t.complaintNote}</p>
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

                            {constellation.isCorrect ? null
                                : sentComplaints.has(constellation.iau) ? (
                                    <span
                                        aria-label={t.complaintSent(
                                            constellation.name,
                                        )}
                                        className={
                                            'skychart-complaint '
                                            + 'skychart-complaint--sent'
                                        }
                                        role="img"
                                    >
                                        <Check aria-hidden="true" size={16} />
                                    </span>
                                ) : (
                                    <button
                                        aria-label={t.complain(
                                            constellation.name,
                                        )}
                                        className="skychart-complaint"
                                        onClick={() => (
                                            setDisputed(constellation)
                                        )}
                                        title={t.complain(constellation.name)}
                                        type="button"
                                    >
                                        <Flag aria-hidden="true" size={16} />
                                    </button>
                                )}
                        </li>
                    ))}
                </ul>
            )}

            {disputed ? (
                <ComplaintDialog
                    complaint={buildComplaint(disputed)}
                    name={disputed.name}
                    onClose={() => setDisputed(null)}
                    onSent={() => onComplaintSent(disputed.iau)}
                />
            ) : null}
        </div>
    )
}

export default AsterismResult
