import { ApiError } from '../../api/client'
import { getNotebook, saveNotebook } from '../../api/praks'
import type { NotebookRead } from '../../api/praks'
import { getAccessToken } from '../../auth/tokenStorage'
import { currentText, defineText } from '../../i18n/text'
import { markPrakStarted } from '../../progress/prakProgress'
import { createCodeCell } from './notebookFile'
import type { NotebookCell } from './notebookFile'


const text = defineText({
    ru: {
        offline: 'Нет связи. Код пока только здесь',
        signedOut: 'Код не сохраняется: войдите снова',
        later: 'Код не сохранён на сервере',
    },
    en: {
        offline: 'No connection. Your code is only here for now',
        signedOut: 'Your code is not being saved: sign in again',
        later: 'Your code is not saved on the server',
    },
})


/*
 * Код ноутбука на сервере. Копия в браузере нужна, чтобы код
 * открывался сразу и не терялся без связи: isDirty значит, что
 * последняя правка до сервера ещё не дошла.
 */
type LocalCopy = {
    cells: string[]
    version: number
    isDirty: boolean
    changedAt: string
}

export type NotebookState = {
    // null — код ещё не пришёл с сервера
    cells: NotebookCell[] | null
    // почему код не на сервере; пусто, если всё хорошо
    problem: string
    // код с другого устройства, когда он разошёлся с этим
    conflict: (NotebookRead & { changedAt: string }) | null
}

const SAVE_DELAY = 1000
const RETRY_DELAY = 10_000

const STARTER = [
    [
        'import numpy as np',
        'import pandas as pd',
        'import matplotlib.pyplot as plt',
    ].join('\n'),
    '',
]


// Раньше код хранился только в браузере, списком ячеек.
function oldKey(taskId: string): string {
    return `astro-trainer:notebook:v1:${taskId}`
}

function readJson(key: string): unknown {
    try {
        return JSON.parse(localStorage.getItem(key) ?? 'null')
    } catch {
        return null
    }
}

function isCode(value: unknown): value is string[] {
    return Array.isArray(value)
        && value.length > 0
        && value.every((cell) => typeof cell === 'string')
}

function readLocalCopy(key: string, taskId: string): LocalCopy | null {
    const saved = readJson(key) as Partial<LocalCopy> | null

    if (isCode(saved?.cells)) {
        return {
            cells: saved.cells,
            version: Number(saved.version) || 0,
            isDirty: saved.isDirty === true,
            changedAt: saved.changedAt ?? '',
        }
    }

    const old = readJson(oldKey(taskId))

    return isCode(old)
        ? { cells: old, version: 0, isDirty: true, changedAt: '' }
        : null
}

function isSame(first: readonly string[], second: readonly string[]) {
    return first.length === second.length
        && first.every((cell, index) => cell === second[index])
}


