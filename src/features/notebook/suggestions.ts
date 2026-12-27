import { inferType } from './inferType'
import type { LiveAnswer, LiveQuestion } from './messages'
import { readQuestion, withoutText } from './question'
import type { Question } from './question'


// Собирает scripts/build-python-names.py.
export type PythonNames = {
    keywords: string[]
    builtins: string[]
    modules: Record<string, string[]>
    classes: Record<string, string[]>
    parameters: Record<string, string[]>
    fields: string[]
}

export type Suggestions = {
    // сколько символов до курсора заменить
    replaced: number
    items: string[]
    // что дописать после слова: = у параметра, кавычку у столбца
    ending: string
    endingItems: number
}

export type AskPython = (question: LiveQuestion) => Promise<LiveAnswer | null>

const MAX_ITEMS = 60

let namesPromise: Promise<PythonNames> | null = null

export function loadPythonNames(): Promise<PythonNames> {
    namesPromise ??= import('./pythonNames.json')
        .then((module) => module.default as PythonNames)
        .catch((error: unknown) => {
            namesPromise = null
            throw error
        })

    return namesPromise
}


// Имена, которые ученик завёл сам: последние — первыми.
function ownNames(code: string): string[] {
    const blank = withoutText(code)
    const found: string[] = []
    const patterns = [
        /^[ \t]*(\w+(?:[ \t]*,[ \t]*\w+)*)[ \t]*(?:[-+*/]|\*\*|\/\/)?=(?!=)/gm,
        /\bfor\s+\(?([\w\s,]+?)\)?\s+in\b/g,
        /^[ \t]*def\s+(\w+)/gm,
        /^[ \t]*def\s+\w+\(([^)]*)\)/gm,
        /^[ \t]*class\s+(\w+)/gm,
        /\bas\s+(\w+)/g,
        /^[ \t]*import\s+(\w+)[ \t]*$/gm,
        /^[ \t]*from\s+[\w.]+\s+import\s+\(?([\w\s,]+)/gm,
    ]

    for (const pattern of patterns) {
        for (const [, list] of blank.matchAll(pattern)) {
            for (const item of list.split(',')) {
                const name = item.trim().split(/\s*[=:]\s*|\s+as\s+/)[0]

                if (/^[A-Za-z_]\w*$/.test(name)) {
                    found.push(name)
                }
            }
        }
    }

    return found.reverse()
}

