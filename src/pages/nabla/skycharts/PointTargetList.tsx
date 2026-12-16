export type PointTarget = {
    id: string
    labels: readonly string[]
    marked: boolean
    absent: boolean
}

type PointTargetListProps = {
    targets: readonly PointTarget[]
    activeTargetId: string | null
    onSelect: (targetId: string) => void
    onToggleAbsent: (targetId: string) => void
}

// Список целей с кнопкой «Нет на карте»: опорные точки и объекты Мессье.
function PointTargetList({
    targets,
    activeTargetId,
    onSelect,
    onToggleAbsent,
}: PointTargetListProps) {
    return (
        <div className="skychart-target-list">
            {targets.map((target) => (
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
                        <span>
                            {target.marked ? '✓' : target.absent ? 'нет' : ''}
                        </span>
                    </button>
                    <button
                        type="button"
                        className={
                            target.absent
                                ? 'skychart-absent-button skychart-absent-button--active'
                                : 'skychart-absent-button'
                        }
                        onClick={() => onToggleAbsent(target.id)}
                    >
                        Нет на карте
                    </button>
                </div>
            ))}
        </div>
    )
}

export default PointTargetList
