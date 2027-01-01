import type { TheoryNoteId, TheoryTask } from './theoryTasks'


const texts = import.meta.glob<string>(
    '../content/theory/**/*.md',
    { query: '?raw', import: 'default' },
)

export const theoryFigures = import.meta.glob<string>(
    '../content/theory/figures/*.svg',
    { query: '?raw', import: 'default', eager: true },
)


// Число, которое можно проверить, или ответ словами и формулой.
export type TheoryAnswer = {
    label: string
    // как ответ записан в решении, с единицей
    shown: string
    unit: string
    // подходит любое из значений; пусто — сверяют глазами
    accepted: readonly { value: number, tolerance: number }[]
}

export type TheorySolution = {
    answers: TheoryAnswer[]
    solution: string
}


/*
 * Строка ответа: «@ подпись | значение | единица | как показать».
 * Последнее нужно, когда один ответ принимается в разных единицах.
 * Значение-число: «12.4 ~ 3%» или «0 ~ 0.01»; несколько верных —
 * через « или ». Всё остальное показывается как есть.
 */
function parseAnswer(line: string): TheoryAnswer {
    const [label = '', value = '', unit = '', text = ''] = line
        .slice(1)
        .split(/\s\|(?:\s|$)/)
        .map((part) => part.trim())
    const variants = value.split(' или ').map((variant) => (
        /^(-?[\d.]+(?:e-?\d+)?)\s*~\s*([\d.]+)(%?)$/.exec(variant)
    ))

    if (variants.some((variant) => variant === null)) {
        return { label, shown: value, unit: '', accepted: [] }
    }

    const accepted = variants.flatMap((variant) => {
        if (!variant) {
            return []
        }

        const number = Number(variant[1])
        const spread = Number(variant[2])

        return [{
            value: number,
            tolerance: variant[3]
                ? Math.abs(number) * spread / 100
                : spread,
        }]
    })

    return {
        label,
        shown: text || (
            variants
                .map((variant) => `$${toTex(variant?.[1] ?? '')}$`)
                .join(' или ')
            // знак градуса и верхний индекс стоят вплотную к числу
            + (/^[°″]|^\$\^/.test(unit) ? unit : ` ${unit}`).trimEnd()
        ),
        unit,
        accepted,
    }
}


// 1.2e-5 → 1.2 \cdot 10^{-5}
function toTex(number: string): string {
    const [digits, power] = number.split('e')

    return power ? `${digits} \\cdot 10^{${power}}` : digits
}


function parseSolution(source: string): TheorySolution {
    const lines = source.replaceAll('\r', '').split('\n')
    const start = lines.findIndex((line) => !line.startsWith('@'))

    return {
        answers: lines.slice(0, start).map(parseAnswer),
        solution: lines.slice(start).join('\n'),
    }
}


async function loadText(path: string): Promise<string> {
    const load = texts[`../content/theory/${path}.md`]

    if (!load) {
        throw new Error(path)
    }

    return load()
}


export async function loadTheorySolution(
    task: TheoryTask,
): Promise<TheorySolution> {
    return parseSolution(await loadText(`${task.series}/${task.task}`))
}

export function loadTheoryNote(id: TheoryNoteId): Promise<string> {
    return loadText(`notes/${id}`)
}


/*
 * Число, как его пишут люди: «1,2e5», «1.2·10^5», «−3», «2*10**-7».
 */
export function readNumber(input: string): number | null {
    const text = input
        .trim()
        .replace(/[\s\u00a0]/g, '')
        .replaceAll(',', '.')
        .replaceAll('−', '-')
        .replaceAll('**', '^')
        .replace(/^([+-]?)10\^/, '$11e')
        .replace(/[·×*xх]10\^/i, 'e')
        .replace(/[()]/g, '')

    return /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(text)
        ? Number(text)
        : null
}

export function isAccepted(answer: TheoryAnswer, value: number): boolean {
    return answer.accepted.some(({ value: right, tolerance }) => (
        Math.abs(value - right) <= tolerance * (1 + 1e-9)
    ))
}
