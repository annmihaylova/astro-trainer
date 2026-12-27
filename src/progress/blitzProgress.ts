import type {
    BlitzProgressItem,
} from '../api/blitzProgress'
import {
    blitzFormulaCategories,
    blitzFormulas,
    blitzLevels,
    defaultBlitzLevels,
} from '../data/blitzFormulas'
import type {
    BlitzFront,
    BlitzLevel,
} from '../data/blitzFormulas'
import type { Language } from '../i18n/language'
import { localizeBlitzFormula } from '../i18n/localizedData'
import {
    buildDeckOverview,
    indexProgressItems,
} from './deckOverview'
import type {
    DeckProgressOverview,
} from './deckOverview'
import type {
    CardProgressMap,
} from './spacedRepetition'


export type BlitzStudyCard = BlitzFront & {
    id: string
    sourceId: string
    category: string
    level: BlitzLevel
    tex: string
    note?: string
    details?: string[]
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
                        ...formulaLine,
                        id:
                            lineIds[index],
                        sourceId:
                            formula.id,
                        category:
                            formula.category,
                        level:
                            formula.level,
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


/*
 * Карточка с текстом на выбранном языке.
 * blitzStudyCards собираются один раз из русских
 * данных; id, категория, уровень и TeX остаются
 * прежними, меняются только подписи.
 */
export function localizeBlitzStudyCard(
    card: BlitzStudyCard,
    language: Language,
): BlitzStudyCard {
    if (language === 'ru') {
        return card
    }

    const formula = blitzFormulas.find(
        (item) => item.id === card.sourceId,
    )

    const lineIndex =
        lineIdsByFormulaId
            .get(card.sourceId)
            ?.indexOf(card.id)
            ?? -1

    if (!formula || lineIndex < 0) {
        return card
    }

    const localized =
        localizeBlitzFormula(formula, language)

    return {
        ...card,
        ...localized.formulas[lineIndex],
        note:
            localized.note,
        details:
            localized.details
                ? [...localized.details]
                : undefined,
    }
}


export const blitzCardIdSet:
    ReadonlySet<string> =
        new Set(
            blitzStudyCards.map(
                (card) => card.id,
            ),
        )


/*
 * Карточки колоды: выбранные разделы
 * и выбранные уровни одновременно.
 */
export function getBlitzCardIds(
    categories: readonly string[],
    levels: readonly BlitzLevel[],
): string[] {
    const categorySet =
        new Set(categories)

    const levelSet =
        new Set(levels)

    return blitzStudyCards
        .filter(
            (card) =>
                categorySet.has(
                    card.category,
                )
                && levelSet.has(
                    card.level,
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
 * Уровни тренажёра и списка «Все формулы»
 * хранятся отдельно: фильтр в списке не
 * должен незаметно менять колоду.
 */
const LEVELS_STORAGE_KEY =
    'astro-trainer:blitz-levels:v1'

const LIST_LEVELS_STORAGE_KEY =
    'astro-trainer:blitz-list-levels:v1'


/*
 * Прежние версии хранили отметки «знаю»
 * в localStorage. По новым правилам прогресс
 * начат с нуля, поэтому отметки оттуда больше
 * не читаются: из старых ключей берём только
 * выбор разделов, затем ключи удаляются.
 */
const LEGACY_STORAGE_KEYS = [
    'astro-trainer:blitz-formulas:v2',
    'astro-trainer:blitz-formulas:v3',
    'astro-trainer:blitz-formulas:v4',
] as const


type LegacyStoredState = {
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


export function clearLegacyBlitzStorage():
    void {
    for (const key of LEGACY_STORAGE_KEYS) {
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
            const parsed: unknown = JSON.parse(raw)

            /*
             * Формат: { selected, known }. known —
             * разделы, которые существовали, когда
             * выбор сохраняли. Разделы, появившиеся
             * позже (например «Константы»), включаем
             * автоматически, иначе их никто не увидит.
             * Старый формат — просто массив; тогда
             * считаем новым только раздел «Константы».
             */
            const isObject =
                parsed !== null
                && typeof parsed === 'object'
                && !Array.isArray(parsed)

            const selected = toStringArray(
                isObject
                    ? (parsed as { selected?: unknown }).selected
                    : parsed,
            )

            const known = isObject
                ? toStringArray(
                    (parsed as { known?: unknown }).known,
                )
                : blitzFormulaCategories.filter(
                    (category) =>
                        category !== 'Константы',
                )

            const appeared =
                blitzFormulaCategories.filter(
                    (category) =>
                        !known.includes(category),
                )

            const chosen = normalizeCategories([
                ...selected,
                ...appeared,
            ])

            // пустой выбор раньше был возможен, теперь это «все»
            return chosen.length > 0
                ? chosen
                : [...blitzFormulaCategories]
        }
    } catch {
        // Ниже возьмём разделы из старой версии.
    }

    for (
        const key of [
            ...LEGACY_STORAGE_KEYS,
        ].reverse()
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
             * Старые ключи удаляются после первого
             * сохранения прогресса, поэтому разделы
             * сразу сохраняются под новым ключом.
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
            JSON.stringify({
                selected: categories,
                known: blitzFormulaCategories,
            }),
        )
    } catch {
        // Разделы просто не запомнятся.
    }
}


const allBlitzLevels: readonly BlitzLevel[] =
    blitzLevels.map(
        (level) => level.value,
    )


// null — выбора ещё не было или он испорчен.
function readLevels(
    key: string,
): BlitzLevel[] | null {
    try {
        const parsed = JSON.parse(
            window.localStorage.getItem(key) ?? 'null',
        ) as { selected?: unknown, known?: unknown } | null

        if (parsed === null) {
            return null
        }

        const selected = toStringArray(parsed.selected)
        const known = toStringArray(parsed.known)

        /*
         * Формат как у разделов: { selected, known }.
         * Уровни, появившиеся после сохранения,
         * включаются автоматически; неизвестные
         * значения отбрасываются.
         */
        return allBlitzLevels.filter(
            (level) =>
                selected.includes(level)
                || !known.includes(level),
        )
    } catch {
        return null
    }
}


function writeLevels(
    key: string,
    levels: readonly BlitzLevel[],
): void {
    try {
        window.localStorage.setItem(
            key,
            JSON.stringify({
                selected: allBlitzLevels.filter(
                    (level) =>
                        levels.includes(level),
                ),
                known: allBlitzLevels,
            }),
        )
    } catch {
        // Уровни просто не запомнятся.
    }
}


export function loadBlitzLevels():
    BlitzLevel[] {
    const levels = readLevels(LEVELS_STORAGE_KEY)

    // пустой колоды не бывает
    return levels?.length ? levels : [...defaultBlitzLevels]
}


export function saveBlitzLevels(
    levels: readonly BlitzLevel[],
): void {
    writeLevels(LEVELS_STORAGE_KEY, levels)
}


// Пустой выбор — весь список.
export function loadBlitzListLevels():
    BlitzLevel[] {
    return readLevels(LIST_LEVELS_STORAGE_KEY) ?? []
}


export function saveBlitzListLevels(
    levels: readonly BlitzLevel[],
): void {
    writeLevels(LIST_LEVELS_STORAGE_KEY, levels)
}


export function serverItemsToBlitzProgress(
    items: readonly BlitzProgressItem[],
): CardProgressMap {
    const progress: CardProgressMap = {}

    for (const item of items) {
        if (!blitzCardIdSet.has(item.item_id)) {
            continue
        }

        progress[item.item_id] = {
            streak: item.streak,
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
    progress: CardProgressMap,
): BlitzProgressItem[] {
    return Object.entries(progress).map(
        ([itemId, cardProgress]) => ({
            item_id: itemId,
            streak: cardProgress.streak,
            correct_answers:
                cardProgress.correctAnswers,
            wrong_answers:
                cardProgress.wrongAnswers,
            learned: cardProgress.learned,
        }),
    )
}


/*
 * Сводка для полосы прогресса в профиле:
 * вся колода блица, без учёта выбранных
 * разделов и уровней.
 */
export function getBlitzProgressOverview(
    items: readonly BlitzProgressItem[],
): DeckProgressOverview {
    return buildDeckOverview(
        blitzStudyCards.map(
            (card) => card.id,
        ),
        indexProgressItems(items),
    )
}
