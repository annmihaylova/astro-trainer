import type {
    OrientationAnswer,
} from '../../../features/skycharts/exercise'

type OrientationPanelProps = {
    answer: OrientationAnswer
    onChange: (patch: Partial<Omit<OrientationAnswer, 'kind'>>) => void
}

function optionalNumber(value: string) {
    return value === '' ? null : Number(value)
}

// Ответ на вопрос о широте и звёздном времени карты.
function OrientationPanel({
    answer,
    onChange,
}: OrientationPanelProps) {
    return (
        <div className="skychart-task-panel">
            <strong>Определите параметры карты</strong>
            <label className="skychart-field">
                <span>Широта, °</span>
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
            </label>
            <label className="skychart-field">
                <span>Звёздное время, ч</span>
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
            </label>
        </div>
    )
}

export default OrientationPanel
