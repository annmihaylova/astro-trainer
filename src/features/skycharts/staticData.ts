// Загрузка статических данных скайчартов из public/skycharts.

export function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null
}

export async function fetchSkyChartJson(
    url: string,
    signal: AbortSignal,
    errorPrefix: string,
) {
    const response = await fetch(url, { signal })

    if (!response.ok) {
        throw new Error(`${errorPrefix}: ${response.status}`)
    }

    return response.json() as Promise<unknown>
}

export function isAbortError(error: unknown) {
    return (
        error instanceof DOMException
        && error.name === 'AbortError'
    )
}
