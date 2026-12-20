import type {
    ChangeEvent,
    Dispatch,
    SetStateAction,
} from 'react'
import type {
    SkyChartMode,
    SkyChartParameters,
} from '../../../features/skycharts/types'
import { defineText, useText } from '../../../i18n/text'

const text = defineText({
    ru: {
        title: 'Параметры карты',
        hemisphere: 'Полушарие',
        field: 'Участок неба',
        latitude: 'Широта, °',
        siderealTime: 'Звёздное время, ч',
        centerRa: 'Прямое восхождение центра, ч',
        centerDec: 'Склонение центра, °',
        diameter: 'Угловой диаметр карты, °',
        rotation: 'Поворот карты, °',
        limitingMagnitude: 'Предельная звёздная величина',
        generate: 'Построить карту и задания',
        generateRandom: 'Случайная карта и задания',
        dataFailed: 'Данные для карты не загрузились.',
        loading: 'Загружаем каталог и эталон…',
    },
    en: {
        title: 'Chart parameters',
        hemisphere: 'Hemisphere',
        field: 'Sky region',
        latitude: 'Latitude, °',
        siderealTime: 'Sidereal time, h',
        centerRa: 'Right ascension of the center, h',
        centerDec: 'Declination of the center, °',
        diameter: 'Angular diameter of the chart, °',
        rotation: 'Chart rotation, °',
        limitingMagnitude: 'Limiting magnitude',
        generate: 'Build chart and tasks',
        generateRandom: 'Random chart and tasks',
        dataFailed: 'The chart data did not load.',
        loading: 'Loading the catalog and reference data…',
    },
})

type GeneratorFormProps = {
    parameters: SkyChartParameters
    onParametersChange: Dispatch<SetStateAction<SkyChartParameters>>
    onModeChange: (mode: SkyChartMode) => void
    onGenerate: () => void
    onGenerateRandom: () => void
    dataReady: boolean
    dataFailed: boolean
}

function inputNumber(event: ChangeEvent<HTMLInputElement>) {
    return Number(event.target.value)
}

// Параметры генератора карты и кнопки «построить» / «случайная».
function GeneratorForm({
    parameters,
    onParametersChange,
    onModeChange,
    onGenerate,
    onGenerateRandom,
    dataReady,
    dataFailed,
}: GeneratorFormProps) {
    const t = useText(text)

    return (
        <div className="skychart-generator-settings">
            <h3>{t.title}</h3>

            <div className="skychart-mode-switch">
                <button
                    type="button"
                    className={
                        parameters.mode === 'visible-hemisphere'
                            ? 'skychart-mode-button skychart-mode-button--active'
                            : 'skychart-mode-button'
                    }
                    onClick={() => onModeChange('visible-hemisphere')}
                >
                    {t.hemisphere}
                </button>
                <button
                    type="button"
                    className={
                        parameters.mode === 'equatorial-field'
                            ? 'skychart-mode-button skychart-mode-button--active'
                            : 'skychart-mode-button'
                    }
                    onClick={() => onModeChange('equatorial-field')}
                >
                    {t.field}
                </button>
            </div>

            {parameters.mode === 'visible-hemisphere' ? (
                <>
                    <label className="skychart-field">
                        <span>{t.latitude}</span>
                        <input
                            type="number"
                            min="-90"
                            max="90"
                            step="0.1"
                            value={parameters.latitudeDeg}
                            onChange={(event) => onParametersChange({
                                ...parameters,
                                latitudeDeg: inputNumber(event),
                            })}
                        />
                    </label>
                    <label className="skychart-field">
                        <span>{t.siderealTime}</span>
                        <input
                            type="number"
                            min="0"
                            max="24"
                            step="0.1"
                            value={parameters.siderealTimeHours}
                            onChange={(event) => onParametersChange({
                                ...parameters,
                                siderealTimeHours: inputNumber(event),
                            })}
                        />
                    </label>
                </>
            ) : (
                <>
                    <label className="skychart-field">
                        <span>{t.centerRa}</span>
                        <input
                            type="number"
                            min="0"
                            max="24"
                            step="0.1"
                            value={parameters.centerRaHours}
                            onChange={(event) => onParametersChange({
                                ...parameters,
                                centerRaHours: inputNumber(event),
                            })}
                        />
                    </label>
                    <label className="skychart-field">
                        <span>{t.centerDec}</span>
                        <input
                            type="number"
                            min="-90"
                            max="90"
                            step="0.1"
                            value={parameters.centerDecDeg}
                            onChange={(event) => onParametersChange({
                                ...parameters,
                                centerDecDeg: inputNumber(event),
                            })}
                        />
                    </label>
                    <label className="skychart-field">
                        <span>{t.diameter}</span>
                        <input
                            type="number"
                            min="2"
                            max="180"
                            step="1"
                            value={parameters.angularDiameterDeg}
                            onChange={(event) => onParametersChange({
                                ...parameters,
                                angularDiameterDeg: inputNumber(event),
                            })}
                        />
                    </label>
                    <label className="skychart-field">
                        <span>{t.rotation}</span>
                        <input
                            type="number"
                            min="-180"
                            max="180"
                            step="1"
                            value={parameters.rotationDeg}
                            onChange={(event) => onParametersChange({
                                ...parameters,
                                rotationDeg: inputNumber(event),
                            })}
                        />
                    </label>
                </>
            )}

            <label className="skychart-field">
                <span>{t.limitingMagnitude}</span>
                <input
                    type="number"
                    min="-2"
                    max="8"
                    step="0.1"
                    value={parameters.limitingMagnitude}
                    onChange={(event) => {
                        const limitingMagnitude = inputNumber(event)

                        onParametersChange((currentParameters) => ({
                            ...currentParameters,
                            limitingMagnitude,
                        }))
                    }}
                />
            </label>

            <div className="skychart-control-actions">
                <button
                    className="btn btn--primary"
                    type="button"
                    onClick={onGenerate}
                    disabled={!dataReady}
                >
                    {t.generate}
                </button>
                <button
                    className="btn"
                    type="button"
                    onClick={onGenerateRandom}
                    disabled={!dataReady}
                >
                    {t.generateRandom}
                </button>
            </div>

            {!dataReady && (
                <p className={
                    dataFailed
                        ? 'skychart-lock-note skychart-lock-note--error'
                        : 'skychart-lock-note'
                }>
                    {dataFailed
                        ? t.dataFailed
                        : t.loading}
                </p>
            )}
        </div>
    )
}

export default GeneratorForm
