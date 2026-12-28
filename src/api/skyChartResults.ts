import type {
    SkyChartTaskKind,
} from '../features/skycharts/exercise'
import type {
    SkyChartParameters,
} from '../features/skycharts/types'
import { apiRequest } from './client'


export type SkyChartTaskScore = {
    kind: SkyChartTaskKind
    earned: number
    max: number
    // Созвездия карты: true — нарисовано верно. Есть только
    // у задания на астеризмы, у старых результатов нет.
    constellations?: Record<string, boolean> | null
}


export type SkyChartResultWrite = {
    exercise_id: string
    // session.checkedAt: по нему и exercise_id сервер
    // узнаёт повторную отправку той же проверки.
    session_checked_at: string
    seed: number
    parameters: SkyChartParameters
    earned_score: number
    max_score: number
    tasks: SkyChartTaskScore[]
}


export type SkyChartResultRead =
    SkyChartResultWrite & {
        id: number
        checked_at: string
    }


export type SkyChartResultsRead = {
    items: SkyChartResultRead[]
    total: number
}


export function getSkyChartResults(
    token: string,
): Promise<SkyChartResultsRead> {
    return apiRequest<SkyChartResultsRead>(
        '/progress/skycharts',
        {
            token,
        },
    )
}


export function deleteSkyChartResult(
    token: string,
    resultId: number,
): Promise<{ message: string }> {
    return apiRequest<{ message: string }>(
        `/progress/skycharts/${resultId}`,
        {
            method: 'DELETE',
            token,
        },
    )
}


export function saveSkyChartResult(
    token: string,
    result: SkyChartResultWrite,
): Promise<SkyChartResultRead> {
    return apiRequest<SkyChartResultRead>(
        '/progress/skycharts',
        {
            method: 'POST',
            token,
            body: result,
        },
    )
}
