import { apiRequest } from './client'
import type {
    ProgressResetResponse,
} from './messierProgress'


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


export function saveBlitzProgress(
    token: string,
    progress: BlitzProgressWrite,
): Promise<BlitzProgressRead> {
    return apiRequest<BlitzProgressRead>(
        '/progress/blitz',
        {
            method: 'PUT',
            token,
            body: progress,
        },
    )
}


export function clearBlitzProgress(
    token: string,
): Promise<ProgressResetResponse> {
    return apiRequest<ProgressResetResponse>(
        '/progress/blitz',
        {
            method: 'DELETE',
            token,
        },
    )
}
