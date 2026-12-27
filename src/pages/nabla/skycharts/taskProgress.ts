import { isDesignationComplete } from '../../../features/skycharts/bayer'
import type {
    SkyChartExerciseTask,
    SkyChartTaskAnswer,
} from '../../../features/skycharts/exercise'

/*
 * Сколько в задании уже отвечено. У астеризмов заранее
 * не известно, сколько созвездий видно, поэтому total нет.
 */
export function countAnswered(
    task: SkyChartExerciseTask,
    answer: SkyChartTaskAnswer | undefined,
): { done: number, total: number | null, isComplete: boolean } {
    const { done, total } = count(task, answer)

    return {
        done,
        total,
        // Звезда без обозначения отмечена, но ответ на неё не полный.
        isComplete: done >= (total ?? 1) && !(
            answer?.kind === 'stars'
            && answer.markers.some((marker) => (
                !isDesignationComplete(marker.selectedDesignation)
            ))
        ),
    }
}

function count(
    task: SkyChartExerciseTask,
    answer: SkyChartTaskAnswer | undefined,
): { done: number, total: number | null } {
    if (
        task.kind === 'reference-points'
        && answer?.kind === 'reference-points'
    ) {
        return {
            done: answer.markers.length + answer.absentPointIds.length,
            total: task.pointIds.length,
        }
    }

    if (
        task.kind === 'boundary-crossings'
        && answer?.kind === 'boundary-crossings'
    ) {
        return {
            done: answer.markers.length
                + 2 * (answer.absentGroupIds?.length ?? 0),
            total: task.crossingIds.length,
        }
    }

    if (task.kind === 'stars' && answer?.kind === 'stars') {
        return {
            done: (
                answer.markers.filter(
                    (marker) => marker.selectedStarId,
                ).length
                + answer.absentStarIds.length
            ),
            total: task.starIds.length,
        }
    }

    if (task.kind === 'messier' && answer?.kind === 'messier') {
        return {
            done: (
                answer.markers.length
                + answer.absentMessierNumbers.length
            ),
            total: task.messierNumbers.length,
        }
    }

    if (task.kind === 'orientation' && answer?.kind === 'orientation') {
        return {
            done: (
                Number(answer.latitudeDeg !== null)
                + Number(answer.siderealTimeHours !== null)
            ),
            total: Number(task.askLatitude) + Number(task.askSiderealTime),
        }
    }

    return {
        done: answer?.kind === 'asterisms' ? answer.lines.length : 0,
        total: null,
    }
}