// Столбцы, которые уже встречались в коде.
function usedKeys(code: string): string[] {
    return [...code.matchAll(/\[\s*(["'])([^"'\n]+)\1\s*\]/g)]
        .map((match) => match[2])
        .reverse()
}


// Параметры функции, которую ученик написал сам.
function ownParameters(code: string, name: string): string[] {
    const list = new RegExp(`^[ \\t]*def\\s+${name}\\(([^)]*)\\)`, 'm')
        .exec(withoutText(code))?.[1]

    return list?.split(',')
        .map((item) => item.trim().split(/\s*[=:]\s*/)[0])
        .filter((item) => /^[A-Za-z_]\w*$/.test(item)) ?? []
}


function orderFields(answer: LiveAnswer, names: PythonNames): string[] {
    const rank = new Map(names.fields.map((name, index) => [name, index]))
    const rankOf = (name: string) => rank.get(name) ?? names.fields.length

    return [...answer.own, ...answer.names.toSorted((first, second) => (
        rankOf(first) - rankOf(second)
    ))]
}

async function collect(
    question: Question,
    code: string,
    // код выше строки с курсором
    above: string,
    files: readonly string[],
    names: PythonNames,
    ask: AskPython,
): Promise<{ items: string[], endingItems?: number, ending?: string }> {
    switch (question.kind) {
        case 'file':
            return { items: [...files], ending: question.quote }

        case 'key': {
            const live = await ask({ kind: 'keys', path: question.owner })

            return {
                items: live?.own.length ? live.own : usedKeys(code),
                ending: question.quote,
            }
        }

        case 'module':
            return { items: Object.keys(names.modules) }

        case 'member':
            return { items: names.modules[question.module] ?? [] }

        case 'field': {
            const live = await ask({ kind: 'fields', path: question.owner })

            const known = inferType(above, question.owner, names)
            const usual = !known
                ? []
                : 'path' in known
                    ? names.modules[known.path] ?? names.classes[
                        known.path.split('.').at(-1) ?? ''
                    ] ?? []
                    : 'object' in known && !('method' in known)
                        ? names.classes[known.object] ?? []
                        : []

            if (!live) {
                return { items: usual }
            }

            // порядок модуля известен, у объектов — общий
            return {
                items: known && 'path' in known && usual.length > 0
                    ? [...usual, ...live.names]
                    : orderFields(live, names),
            }
        }

        case 'name': {
            const parameters: string[] = []

            if (question.call) {
                const live = await ask({
                    kind: 'parameters',
                    path: question.call,
                })
                const name = question.call.split('.').at(-1) ?? ''
                const own = ownParameters(code, name)

                parameters.push(
                    ...own.length > 0 ? own : names.parameters[name] ?? [],
                    ...live?.names ?? [],
                )
            }

            const { prefix } = question
            const options = [...new Set(parameters)].filter(
                (name) => name.startsWith(prefix),
            )

            return {
                items: [
                    ...options,
                    // по одной букве подсказываем только параметры
                    ...prefix.length > 1 || options.length === 0
                        ? [
                            ...ownNames(code),
                            ...names.builtins,
                            ...names.keywords,
                        ]
                        : [],
                ],
                ending: '=',
                endingItems: options.length,
            }
        }
    }
}


/*
 * Подсказки для слова у курсора. before и after — ячейка до курсора
 * и после него, above — ячейки выше, code — весь код без этого слова.
 * isAsked — попросили сами, тогда хватит и пустого слова.
 */
export async function getSuggestions({
    before,
    after,
    above,
    code,
    files,
    isAsked,
    ask,
}: {
    before: string
    after: string
    above: string
    code: string
    files: readonly string[]
    isAsked: boolean
    ask: AskPython
}): Promise<Suggestions | null> {
    const question = readQuestion(before)

    if (!question) {
        return null
    }

    const { kind, prefix } = question
    const inCall = kind === 'name' && question.call !== null
    const enough = { name: inCall ? 1 : 2, module: 1, member: 0, field: 0, key: 0, file: 0 }

    if (
        (!isAsked && prefix.length < enough[kind])
        // курсор в середине слова: его правят, а не дописывают
        || (/^\w/.test(after) && kind !== 'key' && kind !== 'file')
    ) {
        return null
    }

    const names = await loadPythonNames()
    const {
        items,
        ending = '',
        endingItems = ending ? items.length : 0,
    } = await collect(
        question,
        code,
        `${above}\n${before.slice(0, before.lastIndexOf('\n') + 1)}`,
        files,
        names,
        ask,
    )

    if (kind === 'name' && !isAsked && prefix.length < 2 && !endingItems) {
        return null
    }

    const start = prefix.toLowerCase()
    const matching = [...new Set(items)].filter(
        (item) => item.toLowerCase().startsWith(start),
    )
    // точный регистр важнее, остальной порядок не меняется
    const sorted = kind === 'name' && endingItems > 0
        ? matching
        : [
            ...matching.filter((item) => item.startsWith(prefix)),
            ...matching.filter((item) => !item.startsWith(prefix)),
        ]
    const exact = sorted.includes(prefix) && endingItems === 0
        ? [prefix, ...sorted.filter((item) => item !== prefix)]
        : sorted
    const shown = exact.slice(0, MAX_ITEMS)

    // слово уже написано целиком, предлагать нечего
    if (
        shown.length === 0
        || (shown.length === 1 && shown[0] === prefix && !endingItems)
    ) {
        return null
    }

    return {
        replaced: prefix.length,
        items: shown,
        ending: after.startsWith(ending) ? '' : ending,
        endingItems,
    }
}
