/*
 * Последнее занятие: главная предлагает продолжить именно его.
 * У прака запоминается и задача.
 */
export type TrainingKey =
    | 'messier'
    | 'stars'
    | 'skycharts'
    | 'blitz'

export type LastTraining = TrainingKey | { taskId: string }


const STORAGE_KEY = 'astro-trainer:last-training:v1'
const PRAK_PREFIX = 'practice/'

const TRAINING_KEYS: readonly TrainingKey[] = [
    'messier',
    'stars',
    'skycharts',
    'blitz',
]


export function rememberTraining(training: LastTraining): void {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            typeof training === 'string'
                ? training
                : PRAK_PREFIX + training.taskId,
        )
    } catch {
        // Без localStorage главная предложит Мессье.
    }
}


export function getLastTraining(): LastTraining | null {
    try {
        const saved = localStorage.getItem(STORAGE_KEY)

        if (saved?.startsWith(PRAK_PREFIX)) {
            return { taskId: saved.slice(PRAK_PREFIX.length) }
        }

        return TRAINING_KEYS.find((key) => key === saved) ?? null
    } catch {
        return null
    }
}
