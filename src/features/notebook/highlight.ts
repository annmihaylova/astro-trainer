/*
 * Простая подсветка Python для редактора. Классы те же, что
 * у готовых решений (Pygments), цвета — в practice-page.css.
 */
export type CodePart = { text: string, className?: string }

const KEYWORDS = 'and|as|assert|async|await|break|class|continue|def|del|'
    + 'elif|else|except|finally|for|from|global|if|import|in|is|lambda|'
    + 'nonlocal|not|or|pass|raise|return|try|while|with|yield|'
    + 'True|False|None'
const FUNCTIONS = 'print|range|len|sum|min|max|abs|round|open|zip|map|list|'
    + 'dict|set|tuple|str|int|float|sorted|enumerate|display'

const TOKENS = new RegExp([
    /(?<comment>#[^\n]*)/.source,
    /(?<string>[rbfuRBFU]{0,2}(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?))/.source,
    `(?<keyword>\\b(?:${KEYWORDS})\\b)`,
    `(?<name>\\b(?:${FUNCTIONS})(?=\\())`,
    /(?<number>\b\d[\d_]*(?:\.\d*)?(?:[eE][+-]?\d+)?j?\b)/.source,
].join('|'), 'g')

const CLASSES: Record<string, string> = {
    comment: 'c1',
    string: 's1',
    keyword: 'k',
    name: 'nb',
    number: 'mf',
}


export function highlight(code: string): CodePart[] {
    const parts: CodePart[] = []
    let end = 0

    for (const match of code.matchAll(TOKENS)) {
        const kind = Object.entries(match.groups ?? {})
            .find(([, value]) => value !== undefined)?.[0]

        if (match.index > end) {
            parts.push({ text: code.slice(end, match.index) })
        }

        parts.push({ text: match[0], className: CLASSES[kind ?? ''] })
        end = match.index + match[0].length
    }

    return [...parts, { text: code.slice(end) }]
}
