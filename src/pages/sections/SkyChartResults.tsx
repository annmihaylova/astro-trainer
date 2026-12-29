import { useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import { Link } from 'react-router'

import type { SkyChartResultRead } from '../../api/skyChartResults'
import { useLanguage } from '../../i18n/language'
import { defineText, LOCALES, useText } from '../../i18n/text'
import { usePageTransition } from '../../pageTransition'
import {
    describeSkyChart,
    getSkyChartResultPercent,
    getSkyChartResultsOverview,
} from '../../progress/skyChartResults'
import BarList from './BarList'


const SHOWN_COUNT = 20
const PATH = '/nabla/skycharts'

const text = defineText({
    ru: {
        start: 'Начать первую карту',
        results: 'Последние результаты',
        tasks: 'Средний результат по заданиям',
    },
    en: {
        start: 'Start the first chart',
        results: 'Recent results',
        tasks: 'Average result by task',
    },
})


/*
 * Последние карты столбиками, свежая справа. Строка сверху
 * описывает выбранную: мышью, пальцем или стрелками.
 */
function ResultsChart({
    results,
}: {
    // от старых к новым
    results: readonly SkyChartResultRead[]
}) {
    const t = useText(text)
    const language = useLanguage()
    const last = results.length - 1
    const [picked, setPicked] = useState<number | null>(null)
    const current = Math.min(picked ?? last, last)
    const result = results[current]
    const date = new Intl.DateTimeFormat(LOCALES[language], {
        day: '2-digit',
        month: '2-digit',
    }).format(new Date(result.session_checked_at))
    const description =
        `${date}, ${describeSkyChart(result.parameters, language)}`
    const percent = getSkyChartResultPercent(result)

    function pick(event: PointerEvent<HTMLElement>) {
        const { left, width } = event.currentTarget.getBoundingClientRect()
        const index = Math.floor(
            (event.clientX - left) / width * results.length,
        )

        setPicked(Math.max(0, Math.min(last, index)))
    }

    function handleKeyDown(event: KeyboardEvent) {
        const next = {
            ArrowLeft: current - 1,
            ArrowRight: current + 1,
            ArrowDown: current - 1,
            ArrowUp: current + 1,
            Home: 0,
            End: last,
        }[event.key]

        if (next !== undefined) {
            event.preventDefault()
            setPicked(Math.max(0, Math.min(last, next)))
        }
    }

    return (
        <>
            <p aria-hidden="true" className="results-caption">
                <span>{description}</span>
                <strong>{percent}%</strong>
            </p>

            <div className="results-chart">
                <div
                    aria-label={t.results}
                    aria-valuemax={results.length}
                    aria-valuemin={1}
                    aria-valuenow={current + 1}
                    aria-valuetext={`${description}: ${percent}%`}
                    className="results-columns"
                    onBlur={() => setPicked(null)}
                    onKeyDown={handleKeyDown}
                    onPointerDown={pick}
                    onPointerLeave={(event) => {
                        // Палец ушёл, а подпись остаётся.
                        if (event.pointerType !== 'touch') {
                            setPicked(null)
                        }
                    }}
                    onPointerMove={pick}
                    role="slider"
                    tabIndex={0}
                >
                    {results.map((item, index) => (
                        <span
                            className={index === current
                                ? 'is-current'
                                : undefined}
                            key={item.id}
                        >
                            <i
                                style={{
                                    height: `${getSkyChartResultPercent(item)}%`,
                                }}
                            />
                        </span>
                    ))}
                </div>
            </div>
        </>
    )
}


// Скайчарты: последние результаты и средние по заданиям.
function SkyChartResults({
    results,
}: {
    // от новых к старым; null — ещё не пришли
    results: readonly SkyChartResultRead[] | null
}) {
    const t = useText(text)
    const language = useLanguage()
    const openPage = usePageTransition()
    const { taskAverages } = getSkyChartResultsOverview(
        results ?? [],
        language,
    )

    return (
        <>
            <div className="results">
                {results?.length ? (
                    <ResultsChart
                        results={results.slice(0, SHOWN_COUNT).toReversed()}
                    />
                ) : (
                    <div className="results-chart results-chart--empty">
                        {results ? (
                            <Link
                                className="btn"
                                onClick={(event) => (
                                    openPage(event, PATH, 'forward')
                                )}
                                to={PATH}
                            >
                                {t.start}
                            </Link>
                        ) : null}
                    </div>
                )}
            </div>

            <BarList
                items={taskAverages.map(({ kind, title, percent }) => ({
                    key: kind,
                    title,
                    share: percent === null ? null : percent / 100,
                    value: percent === null ? '—' : `${percent}%`,
                }))}
                label={t.tasks}
                tone="average"
            />
        </>
    )
}


export default SkyChartResults
