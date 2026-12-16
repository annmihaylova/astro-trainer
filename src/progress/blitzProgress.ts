import type {
    BlitzProgressItem,
} from '../api/blitzProgress'
import {
    blitzFormulaCategories,
    blitzFormulas,
} from '../data/blitzFormulas'


export type BlitzStudyCard = {
    id: string
    sourceId: string
    category: string
    title: string
    label?: string
    tex: string
    note?: string
    details?: string[]
}


export type BlitzCardProgress = {
    correctAnswers: number
    wrongAnswers: number
    learned: boolean
}


export type BlitzProgressMap = Record<
    string,
    BlitzCardProgress
>


export type BlitzProgressOverview = {
    total: number
    learned: number
    inProgress: number
    notStarted: number
    requiredStreak: number
    inProgressStreakCounts: number[]
}


/*
 * Короткий хэш FNV-1a от TeX-строки.
 *
 * Благодаря ему id карточки не меняется,
 * если формулы внутри группы переставили
 * или удалили соседнюю строку, а прогресс
 * не «переезжает» на другую формулу.
 */
function hashTex(tex: string): string {
    let hash = 0x811c9dc5

    for (const char of tex.replace(/\s+/g, '')) {
        hash ^= char.codePointAt(0) ?? 0
        hash = Math.imul(hash, 0x01000193)
    }

    return (hash >>> 0).toString(36)
}


function getFormulaLineIds(
    formulaId: string,
    lines: readonly { tex: string }[],
): string[] {
    const usedIds = new Set<string>()

    return lines.map((line) => {
        const baseId =
            `${formulaId}--${hashTex(line.tex)}`

        let id = baseId
        let suffix = 2

        while (usedIds.has(id)) {
            id = `${baseId}-${suffix}`
            suffix += 1
        }

        usedIds.add(id)

        return id
    })
}


/*
 * id строк каждой группы формул
 * в порядке их следования в данных.
 */
const lineIdsByFormulaId =
    new Map(
        blitzFormulas.map((formula) => [
            formula.id,
            getFormulaLineIds(
                formula.id,
                formula.formulas,
            ),
        ]),
    )


export const blitzStudyCards:
    readonly BlitzStudyCard[] =
        blitzFormulas.flatMap(
            (formula) => {
                const lineIds =
                    lineIdsByFormulaId.get(
                        formula.id,
                    ) ?? []

                return formula.formulas.map(
                    (formulaLine, index) => ({
                        id:
                            lineIds[index],
                        sourceId:
                            formula.id,
                        category:
                            formula.category,
                        title:
                            formula.title,
                        label:
                            formulaLine.label,
                        tex:
                            formulaLine.tex,
                        note:
                            formula.note,
                        details:
                            formula.details
                                ? [...formula.details]
                                : undefined,
                    }),
                )
            },
        )


export const blitzCardIdSet:
    ReadonlySet<string> =
        new Set(
            blitzStudyCards.map(
                (card) => card.id,
            ),
        )


export function getBlitzCardIdsForCategories(
    categories: readonly string[],
): string[] {
    const categorySet =
        new Set(categories)

    return blitzStudyCards
        .filter(
            (card) =>
                categorySet.has(
                    card.category,
                ),
        )
        .map(
            (card) => card.id,
        )
}


/*
 * Выбранные разделы хранятся только
 * в браузере: это настройка устройства,
 * а не прогресс.
 */
const CATEGORIES_STORAGE_KEY =
    'astro-trainer:blitz-categories:v1'


/*
 * Прежние версии хранили весь прогресс
 * блица только в localStorage:
 * v2 — одна карточка на группу формул (id группы);
 * v3 — карточка на строку: "<группа>--<номер строки>";
 * v4 — карточка на строку: "<группа>--<хэш формулы>".
 */
const LEGACY_STORAGE_KEYS = {
    v2: 'astro-trainer:blitz-formulas:v2',
    v3: 'astro-trainer:blitz-formulas:v3',
    v4: 'astro-trainer:blitz-formulas:v4',
} as const


type LegacyVersion =
    keyof typeof LEGACY_STORAGE_KEYS


type LegacyStoredState = {
    mastered?: unknown
    categories?: unknown
}


function readLegacyState(
    key: string,
): LegacyStoredState | null {
    try {
        const raw =
            window.localStorage.getItem(key)

        if (!raw) {
            return null
        }

        const parsed: unknown =
            JSON.parse(raw)

        return (
            parsed !== null
            && typeof parsed === 'object'
        )
            ? parsed as LegacyStoredState
            : null
    } catch {
        return null
    }
}


function toStringArray(
    value: unknown,
): string[] {
    return Array.isArray(value)
        ? value.filter(
            (item): item is string =>
                typeof item === 'string',
        )
        : []
}


