/*
 * Проверяет, что KaTeX понимает все формулы решений и конспектов
 * и что рисунки, на которые они ссылаются, есть на месте.
 *
 *     node theory/check-formulas.mjs
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import katex from 'katex'

const root = new URL('../src/content/theory/', import.meta.url)
let errors = 0

for (const name of readdirSync(root, { recursive: true })) {
    const path = String(name).replaceAll('\\', '/')

    if (!path.endsWith('.md')) {
        continue
    }

    const source = readFileSync(new URL(path, root), 'utf8')
    const display = []
    const rest = source.replace(/\$\$([^]*?)\$\$/g, (_, tex) => {
        display.push(tex)
        return ''
    })

    if ((rest.split('$').length - 1) % 2) {
        console.log(path, 'непарный знак $')
        errors += 1
    }

    for (const block of rest.split(/\n\s*\n|\n(?=[@|])/)) {
        if ((block.split('$').length - 1) % 2) {
            console.log(path, 'непарный $ в абзаце:', block.slice(0, 80))
            errors += 1
        }
    }

    const inline = [...rest.matchAll(/\$([^$]+)\$/g)].map(([, tex]) => tex)

    for (const tex of [...display, ...inline]) {
        try {
            katex.renderToString(tex, { strict: 'ignore' })
        } catch (error) {
            console.log(path, error.message.slice(0, 200))
            errors += 1
        }
    }

    for (const [, figure] of rest.matchAll(/\]\(([\w-]+)\)/g)) {
        if (!existsSync(new URL(`figures/${figure}.svg`, root))) {
            console.log(path, 'нет рисунка', figure)
            errors += 1
        }
    }
}

console.log(errors ? `ошибок: ${errors}` : 'формулы в порядке')
process.exitCode = errors ? 1 : 0
