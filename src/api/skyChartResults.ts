import type {
    SkyChartTaskKind,
} from '../features/skycharts/exercise'
import type {
    SkyChartParameters,
} from '../features/skycharts/types'
import {
    forgetSkyChartResult,
    shareSkyChartResult,
} from '../progress/studyOverview'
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


// Линия — подписи двух её звёзд.
type LabelledLine = [string, string]

export type SkyChartComplaint = {
    constellation: string
    parameters: SkyChartParameters
    seed: number
    correct_lines: LabelledLine[]
    missing_lines: LabelledLine[]
    extra_lines: LabelledLine[]
    comment: string
}


// Письмо авторам: созвездие стоило засчитать.
export function sendSkyChartComplaint(
    token: string,
    complaint: SkyChartComplaint,
): Promise<null> {
    return apiRequest<null>(
        '/progress/skycharts/complaints',
        {
            method: 'POST',
            token,
            body: complaint,
        },
    )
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


export async function deleteSkyChartResult(
    token: string,
    resultId: number,
): Promise<{ message: string }> {
    const response = await apiRequest<{ message: string }>(
        `/progress/skycharts/${resultId}`,
        {
            method: 'DELETE',
            token,
        },
    )

    forgetSkyChartResult(token, resultId)

    return response
}


export async function saveSkyChartResult(
    token: string,
    result: SkyChartResultWrite,
): Promise<SkyChartResultRead> {
    const response = await apiRequest<SkyChartResultRead>(
        '/progress/skycharts',
        {
            method: 'POST',
            token,
            body: result,
        },
    )

    shareSkyChartResult(token, response)

    return response
}
