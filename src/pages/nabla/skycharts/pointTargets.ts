import type { Star } from '../../../data/stars'
import { isDesignationComplete } from '../../../features/skycharts/bayer'
import type {
    SkyChartExerciseTask,
    SkyChartTaskAnswer,
} from '../../../features/skycharts/exercise'
import {
    BOUNDARY_CROSSING_GROUPS,
    REFERENCE_POINT_LABELS,
    REFERENCE_POINT_NAMES,
} from '../../../features/skycharts/exerciseLabels'
import type {
    SkyChartPlacing,
    SkyChartSnap,
} from '../../../features/skycharts/SkyChartSvg'
import type { Language } from '../../../i18n/language'
import { starName } from '../../../i18n/localizedData'
import { defineText } from '../../../i18n/text'
import type { PointAnswer } from './answerUpdates'


/*
 * Задания, где пункты расставляют по карте, устроены одинаково:
 * список пунктов, один из них текущий, у каждого отметка
 * на карте или «нет на карте».
 */
export type PointTarget = {
    id: string
    // коротко, на плитке и у отметки
    label: string
    // полностью, для текущего пункта
    name: string
    markerCount: number
    // сколько отметок нужно: у линии их две
    markerTotal: number
    absent: boolean
    // звезда стоит, но обозначение не дописано
    lacksDesignation?: boolean
}

const names = defineText<{
    boundary: Readonly<Record<string, string>>
}>({
    ru: {
        boundary: {
            'celestial-equator': 'Небесный экватор',
            'galactic-equator': 'Галактический экватор',
            ecliptic: 'Эклиптика',
        },
    },
    en: {
        boundary: {
            'celestial-equator': 'Celestial equator',
            'galactic-equator': 'Galactic equator',
            ecliptic: 'Ecliptic',
        },
    },
})


export function isPointAnswer(
    answer: SkyChartTaskAnswer | null | undefined,
): answer is PointAnswer {
    return answer?.kind === 'reference-points'
        || answer?.kind === 'boundary-crossings'
        || answer?.kind === 'stars'
        || answer?.kind === 'messier'
}

export function buildPointTargets(
    task: SkyChartExerciseTask | null,
    answer: SkyChartTaskAnswer | null | undefined,
    starDeckById: ReadonlyMap<string, Star>,
    language: Language,
): readonly PointTarget[] {
    if (
        task?.kind === 'reference-points'
        && answer?.kind === 'reference-points'
    ) {
        return task.pointIds.map((id) => ({
            id,
            label: REFERENCE_POINT_LABELS[id],
            name: REFERENCE_POINT_NAMES[language][id],
            markerCount: Number(answer.markers.some(
                (marker) => marker.targetId === id,
            )),
            markerTotal: 1,
            absent: answer.absentPointIds.includes(id),
        }))
    }

    if (
        task?.kind === 'boundary-crossings'
        && answer?.kind === 'boundary-crossings'
    ) {
        return BOUNDARY_CROSSING_GROUPS
            .filter(({ targetIds }) => (
                targetIds.some((id) => task.crossingIds.includes(id))
            ))
            .map(({ id, label, targetIds }) => ({
                id,
                label,
                name: names[language].boundary[id],
                markerCount: answer.markers.filter(
                    (marker) => targetIds.includes(marker.targetId),
                ).length,
                markerTotal: targetIds.length,
                absent: answer.absentGroupIds?.includes(id) ?? false,
            }))
    }

    if (task?.kind === 'messier' && answer?.kind === 'messier') {
        return task.messierNumbers.map((number) => ({
            id: String(number),
            label: `M${number}`,
            name: `M${number}`,
            markerCount: Number(answer.markers.some(
                (marker) => marker.messierNumber === number,
            )),
            markerTotal: 1,
            absent: answer.absentMessierNumbers.includes(number),
        }))
    }

    if (task?.kind === 'stars' && answer?.kind === 'stars') {
        return task.starIds.flatMap((id) => {
            const star = starDeckById.get(id)

            if (!star) {
                return []
            }

            const name = starName(star, language)
            const marker = answer.markers.find(
                ({ selectedStarId }) => selectedStarId === id,
            )

            return [{
                id,
                label: name,
                name,
                markerCount: Number(Boolean(marker)),
                markerTotal: 1,
                absent: answer.absentStarIds.includes(id),
                lacksDesignation: marker
                    && !isDesignationComplete(marker.selectedDesignation),
            }]
        })
    }

    return []
}

export function isTargetDone(target: PointTarget) {
    return target.absent || target.markerCount >= target.markerTotal
}

// Следующий пункт без ответа, по кругу, а за ними — звёзды
// без обозначения. null — отвечено на все.
export function nextTargetId(
    targets: readonly PointTarget[],
    fromId: string | null,
): string | null {
    const start = targets.findIndex(({ id }) => id === fromId) + 1

    const others = [...targets.slice(start), ...targets.slice(0, start)]
        .filter(({ id }) => id !== fromId)

    return (
        others.find((target) => !isTargetDone(target))
        ?? others.find((target) => target.lacksDesignation)
    )?.id ?? null
}


const STYLES: Readonly<Record<
    PointAnswer['kind'],
    Omit<SkyChartPlacing, 'label'> & { snap: SkyChartSnap }
>> = {
    'reference-points': { shape: 'cross', snap: 'free' },
    'boundary-crossings': {
        shape: 'dot',
        labelPlacement: 'inward',
        snap: 'rim',
    },
    stars: { shape: 'cross', snap: 'star' },
    messier: { shape: 'triangle', snap: 'free' },
}

export function targetStyle(kind: PointAnswer['kind']) {
    return STYLES[kind]
}
