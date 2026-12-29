import { replaceBlitzProgress } from '../progress/studyOverview'
import { apiRequest } from './client'


export type BlitzProgressItem = {
    item_id: string
    streak: number
    correct_answers: number
    wrong_answers: number
    learned: boolean
}


export type BlitzProgressWrite = {
    items: BlitzProgressItem[]
    queue: string[]
}


export type BlitzProgressRead =
    BlitzProgressWrite & {
        has_saved_progress: boolean
    }


export function getBlitzProgress(
    token: string,
): Promise<BlitzProgressRead> {
    return apiRequest<BlitzProgressRead>(
        '/progress/blitz',
        {
            token,
        },
    )
}


export async function saveBlitzProgress(
    token: string,
    progress: BlitzProgressWrite,
): Promise<BlitzProgressRead> {
    const saved = await apiRequest<BlitzProgressRead>(
        '/progress/blitz',
        {
            method: 'PUT',
            token,
            body: progress,
        },
    )

    replaceBlitzProgress(token, progress.items)

    return saved
}
