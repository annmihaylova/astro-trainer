import type {
    SkyChartEvaluation,
} from '../../../features/skycharts/evaluateSkyChart'
import {
    TaskItemMark,
} from '../../../features/skycharts/TaskItemResult'
import { defineText, useText } from '../../../i18n/text'

const text = defineText({
    ru: {
        perfect: 'Все созвездия на месте',
        score: (correct: number, total: number) => `Верно ${correct} из ${total}`,
        showReference: 'Привычные фигуры',
    },
    en: {
        perfect: 'All constellations are in place',
        score: (correct: number, total: number) => `${correct} of ${total} correct`,
        showReference: 'Usual figures',
    },
})

type AsterismResultProps = {
    evaluation: SkyChartEvaluation
    showReference: boolean
    onShowReferenceChange: (value: boolean) => void
}

function AsterismResult({
    evaluation,
    showReference,
    onShowReferenceChange,
}: AsterismResultProps) {
    const t = useText(text)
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
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}

export default AsterismResult
