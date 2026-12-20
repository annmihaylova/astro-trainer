import type { ChangeEvent } from 'react'
import type {
    Star,
} from '../../data/stars'
import { useLanguage } from '../../i18n/language'
import { starName } from '../../i18n/localizedData'
import { defineText } from '../../i18n/text'
import {
    BAYER_GREEK_LETTERS,
    buildSimpleBayerDesignation,
    parseSimpleBayerDesignation,
} from './bayer'
import type {
    StarMarkerAnswer,
    StarsAnswer,
    StarsTask,
} from './exercise'
import type {
    SkyChartTaskItemEvaluation,
} from './exerciseEvaluation'
import {
    TaskItemCorrection,
    TaskItemMark,
} from './TaskItemResult'


const text = defineText({
    ru: {
        instruction: 'Нажмите на звезду на карте, затем укажите её название и обозначение Байера',
        selectedStar: 'Выбранная звезда на карте',
        done: 'Готово',
        starName: 'Название звезды',
        choose: 'Выберите',
        greekLetter: 'Греческая буква',
        constellation: 'Созвездие',
        deleteMarker: 'Удалить эту отметку',
        clickFirst: 'Сначала нажмите на нужную звезду прямо на карте.',
        marked: '✓ отмечено',
        absent: 'нет на карте',
        absentButton: 'Нет на карте',
    },
    en: {
        instruction: 'Click a star on the chart, then enter its name and Bayer designation',
        selectedStar: 'Selected star on the chart',
        done: 'Done',
        starName: 'Star name',
        choose: 'Choose',
        greekLetter: 'Greek letter',
        constellation: 'Constellation',
        deleteMarker: 'Delete this mark',
        clickFirst: 'First click the star on the chart.',
        marked: '✓ marked',
        absent: 'not on the chart',
        absentButton: 'Not on the chart',
    },
})


type StarMarkerPatch = Partial<Pick<
    StarMarkerAnswer,
    'selectedStarId' | 'selectedDesignation'
>>


type SkyChartStarTaskPanelProps = {
    task: StarsTask
    answer: StarsAnswer
    starDeckById: ReadonlyMap<string, Star>
    editingMarkerId: string | null
    // Итоги проверки по id звезды; null — проверки ещё не было.
    results: ReadonlyMap<string, SkyChartTaskItemEvaluation> | null
    onEditMarker: (marker: StarMarkerAnswer) => void
    onToggleAbsent: (starId: string) => void
    onUpdateMarker: (patch: StarMarkerPatch) => void
    onDeleteMarker: () => void
    onFinishEditing: () => void
}


