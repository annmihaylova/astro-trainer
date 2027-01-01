export type Block =
    | { kind: 'heading', text: string, id: string }
    | { kind: 'subheading' | 'paragraph' | 'formula', text: string }
    | { kind: 'list', items: string[] }
    | { kind: 'table', head: string[], rows: string[][] }
    | { kind: 'figure', name: string, caption: string }


function splitRow(line: string): string[] {
    return line.split(' | ').map((cell) => cell.replace(/^\||\|$/g, '').trim())
}

function parseBlock(source: string, index: number): Block {
    const figure = /^!\[(.*)\]\((.*)\)$/s.exec(source)

    if (figure) {
        return { kind: 'figure', caption: figure[1], name: figure[2] }
    }

    if (source.startsWith('## ')) {
        return { kind: 'heading', text: source.slice(3), id: `part-${index}` }
    }

    if (source.startsWith('### ')) {
        return { kind: 'subheading', text: source.slice(4) }
    }

    if (source.startsWith('$$')) {
        return { kind: 'formula', text: source.replaceAll('$$', '').trim() }
    }

    if (source.startsWith('- ')) {
        return { kind: 'list', items: source.slice(2).split(/\n- /) }
    }

    if (source.startsWith('| ')) {
        const [head, ...rows] = source.split('\n').map(splitRow)

        return { kind: 'table', head, rows }
    }

    return { kind: 'paragraph', text: source }
}

// Блоки разделены пустой строкой; разметка описана в theory/README.md.
export function parseBlocks(source: string): Block[] {
    return source
        .replaceAll('\r', '')
        .split(/\n\s*\n/)
        .map((block) => block.trim())
        .filter(Boolean)
        .map(parseBlock)
}

// Разделы текста для оглавления.
export function findHeadings(source: string) {
    return parseBlocks(source).flatMap((block) => (
        block.kind === 'heading'
            ? [{ id: block.id, title: block.text }]
            : []
    ))
}
