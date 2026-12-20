import type {
    OrientationAnswer,
} from '../../../features/skycharts/exercise'
import type {
    SkyChartTaskItemEvaluation,
} from '../../../features/skycharts/exerciseEvaluation'
import {
    TaskItemCorrection,
    TaskItemMark,
} from '../../../features/skycharts/TaskItemResult'
import { defineText, useText } from '../../../i18n/text'

const text = defineText({
    ru: {
        title: 'Определите параметры карты',
        latitude: 'Широта, °',
        siderealTime: 'Звёздное время, ч',
    },
    en: {
        title: 'Find the chart parameters',
        latitude: 'Latitude, °',
        siderealTime: 'Sidereal time, h',
    },
})

type OrientationPanelProps = {
    answer: OrientationAnswer
    // Итоги проверки: 'latitude' и 'sidereal-time'; null — проверки не было.
    results: ReadonlyMap<string, SkyChartTaskItemEvaluation> | null
    onChange: (patch: Partial<Omit<OrientationAnswer, 'kind'>>) => void
}

function optionalNumber(value: string) {
    return value === '' ? null : Number(value)
}

// Ответ на вопрос о широте и звёздном времени карты.
function OrientationPanel({
    answer,
    results,
    onChange,
}: OrientationPanelProps) {
    const t = useText(text)
    const latitudeResult = results?.get('latitude')
    const siderealTimeResult = results?.get('sidereal-time')

    return (
        <div className="skychart-task-panel">
            <strong>{t.title}</strong>
            <label className="skychart-field">
                <span className="skychart-field-label">
                    {t.latitude}
                    {latitudeResult && (
                        <TaskItemMark status={latitudeResult.status} />
                    )}
                </span>
                <input
                    type="number"
                    min="-90"
                    max="90"
                    step="0.1"
                    value={answer.latitudeDeg ?? ''}
                    onChange={(event) => onChange({
                        latitudeDeg: optionalNumber(event.target.value),
                    })}
                />
                <TaskItemCorrection item={latitudeResult} />
            </label>
            <label className="skychart-field">
                <span className="skychart-field-label">
                    {t.siderealTime}
                    {siderealTimeResult && (
                        <TaskItemMark status={siderealTimeResult.status} />
                    )}
                </span>
                <input
                    type="number"
                    min="0"
                    max="24"
                    step="0.1"
                    value={answer.siderealTimeHours ?? ''}
                    onChange={(event) => onChange({
                        siderealTimeHours: optionalNumber(event.target.value),
                    })}
                />
                <TaskItemCorrection item={siderealTimeResult} />
            </label>
        </div>
    )
}

export default OrientationPanel
