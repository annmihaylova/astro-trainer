import { useState } from 'react'
import type { ChangeEvent } from 'react'
import type {
    SkyChartMode,
    SkyChartParameters,
} from '../../../features/skycharts/types'
import Glide from '../../../components/Glide'
import { defineText, useText } from '../../../i18n/text'
import {
    DEFAULT_FIELD_PARAMETERS,
    DEFAULT_VISIBLE_PARAMETERS,
    normalizeParameters,
} from './chartParameters'

const text = defineText({
    ru: {
        title: 'Вид карты',
        hemisphere: 'Полушарие',
        field: 'Участок неба',
        latitude: 'Широта, °',
        siderealTime: 'Звёздное время, ч',
        centerRa: 'Прямое восхождение центра, ч',
        centerDec: 'Склонение центра, °',
        diameter: 'Угловой диаметр карты, °',
        rotation: 'Поворот карты, °',
        limitingMagnitude: 'Предельная звёздная величина',
        generate: 'Построить карту',
        dataFailed: 'Данные для карты не загрузились.',
        loading: 'Загрузка…',
    },
    en: {
        title: 'Chart type',
        hemisphere: 'Hemisphere',
        field: 'Sky region',
        latitude: 'Latitude, °',
        siderealTime: 'Sidereal time, h',
        centerRa: 'Right ascension of the center, h',
        centerDec: 'Declination of the center, °',
        diameter: 'Angular diameter of the chart, °',
        rotation: 'Chart rotation, °',
        limitingMagnitude: 'Limiting magnitude',
        generate: 'Build chart',
        dataFailed: 'The chart data did not load.',
        loading: 'Loading…',
    },
})

type GeneratorFormProps = {
    initialParameters: SkyChartParameters
    // общая с выбором «мало, средне, много» над формой
    limitingMagnitude: number
    onLimitingMagnitude: (value: number) => void
    onGenerate: (parameters: SkyChartParameters) => void
    dataReady: boolean
    dataFailed: boolean
}

// Пустое или недописанное поле («-») — это NaN, а не ноль:
// иначе ноль тут же вписывался бы в поле.
function inputNumber(event: ChangeEvent<HTMLInputElement>) {
    return event.target.valueAsNumber
}

function inputValue(value: number) {
    return Number.isNaN(value) ? '' : value
}

// Карта с заданными параметрами. Случайную строит кнопка над формой.
function GeneratorForm({
    initialParameters,
    limitingMagnitude,
    onLimitingMagnitude,
    onGenerate,
    dataReady,
    dataFailed,
}: GeneratorFormProps) {
    const t = useText(text)
    const [parameters, setParameters] = useState(initialParameters)

    function changeMode(mode: SkyChartMode) {
        setParameters(
            mode === 'visible-hemisphere'
                ? DEFAULT_VISIBLE_PARAMETERS
                : DEFAULT_FIELD_PARAMETERS,
        )
    }

    return (
        <form
            className="skychart-generator"
            // Значения проверяет и поправляет normalizeParameters.
            noValidate
            onSubmit={(event) => {
                event.preventDefault()
                onGenerate(normalizeParameters({
                    ...parameters,
                    limitingMagnitude,
                }))
            }}
        >
            <Glide
                aria-label={t.title}
                className="segmented skychart-segmented"
                role="group"
            >
                <button
                    type="button"
                    aria-pressed={parameters.mode === 'visible-hemisphere'}
                    onClick={() => changeMode('visible-hemisphere')}
                >
                    {t.hemisphere}
                </button>
                <button
                    type="button"
                    aria-pressed={parameters.mode === 'equatorial-field'}
                    onClick={() => changeMode('equatorial-field')}
                >
                    {t.field}
                </button>
            </Glide>

            <div className="skychart-generator-fields">
            {parameters.mode === 'visible-hemisphere' ? (
                <>
                    <label className="skychart-field">
                        <span>{t.latitude}</span>
                        <input
                            type="number"
                            min="-90"
                            max="90"
                            step="0.1"
                            value={inputValue(parameters.latitudeDeg)}
                            onChange={(event) => setParameters({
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
                            value={inputValue(parameters.siderealTimeHours)}
                            onChange={(event) => setParameters({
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
                            value={inputValue(parameters.centerRaHours)}
                            onChange={(event) => setParameters({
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
                            value={inputValue(parameters.centerDecDeg)}
                            onChange={(event) => setParameters({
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
                            value={inputValue(parameters.angularDiameterDeg)}
                            onChange={(event) => setParameters({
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
                            value={inputValue(parameters.rotationDeg)}
                            onChange={(event) => setParameters({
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
                    value={inputValue(limitingMagnitude)}
                    onChange={(event) => (
                        onLimitingMagnitude(inputNumber(event))
                    )}
                />
            </label>

            </div>

            <button
                className="btn"
                type="submit"
                disabled={!dataReady || [
                    ...Object.values(parameters),
                    limitingMagnitude,
                ].some(Number.isNaN)}
            >
                {t.generate}
            </button>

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
        </form>
    )
}

export default GeneratorForm