function legacyIdToCardIds(
    version: LegacyVersion,
    legacyId: string,
): string[] {
    if (version === 'v2') {
        /*
         * Выучена целая группа формул.
         */
        return lineIdsByFormulaId.get(
            legacyId,
        ) ?? []
    }

    if (version === 'v3') {
        /*
         * "<группа>--<номер строки>".
         */
        const match =
            /^(.+)--(\d+)$/.exec(legacyId)

        const lineId = match
            ? lineIdsByFormulaId.get(
                  match[1],
              )?.[Number(match[2])]
            : undefined

        return lineId ? [lineId] : []
    }

    return blitzCardIdSet.has(legacyId)
        ? [legacyId]
        : []
}


/*
 * Собирает карточки, отмеченные как
 * известные в старых локальных версиях,
 * в виде id текущих карточек.
 */
export function readLegacyLearnedCardIds():
    string[] {
    const learned = new Set<string>()

    for (const [version, key] of Object.entries(
        LEGACY_STORAGE_KEYS,
    ) as [LegacyVersion, string][]) {
        const state = readLegacyState(key)

        for (const legacyId of toStringArray(
            state?.mastered,
        )) {
            for (const cardId of legacyIdToCardIds(
                version,
                legacyId,
            )) {
                learned.add(cardId)
            }
        }
    }

    return [...learned]
}


export function clearLegacyBlitzStorage():
    void {
    for (const key of Object.values(
        LEGACY_STORAGE_KEYS,
    )) {
        try {
            window.localStorage.removeItem(key)
        } catch {
            // Старые ключи просто останутся.
        }
    }
}


function normalizeCategories(
    categories: readonly string[],
): string[] {
    const normalized =
        blitzFormulaCategories.filter(
            (category) =>
                categories.includes(category),
        )

    return normalized.length > 0
        ? normalized
        : [...blitzFormulaCategories]
}


export function loadBlitzCategories():
    string[] {
    try {
        const raw =
            window.localStorage.getItem(
                CATEGORIES_STORAGE_KEY,
            )

        if (raw) {
            return normalizeCategories(
                toStringArray(
                    JSON.parse(raw),
                ),
            )
        }
    } catch {
        // Ниже возьмём разделы из старой версии.
    }

    for (
        const key of Object.values(
            LEGACY_STORAGE_KEYS,
        ).reverse()
    ) {
        const categories = toStringArray(
            readLegacyState(key)?.categories,
        )

        if (categories.length > 0) {
            const normalized =
                normalizeCategories(
                    categories,
                )

            /*
             * Старые ключи удаляются после переноса
             * прогресса, поэтому разделы сразу
             * сохраняются под новым ключом.
             */
            saveBlitzCategories(normalized)

            return normalized
        }
    }

    return [...blitzFormulaCategories]
}


export function saveBlitzCategories(
    categories: readonly string[],
): void {
    try {
        window.localStorage.setItem(
            CATEGORIES_STORAGE_KEY,
            JSON.stringify(categories),
        )
    } catch {
        // Разделы просто не запомнятся.
    }
}


export function serverItemsToBlitzProgress(
    items: readonly BlitzProgressItem[],
): BlitzProgressMap {
    const progress: BlitzProgressMap = {}

    for (const item of items) {
        if (!blitzCardIdSet.has(item.item_id)) {
            continue
        }

        progress[item.item_id] = {
            correctAnswers:
                item.correct_answers,
            wrongAnswers:
                item.wrong_answers,
            learned: item.learned,
        }
    }

    return progress
}


export function blitzProgressToServerItems(
    progress: BlitzProgressMap,
): BlitzProgressItem[] {
    return Object.entries(progress).map(
        ([itemId, cardProgress]) => ({
            item_id: itemId,
            correct_answers:
                cardProgress.correctAnswers,
            wrong_answers:
                cardProgress.wrongAnswers,
            learned: cardProgress.learned,
        }),
    )
}


export function getBlitzProgressOverview(
    items: readonly BlitzProgressItem[],
): BlitzProgressOverview {
    const progress =
        serverItemsToBlitzProgress(items)

    let learned = 0
    let inProgress = 0

    for (const cardProgress of Object.values(
        progress,
    )) {
        if (cardProgress.learned) {
            learned += 1
        } else if (
            cardProgress.correctAnswers > 0
            || cardProgress.wrongAnswers > 0
        ) {
            inProgress += 1
        }
    }

    const total = blitzStudyCards.length

    return {
        total,
        learned,
        inProgress,
        notStarted:
            total - learned - inProgress,
        /*
         * В блице карточка выучена после
         * первого «знаю», поэтому у «в процессе»
         * один уровень: карточки с ошибками.
         */
        requiredStreak: 2,
        inProgressStreakCounts: [inProgress],
    }
}
