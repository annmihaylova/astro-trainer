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
import { useLanguage } from '../i18n/language'
import {
    defineText,
    LOCALES,
} from '../i18n/text'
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
import ConfirmDialog from './ConfirmDialog'
import './SkyChartHistoryCard.css'


const SHORT_LIST_LENGTH = 5

// Больше сервер не хранит (SKY_CHART_RESULTS_LIMIT).
const STORED_RESULTS_LIMIT = 200


const text = defineText({
    ru: {
        title: 'Скайчарты',
        deleteConfirm: 'Удалить результат?',
        deleteAction: 'Удалить',
        solved: 'Решено карт:',
        recentAverage: (count: number) => `за последние ${count}`,
        average: 'в среднем',
        taskAverages: 'Средний результат по заданиям',
        recentResults: 'Последние результаты',
        deleteResult: 'Удалить результат',
        collapse: 'Свернуть',
        showRecent: (count: number) => `Показать последние ${count}`,
        showAll: 'Показать все',
        loading: 'Загрузка…',
        retry: 'Повторить',
        empty: 'Пока нет результатов',
    },
    en: {
        title: 'Sky charts',
        deleteConfirm: 'Delete this result?',
        deleteAction: 'Delete',
        solved: 'Charts solved:',
        recentAverage: (count: number) => `over the last ${count}`,
        average: 'average',
        taskAverages: 'Average result by task',
        recentResults: 'Recent results',
        deleteResult: 'Delete result',
        collapse: 'Show less',
        showRecent: (count: number) => `Show the last ${count}`,
        showAll: 'Show all',
        loading: 'Loading…',
        retry: 'Try again',
        empty: 'No results yet',
    },
})


const DATE_FORMAT_OPTIONS: Intl.DateTimeFormatOptions = {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
}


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
    const language = useLanguage()
    const t = text[language]
    const dateFormat = useMemo(
        () => new Intl.DateTimeFormat(
            LOCALES[language],
            DATE_FORMAT_OPTIONS,
        ),
        [language],
    )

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

    // результат, про который спрашиваем
    const [
        resultToDelete,
        setResultToDelete,
    ] = useState<SkyChartResultRead | null>(null)

    async function handleDelete(
        result: SkyChartResultRead,
    ) {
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
                language,
            ),
        [language, results],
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
                    <h3>{t.title}</h3>

                    <p>
                        {t.solved} {total}
                        {total >= STORED_RESULTS_LIMIT
                            ? '+'
                            : ''}
                    </p>
                </div>

                <div className="deck-progress-percentage">
                    <strong>
                        {overview.averagePercent ?? 0}%
                    </strong>
                    {' '}
                    <span>
                        {hasMoreThanRecent
                            ? t.recentAverage(RECENT_SKY_CHARTS_COUNT)
                            : t.average}
                    </span>
                </div>
            </header>

            <ul
                aria-label={t.taskAverages}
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
                aria-label={t.recentResults}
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
                                    language,
                                )}
                            </span>

                            <strong>
                                {getSkyChartResultPercent(
                                    result,
                                )}%
                            </strong>

                            <button
                                aria-label={t.deleteResult}
                                className="skychart-history-delete"
                                disabled={
                                    deletingId !== null
                                }
                                onClick={() => {
                                    setResultToDelete(
                                        result,
                                    )
                                }}
                                title={t.deleteResult}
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

            {resultToDelete ? (
                <ConfirmDialog
                    action={t.deleteAction}
                    isDanger
                    note={
                        describeSkyChart(
                            resultToDelete.parameters,
                            language,
                        ) + `, ${getSkyChartResultPercent(
                            resultToDelete,
                        )}%`
                    }
                    onClose={() => setResultToDelete(null)}
                    onConfirm={() => {
                        void handleDelete(resultToDelete)
                    }}
                    title={t.deleteConfirm}
                />
            ) : null}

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
                        ? t.collapse
                        : total > results.length
                            ? t.showRecent(results.length)
                            : t.showAll}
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
    const language = useLanguage()
    const t = text[language]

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
            <h3>{t.title}</h3>

            {isLoading ? (
                <p>{t.loading}</p>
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
                        {t.retry}
                    </button>
                </>
            ) : (
                <p>
                    {t.empty}
                </p>
            )}
        </article>
    )
}


export default SkyChartHistoryCard