function SkyChartStarTaskPanel({
    task,
    answer,
    starDeckById,
    editingMarkerId,
    results,
    onEditMarker,
    onToggleAbsent,
    onUpdateMarker,
    onDeleteMarker,
    onFinishEditing,
}: SkyChartStarTaskPanelProps) {
    const language = useLanguage()
    const t = text[language]
    const editingMarker = editingMarkerId
        ? answer.markers.find(
            (marker) => marker.id === editingMarkerId,
        ) ?? null
        : null

    const usedStarIds = new Set(
        answer.markers
            .filter((marker) => marker.id !== editingMarkerId)
            .map((marker) => marker.selectedStarId)
            .filter(Boolean),
    )

    const editingBayer = parseSimpleBayerDesignation(
        editingMarker?.selectedDesignation ?? '',
    )

    return (
        <div className="skychart-task-panel">
            <strong>
                {t.instruction}
            </strong>

            {editingMarker && (
                <div className="skychart-star-editor">
                    <div className="skychart-star-editor-header">
                        <strong>{t.selectedStar}</strong>
                        <button
                            type="button"
                            className="btn"
                            onClick={onFinishEditing}
                        >
                            {t.done}
                        </button>
                    </div>

                    <label>
                        <span>{t.starName}</span>
                        <select
                            value={editingMarker.selectedStarId}
                            onChange={(event: ChangeEvent<HTMLSelectElement>) => onUpdateMarker({
                                selectedStarId: event.target.value,
                            })}
                        >
                            <option value="">{t.choose}</option>
                            {task.starIds.map((starId) => {
                                const deckStar = starDeckById.get(starId)

                                if (!deckStar) {
                                    return null
                                }

                                return (
                                    <option
                                        key={starId}
                                        value={starId}
                                        disabled={usedStarIds.has(starId)}
                                    >
                                        {starName(deckStar, language)}
                                    </option>
                                )
                            })}
                        </select>
                    </label>

                    <div className="skychart-bayer-editor">
                        <label>
                            <span>{t.greekLetter}</span>
                            <select
                                value={editingBayer.greekLetter}
                                disabled={!editingMarker.selectedStarId}
                                onChange={(event: ChangeEvent<HTMLSelectElement>) => onUpdateMarker({
                                    selectedDesignation:
                                        buildSimpleBayerDesignation(
                                            event.target.value,
                                            editingBayer.constellation,
                                        ),
                                })}
                            >
                                <option value="">—</option>
                                {BAYER_GREEK_LETTERS.map((letter) => (
                                    <option
                                        key={letter}
                                        value={letter}
                                    >
                                        {letter}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <label>
                            <span>{t.constellation}</span>
                            <input
                                type="text"
                                maxLength={3}
                                placeholder="Ori"
                                autoComplete="off"
                                spellCheck={false}
                                value={editingBayer.constellation}
                                disabled={!editingMarker.selectedStarId}
                                onChange={(event: ChangeEvent<HTMLInputElement>) => {
                                    const constellation = event.target.value
                                        .replace(/[^A-Za-z]/gu, '')
                                        .slice(0, 3)

                                    onUpdateMarker({
                                        selectedDesignation:
                                            buildSimpleBayerDesignation(
                                                editingBayer.greekLetter,
                                                constellation,
                                            ),
                                    })
                                }}
                            />
                        </label>
                    </div>

                    <button
                        type="button"
                        className="btn btn--danger"
                        onClick={onDeleteMarker}
                    >
                        {t.deleteMarker}
                    </button>
                </div>
            )}

            {!editingMarker && (
                <p className="skychart-star-instruction">
                    {t.clickFirst}
                </p>
            )}

            <div className="skychart-star-status-list">
                {task.starIds.map((starId) => {
                    const deckStar = starDeckById.get(starId)

                    if (!deckStar) {
                        return null
                    }

                    const marker = answer.markers.find(
                        (currentMarker) => (
                            currentMarker.selectedStarId === starId
                        ),
                    )
                    const absent = answer.absentStarIds.includes(starId)
                    const result = results?.get(starId)

                    return (
                        <div
                            className="skychart-star-status-row"
                            key={starId}
                        >
                            <button
                                type="button"
                                className="skychart-star-status-main"
                                disabled={!marker}
                                onClick={() => {
                                    if (marker) {
                                        onEditMarker(marker)
                                    }
                                }}
                            >
                                <span>{starName(deckStar, language)}</span>
                                {result ? (
                                    <TaskItemMark status={result.status} />
                                ) : (
                                    <span className={
                                        marker
                                            ? 'skychart-target-status skychart-target-status--marked'
                                            : 'skychart-target-status'
                                    }>
                                        {marker
                                            ? t.marked
                                            : absent
                                                ? t.absent
                                                : '—'}
                                    </span>
                                )}
                            </button>

                            <button
                                type="button"
                                className={
                                    absent
                                        ? (
                                            'btn skychart-absent-button '
                                            + 'skychart-absent-button--active'
                                        )
                                        : 'btn skychart-absent-button'
                                }
                                aria-pressed={absent}
                                onClick={() => onToggleAbsent(starId)}
                            >
                                {t.absentButton}
                            </button>
                            <TaskItemCorrection item={result} />
                        </div>
                    )
                })}
            </div>
        </div>
    )
}


export default SkyChartStarTaskPanel
