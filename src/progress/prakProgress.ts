import { useEffect, useSyncExternalStore } from 'react'

import { getPrakWorks, savePrakSolved } from '../api/praks'
import { getAccessToken } from '../auth/tokenStorage'
import { useAuth } from '../auth/useAuth'


/*
 * Какие задачи праков решены и у каких уже есть код в ноутбуке.
 * Всё лежит на сервере, а в браузере — копия, чтобы отметки были
 * видны сразу и не терялись без связи.
 */
type PrakProgress = {
    solved: ReadonlySet<string>
    started: ReadonlySet<string>
    // сервер ответил или связи нет: отметки уже не сменятся сами
    isReady: boolean
}

type Saved = {
    solved: string[]
    started: string[]
    // отметки, которые ещё не дошли до сервера
    waiting: Record<string, boolean>
}

const EMPTY: PrakProgress = {
    solved: new Set(),
    started: new Set(),
    isReady: false,
}

// Раньше отметки хранились только в браузере.
const OLD_KEY = 'astro-trainer:solved-praks:v1'

const listeners = new Set<() => void>()
const savedByUser = new Map<number, Saved>()
const progressByUser = new Map<number, PrakProgress>()
const readyUsers = new Set<number>()
// Отметки нужны и строке, и странице, а запрос один на всех.
const REFRESH_AGE_MS = 60_000
const refreshedAt = new Map<number, number>()
let sending: Promise<void> = Promise.resolve()


function storageKey(userId: number): string {
    return `astro-trainer:praks:v2:${userId}`
}

function readJson(key: string): unknown {
    try {
        return JSON.parse(localStorage.getItem(key) ?? 'null')
    } catch {
        return null
    }
}

function readIds(value: unknown): string[] {
    return Array.isArray(value)
        ? value.filter((id) => typeof id === 'string')
        : []
}

function getSaved(userId: number): Saved {
    const known = savedByUser.get(userId)

    if (known) {
        return known
    }

    const stored = readJson(storageKey(userId)) as Partial<Saved> | null
    const old = readIds(readJson(OLD_KEY))
    const saved: Saved = {
        solved: [...new Set([...readIds(stored?.solved), ...old])],
        started: readIds(stored?.started),
        waiting: {
            ...stored?.waiting,
            ...Object.fromEntries(old.map((id) => [id, true])),
        },
    }

    savedByUser.set(userId, saved)

    return saved
}

function change(userId: number, patch: Partial<Saved>) {
    const next = { ...getSaved(userId), ...patch }

    savedByUser.set(userId, next)
    progressByUser.delete(userId)

    try {
        localStorage.setItem(storageKey(userId), JSON.stringify(next))
        localStorage.removeItem(OLD_KEY)
    } catch {
        // Копии не будет, но на сервер отметка уйдёт.
    }

    listeners.forEach((listener) => listener())
}

function getProgress(userId: number): PrakProgress {
    const known = progressByUser.get(userId)

    if (known) {
        return known
    }

    const { solved, started } = getSaved(userId)
    const progress = {
        solved: new Set(solved),
        started: new Set(started),
        isReady: readyUsers.has(userId),
    }

    progressByUser.set(userId, progress)

    return progress
}

function subscribe(listener: () => void): () => void {
    listeners.add(listener)

    return () => {
        listeners.delete(listener)
    }
}


async function sendWaiting(userId: number, token: string) {
    for (const [id, isSolved] of Object.entries(getSaved(userId).waiting)) {
        await savePrakSolved(token, id, isSolved)

        const { [id]: latest, ...rest } = getSaved(userId).waiting

        // Пока запрос шёл, отметку могли снова изменить.
        if (latest === isSolved) {
            change(userId, { waiting: rest })
        }
    }
}

async function refresh(userId: number, token: string) {
    await sendWaiting(userId, token)

    const { items } = await getPrakWorks(token)
    const { waiting } = getSaved(userId)
    const solved = new Set(
        items
            .filter((item) => item.is_solved)
            .map((item) => item.task_id),
    )

    for (const [id, isSolved] of Object.entries(waiting)) {
        if (isSolved) {
            solved.add(id)
        } else {
            solved.delete(id)
        }
    }

    change(userId, {
        solved: [...solved],
        started: items
            .filter((item) => item.has_code)
            .map((item) => item.task_id),
    })
}

// По очереди: иначе старый ответ затёр бы новую отметку.
function enqueue(action: () => Promise<void>) {
    sending = sending.then(action).catch(() => {
        // Нет связи: отметка ждёт следующего раза.
    })
}


export function setPrakSolved(
    userId: number,
    taskId: string,
    isSolved: boolean,
) {
    const { solved, waiting } = getSaved(userId)

    change(userId, {
        solved: isSolved
            ? [...solved, taskId]
            : solved.filter((id) => id !== taskId),
        waiting: { ...waiting, [taskId]: isSolved },
    })

    // вход запоминаем сейчас: пока очередь идёт, может войти другой
    const token = getAccessToken()

    if (token) {
        enqueue(() => sendWaiting(userId, token))
    }
}


export function markPrakStarted(userId: number, taskId: string) {
    const { started } = getSaved(userId)

    if (!started.includes(taskId)) {
        change(userId, { started: [...started, taskId] })
    }
}


export function usePrakProgress(): PrakProgress {
    const userId = useAuth().user?.id

    useEffect(() => {
        const token = getAccessToken()

        if (
            token
            && userId !== undefined
            && Date.now() - (refreshedAt.get(userId) ?? 0) > REFRESH_AGE_MS
        ) {
            refreshedAt.set(userId, Date.now())
            enqueue(() => refresh(userId, token).catch((error: unknown) => {
                refreshedAt.delete(userId)

                throw error
            }).finally(() => {
                readyUsers.add(userId)
                change(userId, {})
            }))
        }
    }, [userId])

    return useSyncExternalStore(
        subscribe,
        () => userId === undefined ? EMPTY : getProgress(userId),
    )
}
