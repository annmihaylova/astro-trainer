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

/*
 * Что ответила проверка (check.py). Это только коды: слова для них
 * лежат рядом с панелью, на двух языках.
 */
export type AnswerCheck = {
    id: string
    // missing — в коде не нашлось, open — из кода этого не узнать
    status: 'ok' | 'wrong' | 'empty' | 'unread' | 'missing' | 'open'
    // что нашлось и где: в переменной или в выводе ячейки
    value?: number
    values?: number[]
    from?: { name?: string, cell?: string }
    code?: 'sign' | 'power' | 'factor' | 'near' | 'mistake'
        | 'names' | 'numbers'
    power?: number
    factor?: string
    text?: { ru: string, en: string }
    found?: number
    total?: number
    extra?: number
    // формула верна, ошибка пришла вместе с числами
    formula?: boolean
    // шаги решения, которые нашлись в работе и которых не хватает
    done?: string[]
    left?: string[]
}

type AxisCheck = 'ok' | 'wrong' | 'missing'

export type PlotCheck = {
    id: string
    // ячейки нет, если график не нашёлся
    cell?: string
    // доля совпавших данных
    data?: number
    kind?: boolean
    // оси поменяны местами: x и y ниже — про величины, а не про стороны
    turned?: boolean
    // и это ошибка
    swapped?: boolean
    x?: AxisCheck
    y?: AxisCheck
}

export type WorkCheck = {
    score: number
    answers: AnswerCheck[]
    plots: PlotCheck[]
    // графики не из решения: подписаны ли оси
    others: { cell: string, x: boolean, y: boolean }[]
}

export type CheckRequest = {
    // критерии задачи, как пришли с сайта
    spec: string
    answers: Record<string, string>
    cells: { id: string, source: string }[]
}

export type ToPython =
    | { type: 'start', archives: string[], files: string[] }
    | { type: 'run', id: string, cell: string, code: string }
    | { type: 'check', request: CheckRequest }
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
    // null — сломалась сама проверка
    | { type: 'checked', result: WorkCheck | null }
