import type {
    BoundaryCrossingId,
    BoundaryCrossingsAnswer,
    ChartPoint,
    MessierAnswer,
    MessierMarkerAnswer,
    ReferencePointId,
    ReferencePointsAnswer,
    SkyChartExerciseTask,
    SkyChartSessionState,
    SkyChartTaskAnswer,
    StarMarkerAnswer,
    StarsAnswer,
} from '../../../features/skycharts/exercise'
import {
    BOUNDARY_CROSSING_GROUPS,
} from '../../../features/skycharts/exerciseLabels'

// Чистые функции изменения ответов. Страница применяет их через
// функциональное обновление сессии.

export type StarMarkerPatch = Partial<Pick<
    StarMarkerAnswer,
    'selectedStarId' | 'selectedDesignation'
>>

export function newMarkerId(prefix: string) {
    if (
        typeof crypto !== 'undefined'
        && typeof crypto.randomUUID === 'function'
    ) {
        return `${prefix}-${crypto.randomUUID()}`
    }

    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export function defaultPointTargetId(task: SkyChartExerciseTask | null) {
    if (task?.kind === 'reference-points') {
        return task.pointIds[0] ?? null
    }

    if (task?.kind === 'boundary-crossings') {
        return BOUNDARY_CROSSING_GROUPS[0]?.id ?? null
    }

    if (task?.kind === 'messier') {
        return task.messierNumbers[0] !== undefined
            ? String(task.messierNumbers[0])
            : null
    }

    return null
}

export function isPointTargetValid(
    task: SkyChartExerciseTask | null,
    targetId: string | null,
) {
    if (!task || targetId === null) {
        return false
    }

    if (task.kind === 'reference-points') {
        return task.pointIds.some((pointId) => pointId === targetId)
    }

    if (task.kind === 'boundary-crossings') {
        return BOUNDARY_CROSSING_GROUPS.some(
            (group) => group.id === targetId,
        )
    }

    if (task.kind === 'messier') {
        return task.messierNumbers.some(
            (number) => String(number) === targetId,
        )
    }

    return false
}

export function withoutMarker<
    TAnswer extends { markers: readonly { id: string }[] },
>(
    answer: TAnswer,
    markerId: string,
): TAnswer {
    if (!answer.markers.some((marker) => marker.id === markerId)) {
        return answer
    }

    return {
        ...answer,
        markers: answer.markers.filter(
            (marker) => marker.id !== markerId,
        ),
    }
}

export function replaceTaskAnswer(
    session: SkyChartSessionState,
    taskId: string,
    answer: SkyChartTaskAnswer,
): SkyChartSessionState {
    return {
        ...session,
        answersByTaskId: {
            ...session.answersByTaskId,
            [taskId]: answer,
        },
        updatedAt: new Date().toISOString(),
    }
}

export function upsertReferenceMarker(
    answer: ReferencePointsAnswer,
    targetId: ReferencePointId,
    point: ChartPoint,
): ReferencePointsAnswer {
    const nextMarker = {
        id: `reference-${targetId}`,
        targetId,
        point,
    }

    return {
        ...answer,
        markers: [
            ...answer.markers.filter(
                (marker) => marker.targetId !== targetId,
            ),
            nextMarker,
        ],
        absentPointIds: answer.absentPointIds.filter(
            (pointId) => pointId !== targetId,
        ),
    }
}

export function upsertBoundaryMarker(
    answer: BoundaryCrossingsAnswer,
    targetId: BoundaryCrossingId,
    point: ChartPoint,
): BoundaryCrossingsAnswer {
    return {
        ...answer,
        markers: [
            ...answer.markers.filter(
                (marker) => marker.targetId !== targetId,
            ),
            {
                id: `boundary-${targetId}`,
                targetId,
                point,
            },
        ],
    }
}

export function upsertMessierMarker(
    answer: MessierAnswer,
    messierNumber: number,
    point: ChartPoint,
): MessierAnswer {
    const nextMarker: MessierMarkerAnswer = {
        id: `messier-${messierNumber}`,
        messierNumber,
        point,
    }

    return {
        ...answer,
        markers: [
            ...answer.markers.filter(
                (marker) => marker.messierNumber !== messierNumber,
            ),
            nextMarker,
        ],
        absentMessierNumbers: answer.absentMessierNumbers.filter(
            (number) => number !== messierNumber,
        ),
    }
}

export function toggleReferenceAbsent(
    answer: ReferencePointsAnswer,
    pointId: ReferencePointId,
): ReferencePointsAnswer {
    const isAbsent = answer.absentPointIds.includes(pointId)

    return {
        ...answer,
        markers: isAbsent
            ? answer.markers
            : answer.markers.filter(
                (marker) => marker.targetId !== pointId,
            ),
        absentPointIds: isAbsent
            ? answer.absentPointIds.filter(
                (currentId) => currentId !== pointId,
            )
            : [...answer.absentPointIds, pointId],
    }
}

export function toggleMessierAbsent(
    answer: MessierAnswer,
    messierNumber: number,
): MessierAnswer {
    const isAbsent = answer.absentMessierNumbers.includes(messierNumber)

    return {
        ...answer,
        markers: isAbsent
            ? answer.markers
            : answer.markers.filter(
                (marker) => marker.messierNumber !== messierNumber,
            ),
        absentMessierNumbers: isAbsent
            ? answer.absentMessierNumbers.filter(
                (number) => number !== messierNumber,
            )
            : [...answer.absentMessierNumbers, messierNumber],
    }
}

export function toggleStarAbsent(
    answer: StarsAnswer,
    starId: string,
): StarsAnswer {
    const currentlyAbsent = answer.absentStarIds.includes(starId)

    return {
        ...answer,
        markers: currentlyAbsent
            ? answer.markers
            : answer.markers.filter(
                (marker) => marker.selectedStarId !== starId,
            ),
        absentStarIds: currentlyAbsent
            ? answer.absentStarIds.filter(
                (currentId) => currentId !== starId,
            )
            : [...answer.absentStarIds, starId],
    }
}

// Выбор каталожной звезды для отметки: одна и та же звезда колоды
// не может быть выбрана дважды.
export function patchStarMarker(
    answer: StarsAnswer,
    markerId: string,
    patch: StarMarkerPatch,
): StarsAnswer {
    if (
        patch.selectedStarId
        && answer.markers.some((marker) => (
            marker.id !== markerId
            && marker.selectedStarId === patch.selectedStarId
        ))
    ) {
        return answer
    }

    return {
        ...answer,
        markers: answer.markers.map((marker) => (
            marker.id === markerId
                ? { ...marker, ...patch }
                : marker
        )),
        absentStarIds: patch.selectedStarId
            ? answer.absentStarIds.filter(
                (starId) => starId !== patch.selectedStarId,
            )
            : answer.absentStarIds,
    }
}