export function openNotebook(
    userId: number,
    taskId: string,
    onChange: (state: NotebookState) => void,
) {
    const key = `astro-trainer:notebook:v2:${userId}:${taskId}`
    const local = readLocalCopy(key, taskId)
    let cells = local?.cells.map((cell) => createCodeCell(cell)) ?? null
    let version = local?.version ?? 0
    let isDirty = local?.isDirty ?? false
    let changedAt = local?.changedAt ?? ''
    let problem = ''
    let conflict: NotebookState['conflict'] = null
    // что отправили последним: ответ мог не дойти
    let sent: string[] | null = null
    let isSaving = false
    let isClosed = false
    let timer: number | undefined

    const getSources = () => (cells ?? []).map(({ source }) => source)

    function emit() {
        if (!isClosed) {
            onChange({ cells, problem, conflict })
        }
    }

    function store() {
        try {
            localStorage.setItem(key, JSON.stringify({
                cells: getSources(),
                version,
                isDirty,
                changedAt,
            } satisfies LocalCopy))
            localStorage.removeItem(oldKey(taskId))
        } catch {
            // Копии не будет, но на сервер код уйдёт.
        }
    }

    function schedule(delay: number, action: () => Promise<void>) {
        window.clearTimeout(timer)
        timer = window.setTimeout(() => void action(), delay)
    }

    function fail(error: unknown, retry: () => Promise<void>) {
        const t = currentText(text)

        if (error instanceof ApiError && error.status < 500) {
            // Повторять бесполезно, пока код или вход не изменится.
            problem = error.status === 401 ? t.signedOut : error.message
        } else {
            problem = t.offline

            if (!isClosed) {
                schedule(RETRY_DELAY, retry)
            }
        }
    }

    function accept(remote: NotebookRead) {
        const sources = getSources()

        problem = ''

        if (remote.cells.length === 0) {
            // На сервере кода ещё нет.
            version = remote.version
            isDirty ||= local !== null && cells !== null
            cells ??= STARTER.map((cell) => createCodeCell(cell))
        } else if (isSame(remote.cells, sources)) {
            version = remote.version
            isDirty = false
            store()
        } else if (
            isDirty
            && remote.version !== version
            && !(sent && isSame(remote.cells, sent))
        ) {
            conflict = { ...remote, changedAt }
        } else if (isDirty) {
            version = remote.version
        } else {
            cells = remote.cells.map((cell) => createCodeCell(cell))
            version = remote.version
            changedAt = remote.saved_at ?? ''
            store()
        }

        emit()

        if (isDirty && !conflict) {
            void save()
        }
    }

    async function load() {
        const token = getAccessToken()

        try {
            if (!token) {
                throw new ApiError(401, '', null)
            }

            const remote = await getNotebook(token, taskId)

            if (!isSaving && !conflict) {
                accept(remote)
            }
        } catch (error) {
            // Без связи тоже можно работать.
            cells ??= STARTER.map((cell) => createCodeCell(cell))
            fail(error, load)
            emit()
        }
    }

    async function save(isLeaving = false) {
        const token = getAccessToken()

        if (isSaving || conflict || !isDirty) {
            return
        }

        window.clearTimeout(timer)
        isSaving = true
        sent = getSources()

        let isOutdated = false

        try {
            if (!token) {
                throw new ApiError(401, '', null)
            }

            const saved = await saveNotebook(
                token,
                taskId,
                sent,
                version,
                isLeaving,
            )

            version = saved.version
            isDirty = !isSame(sent, getSources())
            problem = ''
            store()
            markPrakStarted(userId, taskId)

            if (isDirty) {
                schedule(isClosed ? 0 : SAVE_DELAY, save)
            }
        } catch (error) {
            isOutdated = error instanceof ApiError && error.status === 409

            if (!isOutdated) {
                fail(error, save)
            }
        }

        isSaving = false

        if (isOutdated) {
            await load()
        } else {
            emit()
        }
    }

    function change(next: NotebookCell[]) {
        cells = next
        isDirty = true
        changedAt = new Date().toISOString()
        store()
        emit()
        schedule(SAVE_DELAY, save)
    }

    // Что оставить, когда код разошёлся; later — спросить потом.
    function resolve(choice: 'server' | 'here' | 'later') {
        if (!conflict) {
            return
        }

        if (choice === 'later') {
            problem = currentText(text).later
        } else {
            version = conflict.version
            isDirty = choice === 'here'

            if (choice === 'server') {
                cells = conflict.cells.map((cell) => createCodeCell(cell))
                changedAt = conflict.saved_at ?? ''
            }

            store()
        }

        conflict = null
        emit()

        if (choice === 'here') {
            void save()
        }
    }

    // Вернулись на вкладку: код могли дописать на другом устройстве.
    function refresh() {
        if (document.visibilityState === 'hidden') {
            void save(true)
        } else if (isDirty) {
            void save()
        } else {
            void load()
        }
    }

    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('online', refresh)
    emit()
    void load()

    return {
        change,
        resolve,
        close() {
            isClosed = true
            window.clearTimeout(timer)
            document.removeEventListener('visibilitychange', refresh)
            window.removeEventListener('online', refresh)
            void save(true)
        },
    }
}
