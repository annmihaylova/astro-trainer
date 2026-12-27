import { apiRequest } from './client'


export type PrakWorkRead = {
    task_id: string
    is_solved: boolean
    has_code: boolean
}

export type NotebookRead = {
    // пусто, пока код ни разу не сохраняли
    cells: string[]
    version: number
    saved_at: string | null
}


export function getPrakWorks(
    token: string,
): Promise<{ items: PrakWorkRead[] }> {
    return apiRequest('/progress/praks', { token })
}


export function savePrakSolved(
    token: string,
    taskId: string,
    isSolved: boolean,
): Promise<PrakWorkRead> {
    return apiRequest(`/progress/praks/${taskId}/solved`, {
        method: 'PUT',
        token,
        body: { is_solved: isSolved },
    })
}


export function getNotebook(
    token: string,
    taskId: string,
): Promise<NotebookRead> {
    return apiRequest(`/progress/praks/${taskId}/notebook`, { token })
}


/*
 * version — от какой версии правили код. Если на сервере уже
 * другая, он отвечает 409 и ничего не меняет.
 */
export function saveNotebook(
    token: string,
    taskId: string,
    cells: readonly string[],
    version: number,
    isLeaving: boolean,
): Promise<NotebookRead> {
    return apiRequest(`/progress/praks/${taskId}/notebook`, {
        method: 'PUT',
        token,
        body: { cells, version },
        isLeaving,
    })
}
