import { highlight } from './highlight'
import type { CodePart } from './highlight'


/*
 * Что пишут у курсора. prefix — уже набранная часть слова,
 * от неё и отсчитывается замена.
 */
export type Question = { prefix: string } & (
    // имя переменной; call — функция, в чьих скобках начат аргумент
    | { kind: 'name', call: string | null }
    // поле объекта или модуля: df.me|
    | { kind: 'field', owner: string }
    // столбец или ключ: df['ma|
    | { kind: 'key', owner: string, quote: string }
    // имя файла: read_csv('da|
    | { kind: 'file', quote: string }
    // import sci|
    | { kind: 'module' }
    // from scipy.optimize import cu|
    | { kind: 'member', module: string }
)

const READS_FILE = /(?:\bopen|read\w*|load\w*|genfromtxt|getdata|imread)\(\s*$/
const NEW_NAME = /\b(?:def|class|as|for|lambda|global)\s+\w*$/


const OPENING: Record<string, string> = { ')': '(', ']': '[', '}': '{' }

/*
 * Начало выражения, которое кончается в end: имена через точку,
 * вызовы и индексы. Скобки считаются по коду без строк, поэтому
 * строки заранее заменены пробелами той же длины.
 */
function expressionStart(blank: string, end: number): number {
    let start = end

    while (start > 0) {
        const char = blank[start - 1]

        if (/[\w.]/.test(char)) {
            start -= 1
        } else if (
            (char === ')' || char === ']')
            // скобка после имени — вызов; перед именем её быть не может
            && !/\w/.test(blank[start] ?? '')
        ) {
            const open = openingBracket(blank, start - 1)

            if (open < 0) {
                return start
            }

            start = open
        } else {
            break
        }
    }

    return start
}

function openingBracket(blank: string, close: number): number {
    let depth = 0

    for (let index = close; index >= 0; index -= 1) {
        if (blank[index] in OPENING) {
            depth += 1
        } else if ('([{'.includes(blank[index])) {
            depth -= 1

            if (depth === 0) {
                return index
            }
        }
    }

    return -1
}

// Функция, внутри скобок которой стоит курсор.
function enclosingCall(code: string, blank: string): string | null {
    let depth = 0

    for (let index = blank.length - 1; index >= 0; index -= 1) {
        if (blank[index] in OPENING) {
            depth += 1
        } else if ('([{'.includes(blank[index])) {
            if (depth === 0) {
                return blank[index] === '('
                    ? code.slice(expressionStart(blank, index), index) || null
                    : null
            }

            depth -= 1
        }
    }

    return null
}

const isText = ({ className }: CodePart) => (
    className === 's1' || className === 'c1'
)

// Строки и комментарии пробелами: скобки в них не считаются.
export function withoutText(code: string): string {
    return highlight(code)
        .map((part) => (
            isText(part) ? part.text.replace(/[^\n]/g, ' ') : part.text
        ))
        .join('')
}

// Незакрытая строка, в которой стоит курсор.
function openString(part: CodePart) {
    const [opening = '', quote = ''] = (
        /^\w*("""|'''|"|')/.exec(part.text) ?? []
    )
    const body = part.text.slice(opening.length)
    const isClosed = body.replace(/\\./g, '  ').endsWith(quote)

    return isClosed ? null : { quote, body }
}


export function readQuestion(before: string): Question | null {
    const last = highlight(before).findLast(({ text }) => text !== '')

    if (!last || last.className === 'c1') {
        return null
    }

    const string = last.className === 's1' ? openString(last) : null

    if (string) {
        const { quote, body: prefix } = string
        const outside = before.slice(0, -last.text.length)
        const blank = withoutText(outside)
        // df['a'] или df[['a', 'b']]
        const bracket = /\[?\[[\s,]*$/.exec(blank)

        if (quote.length > 1 || prefix.includes('\n')) {
            return null
        }

        if (bracket) {
            const owner = outside.slice(
                expressionStart(blank, bracket.index),
                bracket.index,
            )

            return owner ? { kind: 'key', owner, quote, prefix } : null
        }

        return READS_FILE.test(blank)
            ? { kind: 'file', quote, prefix }
            : null
    }

    const line = before.slice(before.lastIndexOf('\n') + 1)
    const member = /^\s*from\s+([\w.]+)\s+import\s+(?:[\w\s,]*,\s*)?(\w*)$/
        .exec(line)

    if (member) {
        return { kind: 'member', module: member[1], prefix: member[2] }
    }

    if (/^\s*(?:from|import)\s/.test(line)) {
        const module = /^\s*(?:from\s+|import\s+(?:.*,\s*)?)([\w.]*)$/
            .exec(line)

        return module ? { kind: 'module', prefix: module[1] } : null
    }

    const prefix = /\w*$/.exec(before)?.[0] ?? ''
    const start = before.length - prefix.length

    if (/^\d/.test(prefix)) {
        return null
    }

    const blank = withoutText(before)

    if (before[start - 1] === '.') {
        const end = start - 1

        // "".join: строка стёрта, но тип её известен
        if (/["']/.test(before[end - 1] ?? '')) {
            return { kind: 'field', owner: '""', prefix }
        }

        const owner = before.slice(expressionStart(blank, end), end)

        return /^[A-Za-z_]/.test(owner)
            ? { kind: 'field', owner, prefix }
            : null
    }

    if (NEW_NAME.test(line)) {
        return null
    }

    return {
        kind: 'name',
        prefix,
        call: /[(,]\s*$/.test(blank.slice(0, start))
            ? enclosingCall(before.slice(0, start), blank.slice(0, start))
            : null,
    }
}
