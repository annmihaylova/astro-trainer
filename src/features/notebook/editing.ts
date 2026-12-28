/*
 * Скобки, кавычки и отступы, как в VS Code: пара закрывается сама,
 * закрывающий знак не удваивается, Backspace стирает пустую пару,
 * а Enter между скобками раскрывает их на три строки.
 *
 * Здесь только решение, что поменять. Меняет текст CodeEditor.
 */
export type Edit = {
    // какой кусок заменить и на что
    from: number
    to: number
    text: string
    // где после этого курсор или выделение
    start: number
    end: number
}

const PAIRS: Record<string, string> = { '(': ')', '[': ']', '{': '}' }
const CLOSING = Object.values(PAIRS)
const QUOTES = ['"', "'"]
const INDENT = '    '

// перед ними пара закрывается, а перед словом нет: его берут в скобки
const CAN_CLOSE_BEFORE = /^(?:$|[\s)\]},:;.=])/
const STRING_PREFIX = /(?:^|\W)(?:[furb]|fr|rf|br|rb)$/i


type Place = {
    // кавычки строки, внутри которой стоит курсор
    quote: string | null
    isComment: boolean
    // незакрытые скобки снаружи строк
    open: string[]
}

function readPlace(code: string): Place {
    const open: string[] = []
    let quote: string | null = null
    let isComment = false

    for (let index = 0; index < code.length; index += 1) {
        const char = code[index]

        if (isComment) {
            isComment = char !== '\n'
        } else if (quote) {
            if (char === '\\') {
                index += 1
            } else if (code.startsWith(quote, index)) {
                index += quote.length - 1
                quote = null
            } else if (char === '\n' && quote.length === 1) {
                quote = null
            }
        } else if (char === '#') {
            isComment = true
        } else if (QUOTES.includes(char)) {
            quote = code.startsWith(char.repeat(3), index)
                ? char.repeat(3)
                : char
            index += quote.length - 1
        } else if (char in PAIRS) {
            open.push(char)
        } else if (CLOSING.includes(char) && PAIRS[open.at(-1) ?? ''] === char) {
            open.pop()
        }
    }

    return { quote, isComment, open }
}


// Ждёт ли скобка справа от курсора того, что её закроет.
function isSpare(code: string, caret: number, char: string): boolean {
    const { quote, open } = readPlace(code.slice(0, caret))

    if (quote) {
        const start = code.lastIndexOf('\n', caret - 1) + 1
        const line = code.slice(start).split('\n', 1)[0]
        const opening = Object.keys(PAIRS).find((key) => PAIRS[key] === char)

        return line.split(opening ?? '').length <= line.split(char).length
    }

    // сколько скобок закроет текст после курсора
    let rest = open.length

    for (const item of withoutStrings(code.slice(caret))) {
        if (item in PAIRS) {
            rest += 1
        } else if (CLOSING.includes(item)) {
            rest -= 1
        }
    }

    return rest <= 0
}

function withoutStrings(code: string): string {
    return code.replace(
        /"""[^]*?"""|'''[^]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|#.*/g,
        '',
    )
}


function move(caret: number): Edit {
    return { from: caret, to: caret, text: '', start: caret + 1, end: caret + 1 }
}

function put(from: number, to: number, before: string, after: string): Edit {
    const caret = from + before.length

    return { from, to, text: before + after, start: caret, end: caret }
}


/*
 * Что сделать по этому знаку. null — ничего особенного, пусть
 * печатается как обычно.
 */
export function typeCharacter(
    code: string,
    start: number,
    end: number,
    key: string,
): Edit | null {
    const isQuote = QUOTES.includes(key)
    const closing = isQuote ? key : PAIRS[key]
    const next = code.slice(end, end + 1)

    if (!closing) {
        return start === end
            && CLOSING.includes(key)
            && next === key
            && isSpare(code, start, key)
            ? move(start)
            : null
    }

    // выделенное берём в скобки или кавычки, и оно остаётся выделенным
    if (start !== end) {
        return {
            from: start,
            to: end,
            text: key + code.slice(start, end) + closing,
            start: start + 1,
            end: end + 1,
        }
    }

    const before = code.slice(0, start)
    const { quote, isComment } = readPlace(before)

    if (isComment) {
        return null
    }

    if (isQuote) {
        if (quote) {
            return quote[0] === key && next === key ? move(start) : null
        }

        // третья кавычка подряд открывает длинную строку
        if (before.endsWith(key.repeat(2)) && next !== key) {
            return put(start, start, key, key.repeat(3))
        }

        if (/\w$/.test(before) && !STRING_PREFIX.test(before)) {
            return null
        }
    }

    return CAN_CLOSE_BEFORE.test(code.slice(start))
        // внутри строки скобку закрываем и перед её кавычкой
        || (quote !== null && code.startsWith(quote, start))
        ? put(start, start, key, closing)
        : null
}


export function pressBackspace(code: string, caret: number): Edit | null {
    const previous = code.slice(caret - 1, caret)
    const next = code.slice(caret, caret + 1)
    const line = code.slice(code.lastIndexOf('\n', caret - 1) + 1, caret)

    if (previous && PAIRS[previous] === next) {
        return put(caret - 1, caret + 1, '', '')
    }

    if (
        QUOTES.includes(previous)
        && next === previous
        && readPlace(code.slice(0, caret)).quote === previous
        && readPlace(code.slice(0, caret - 1)).quote === null
    ) {
        return put(caret - 1, caret + 1, '', '')
    }

    // отступ стирается целиком, а не по пробелу
    if (/^ {2,}$/.test(line)) {
        return put(caret - ((line.length - 1) % INDENT.length + 1), caret, '', '')
    }

    return null
}


export function pressEnter(code: string, start: number, end: number): Edit {
    const before = code.slice(0, start)
    const line = before.slice(before.lastIndexOf('\n') + 1)
    const indent = /^\s*/.exec(line)?.[0] ?? ''
    const { quote, isComment, open } = readPlace(before)
    const last = line.trimEnd().at(-1) ?? ''

    if (quote || isComment) {
        return put(start, end, `\n${indent}`, '')
    }

    if (last in PAIRS) {
        return put(
            start,
            end,
            `\n${indent}${INDENT}`,
            code[end] === PAIRS[last] ? `\n${indent}` : '',
        )
    }

    if (open.length === 0) {
        if (last === ':') {
            return put(start, end, `\n${indent}${INDENT}`, '')
        }

        // после return продолжать блок незачем
        if (/^\s+(?:return|pass|break|continue|raise)\b/.test(line)) {
            return put(start, end, `\n${indent.slice(INDENT.length)}`, '')
        }
    }

    return put(start, end, `\n${indent}`, '')
}
