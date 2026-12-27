/*
 * О чём говорят страница и Python: он работает в отдельном потоке,
 * чтобы долгий расчёт не останавливал страницу.
 */
export type CellOutput =
    | { kind: 'text', text: string }
    | { kind: 'error', text: string }
    | { kind: 'html', html: string }
    // width — ширина на экране, картинка вдвое чётче
    | { kind: 'image', src: string, width: number }

// Что подсказать: поля объекта, ключи в скобках, параметры функции.
export type LiveQuestion = {
    kind: 'fields' | 'keys' | 'parameters'
    // выражение без вызовов: df, df.loc, np.linalg.norm
    path: string
}

// own — столбцы таблицы, они важнее её методов
export type LiveAnswer = { own: string[], names: string[] }

export type ToPython =
    | { type: 'start', archives: string[], files: string[] }
    | { type: 'run', id: string, code: string }
    | { type: 'addFile', name: string, data: ArrayBuffer }
    | { type: 'suggest', id: number, question: LiveQuestion }

export type FromPython =
    | { type: 'stage', stage: 'python' | 'data' | 'packages' }
    // байты архива с данными; total — 0, если размер неизвестен
    | { type: 'progress', loaded: number, total: number }
    | { type: 'ready', files: string[] }
    | { type: 'failed', message: string }
    | { type: 'files', files: string[] }
    | { type: 'output', id: string, output: CellOutput }
    | { type: 'done', id: string, isError: boolean }
    | { type: 'suggested', id: number, answer: LiveAnswer | null }
