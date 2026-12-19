import { Trash2 } from 'lucide-react'
import {
    useEffect,
    useMemo,
    useState,
} from 'react'

import {
    deleteSkyChartResult,
    getSkyChartResults,
} from '../api/skyChartResults'
import type {
    SkyChartResultRead,
    SkyChartResultsRead,
} from '../api/skyChartResults'
import { getAccessToken } from '../auth/tokenStorage'
import {
    getProgressErrorMessage,
} from '../progress/progressSync'
import {
    describeSkyChart,
    getSkyChartResultPercent,
    getSkyChartResultsOverview,
    RECENT_SKY_CHARTS_COUNT,
} from '../progress/skyChartResults'
import './DeckProgressStrip.css'
import './SkyChartHistoryCard.css'


const SHORT_LIST_LENGTH = 5

// Больше сервер не хранит (SKY_CHART_RESULTS_LIMIT).
const STORED_RESULTS_LIMIT = 200


const dateFormat = new Intl.DateTimeFormat(
    'ru-RU',
    {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    },
)


type LoadResult = {
    requestVersion: number
    data: SkyChartResultsRead | null
    error: string
}


type HistoryProps = {
    results: readonly SkyChartResultRead[]
    total: number
    onDeleted: (resultId: number) => void
}


function SkyChartHistory({
    results,
    total,
    onDeleted,
}: HistoryProps) {
    const [
        isExpanded,
        setIsExpanded,
    ] = useState(false)

    const [
        deletingId,
        setDeletingId,
    ] = useState<number | null>(null)

    const [
        deleteError,
        setDeleteError,
    ] = useState('')

    async function handleDelete(
        result: SkyChartResultRead,
    ) {
        const shouldDelete = window.confirm(
            'Удалить этот результат из истории?\n'
            + describeSkyChart(result.parameters)
            + `, ${getSkyChartResultPercent(result)}%`,
        )

        if (!shouldDelete) {
            return
        }

        setDeletingId(result.id)
        setDeleteError('')

        try {
            await deleteSkyChartResult(
                getAccessToken() ?? '',
                result.id,
            )
            onDeleted(result.id)
        } catch (error) {
            setDeleteError(
                getProgressErrorMessage(error),
            )
        } finally {
            setDeletingId(null)
        }
    }

    const overview = useMemo(
        () =>
            getSkyChartResultsOverview(
                results,
            ),
        [results],
    )

    const visibleResults = isExpanded
        ? results
        : results.slice(
            0,
            SHORT_LIST_LENGTH,
        )

    const hasMoreThanRecent =
        results.length
        > RECENT_SKY_CHARTS_COUNT

    return (
        <>
            <header className="deck-progress-heading">
                <div>
                    <h3>Скайчарты</h3>

                    <p>
                        Решено карт: {total}
                        {total >= STORED_RESULTS_LIMIT
                            ? '+'
                            : ''}
                    </p>
                </div>

                <div className="deck-progress-percentage">
                    <strong>
                        {overview.averagePercent ?? 0}%
                    </strong>

                    <span>
                        {hasMoreThanRecent
                            ? `в среднем за последние ${RECENT_SKY_CHARTS_COUNT}`
                            : 'в среднем'}
                    </span>
                </div>
            </header>

            <ul
                aria-label="Средний результат по заданиям"
                className="skychart-history-tasks"
            >
                {overview.taskAverages.map(
                    (task) => (
                        <li key={task.kind}>
                            <span>
                                {task.title}
                            </span>

                            <span
                                aria-hidden="true"
                                className="skychart-history-bar"
                            >
                                <span
                                    className={
                                        task.percent === 100
                                            ? 'skychart-history-bar-full'
                                            : undefined
                                    }
                                    style={{
                                        width: `${task.percent ?? 0}%`,
                                    }}
                                />
                            </span>

                            <strong>
                                {task.percent === null
                                    ? '—'
                                    : `${task.percent}%`}
                            </strong>
                        </li>
                    ),
                )}
            </ul>

            <ul
                aria-label="Последние результаты"
                className="skychart-history-results"
            >
                {visibleResults.map(
                    (result) => (
                        <li key={result.id}>
                            <time
                                dateTime={
                                    result.session_checked_at
                                }
                            >
                                {dateFormat.format(
                                    new Date(
                                        result
                                            .session_checked_at,
                                    ),
                                )}
                            </time>

                            <span>
                                {describeSkyChart(
                                    result.parameters,
                                )}
                            </span>

                            <strong>
                                {getSkyChartResultPercent(
                                    result,
                                )}%
                            </strong>

                            <button
                                aria-label="Удалить результат"
                                className="skychart-history-delete"
                                disabled={
                                    deletingId !== null
                                }
                                onClick={() => {
                                    void handleDelete(
                                        result,
                                    )
                                }}
                                title="Удалить результат"
                                type="button"
                            >
                                <Trash2
                                    aria-hidden="true"
                                    size={16}
                                />
                            </button>
                        </li>
                    ),
                )}
            </ul>

            {deleteError ? (
                <p
                    className="skychart-history-error"
                    role="alert"
                >
                    {deleteError}
                </p>
            ) : null}

            {results.length > SHORT_LIST_LENGTH ? (
                <button
                    aria-expanded={isExpanded}
                    className="btn"
                    onClick={() => {
                        setIsExpanded(
                            (expanded) => !expanded,
                        )
                    }}
                    type="button"
                >
                    {isExpanded
                        ? 'Свернуть'
                        : total > results.length
                            ? `Показать последние ${results.length}`
                            : 'Показать все'}
                </button>
            ) : null}
        </>
    )
}


