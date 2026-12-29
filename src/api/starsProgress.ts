import { forgetProgress, shareProgress } from '../progress/studyOverview'
import { apiRequest } from './client'


export type StarsStudyMode =
    | 'main'
    | 'all'


export type StarsPromptKind =
    | 'name'
    | 'position'


export type StarsProgressItem = {
    item_id: string
    streak: number
    correct_answers: number
    wrong_answers: number
    learned: boolean
    next_prompt_kind: StarsPromptKind
}


export type StarsProgressWrite = {
    items: StarsProgressItem[]
    queue: string[]
}


export type StarsProgressRead =
    StarsProgressWrite & {
        has_saved_progress: boolean
    }


export type StarsProgressResetResponse = {
    message: string
}


export function getStarsProgress(
    token: string,
    mode: StarsStudyMode,
): Promise<StarsProgressRead> {
    return apiRequest<StarsProgressRead>(
        `/progress/stars/${mode}`,
        {
            token,
        },
    )
}


export async function saveStarsProgress(
    token: string,
    mode: StarsStudyMode,
    progress: StarsProgressWrite,
): Promise<StarsProgressRead> {
    const saved = await apiRequest<StarsProgressRead>(
        `/progress/stars/${mode}`,
        {
            method: 'PUT',
            token,
            body: progress,
        },
    )

    shareProgress(token, 'stars', progress.items)

    return saved
}


/*
 * Сбрасывает выбранные звёзды и, если передан
 * progress, в той же транзакции сохраняет новое
 * состояние режима.
 */
export async function clearStarsProgress(
    token: string,
    mode: StarsStudyMode,
    itemIds: readonly string[],
    progress?: StarsProgressWrite,
): Promise<StarsProgressResetResponse> {
    const response = await apiRequest<StarsProgressResetResponse>(
        `/progress/stars/${mode}/reset`,
        {
            method: 'POST',
            token,
            body: {
                item_ids: itemIds,
                progress,
            },
        },
    )

    forgetProgress(token, 'stars', itemIds)
    shareProgress(token, 'stars', progress?.items ?? [])

    return response
}
