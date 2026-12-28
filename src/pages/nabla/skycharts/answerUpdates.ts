import type {
    BoundaryCrossingId,
    BoundaryCrossingsAnswer,
    ChartPoint,
    MessierAnswer,
    MessierMarkerAnswer,
    ReferencePointId,
    ReferencePointsAnswer,
    SkyChartSessionState,
    SkyChartTaskAnswer,
    StarMarkerAnswer,
    StarsAnswer,
} from '../../../features/skycharts/exercise'
import {
    BOUNDARY_CROSSING_GROUPS,
} from '../../../features/skycharts/exerciseLabels'
import type {
    SkyChartPlace,
} from '../../../features/skycharts/SkyChartSvg'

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
// Обозначение можно записать и до того, как звезда нашлась на карте.
export function changeStarDesignation(
    answer: StarsAnswer,
    starId: string,
    selectedDesignation: string,
): StarsAnswer {
    const marker = answer.markers.find(
        ({ selectedStarId }) => selectedStarId === starId,
    )

    return marker
        ? patchStarMarker(answer, marker.id, { selectedDesignation })
        : {
            ...answer,
            draftDesignations: {
                ...answer.draftDesignations,
                [starId]: selectedDesignation,
            },
        }
}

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

export type PointAnswer = (
    | ReferencePointsAnswer
    | BoundaryCrossingsAnswer
    | StarsAnswer
    | MessierAnswer
)

function toggled<TItem>(items: readonly TItem[], item: TItem) {
    return items.includes(item)
        ? items.filter((current) => current !== item)
        : [...items, item]
}

// У линии две точки. Третье нажатие переносит ближайшую из них.
function placeBoundaryPoint(
    answer: BoundaryCrossingsAnswer,
    groupId: string,
    point: ChartPoint,
): BoundaryCrossingsAnswer {
    const group = BOUNDARY_CROSSING_GROUPS.find(({ id }) => id === groupId)

    if (!group) {
        return answer
    }

    const placed = answer.markers.filter(
        ({ targetId }) => group.targetIds.includes(targetId),
    )
    const freeId = group.targetIds.find((targetId) => (
        !placed.some((marker) => marker.targetId === targetId)
    ))
    const nearest = [...placed].sort((first, second) => (
        Math.hypot(first.point.x - point.x, first.point.y - point.y)
        - Math.hypot(second.point.x - point.x, second.point.y - point.y)
    ))[0]

    return {
        ...upsertBoundaryMarker(
            answer,
            freeId ?? nearest.targetId,
            point,
        ),
        absentGroupIds: answer.absentGroupIds?.filter(
            (id) => id !== groupId,
        ),
    }
}

// Ставит отметку пункта или переносит уже стоящую.
export function placeTarget(
    answer: PointAnswer,
    targetId: string,
    { point, starId }: SkyChartPlace,
): PointAnswer {
    switch (answer.kind) {
        case 'reference-points':
            return upsertReferenceMarker(
                answer,
                targetId as ReferencePointId,
                point,
            )

        case 'boundary-crossings':
            return placeBoundaryPoint(answer, targetId, point)

        case 'messier':
            return upsertMessierMarker(answer, Number(targetId), point)

        case 'stars': {
            if (
                !starId
                || answer.markers.some((marker) => (
                    marker.catalogStarId === starId
                    && marker.selectedStarId
                    && marker.selectedStarId !== targetId
                ))
            ) {
                return answer
            }

            const current = answer.markers.find(
                (marker) => marker.selectedStarId === targetId,
            )

            return {
                ...answer,
                markers: [
                    ...answer.markers.filter((marker) => (
                        marker !== current
                        && marker.catalogStarId !== starId
                    )),
                    {
                        id: current?.id ?? newMarkerId('star'),
                        catalogStarId: starId,
                        selectedStarId: targetId,
                        selectedDesignation:
                            current?.selectedDesignation
                            ?? answer.draftDesignations?.[targetId]
                            ?? '',
                    },
                ],
                absentStarIds: answer.absentStarIds.filter(
                    (id) => id !== targetId,
                ),
            }
        }
    }
}

// Переносит готовую отметку: у линии их две, поэтому по id отметки.
export function moveMarker(
    answer: PointAnswer,
    markerId: string,
    { point, starId }: SkyChartPlace,
): PointAnswer {
    if (answer.kind === 'stars') {
        const isTaken = !starId || answer.markers.some((marker) => (
            marker.catalogStarId === starId
        ))

        return isTaken ? answer : {
            ...answer,
            markers: answer.markers.map((marker) => (
                marker.id === markerId
                    ? { ...marker, catalogStarId: starId }
                    : marker
            )),
        }
    }

    const move = <TMarker extends { id: string, point: ChartPoint }>(
        markers: readonly TMarker[],
    ) => markers.map((marker) => (
        marker.id === markerId ? { ...marker, point } : marker
    ))

    switch (answer.kind) {
        case 'reference-points':
            return { ...answer, markers: move(answer.markers) }

        case 'boundary-crossings':
            return { ...answer, markers: move(answer.markers) }

        case 'messier':
            return { ...answer, markers: move(answer.markers) }
    }
}

// «Нет на карте». Отметка пункта при этом снимается.
export function toggleTargetAbsent(
    answer: PointAnswer,
    targetId: string,
): PointAnswer {
    switch (answer.kind) {
        case 'reference-points':
            return toggleReferenceAbsent(answer, targetId as ReferencePointId)

        case 'messier':
            return toggleMessierAbsent(answer, Number(targetId))

        case 'stars':
            return toggleStarAbsent(answer, targetId)

        case 'boundary-crossings':
            return {
                ...withoutTarget(answer, targetId),
                absentGroupIds: toggled(
                    answer.absentGroupIds ?? [],
                    targetId,
                ),
            }
    }
}

// Снимает все отметки пункта.
export function withoutTarget<TAnswer extends PointAnswer>(
    answer: TAnswer,
    targetId: string,
): TAnswer {
    const group = BOUNDARY_CROSSING_GROUPS.find(({ id }) => id === targetId)
    const markers = answer.kind === 'reference-points'
        ? answer.markers.filter((marker) => marker.targetId !== targetId)
        : answer.kind === 'boundary-crossings'
            ? answer.markers.filter((marker) => (
                !group?.targetIds.includes(marker.targetId)
            ))
            : answer.kind === 'messier'
                ? answer.markers.filter((marker) => (
                    String(marker.messierNumber) !== targetId
                ))
                : answer.markers.filter((marker) => (
                    marker.selectedStarId !== targetId
                ))

    return { ...answer, markers }
}