/*
 * История проверенных скайчартов в профиле.
 *
 * Загружается отдельно от прогресса по колодам:
 * ошибка здесь не мешает остальным карточкам.
 */
function SkyChartHistoryCard() {
    const [
        requestVersion,
        setRequestVersion,
    ] = useState(0)

    const [
        loadResult,
        setLoadResult,
    ] = useState<LoadResult | null>(null)


    useEffect(() => {
        let isActive = true

        async function loadResults() {
            let data:
                SkyChartResultsRead | null = null
            let error = ''

            try {
                data = await getSkyChartResults(
                    getAccessToken() ?? '',
                )
            } catch (loadError) {
                error = getProgressErrorMessage(
                    loadError,
                )
            }

            if (isActive) {
                setLoadResult({
                    requestVersion,
                    data,
                    error,
                })
            }
        }

        void loadResults()

        return () => {
            isActive = false
        }
    }, [requestVersion])


    function handleDeleted(
        resultId: number,
    ) {
        setLoadResult((current) =>
            current?.data
                ? {
                    ...current,
                    data: {
                        items: current.data.items.filter(
                            (item) =>
                                item.id !== resultId,
                        ),
                        total: current.data.total - 1,
                    },
                }
                : current,
        )
    }


    const isLoading =
        loadResult?.requestVersion
        !== requestVersion

    const data = loadResult?.data

    if (!isLoading && data?.items.length) {
        return (
            <article className="deck-progress-card">
                <SkyChartHistory
                    onDeleted={handleDeleted}
                    results={data.items}
                    total={data.total}
                />
            </article>
        )
    }

    return (
        <article className="deck-progress-card skychart-history-state">
            <h3>Скайчарты</h3>

            {isLoading ? (
                <p>Загружаем результаты…</p>
            ) : loadResult?.error ? (
                <>
                    <p className="skychart-history-error">
                        {loadResult.error}
                    </p>

                    <button
                        className="btn"
                        onClick={() => {
                            setRequestVersion(
                                (version) =>
                                    version + 1,
                            )
                        }}
                        type="button"
                    >
                        Попробовать снова
                    </button>
                </>
            ) : (
                <p>
                    Здесь появятся результаты
                    проверенных скайчартов
                </p>
            )}
        </article>
    )
}


export default SkyChartHistoryCard
