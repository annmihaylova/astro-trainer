import type { PythonNames } from './suggestions'
import { withoutText } from './question'


/*
 * Что известно о выражении без запуска кода: по импортам и по тому,
 * чему переменная присвоена. Когда Python уже считает, он знает
 * точнее, поэтому здесь только частые случаи.
 */
export type Known =
    // модуль, функция или класс: numpy.linalg.norm
    | { path: string }
    // объект класса из pythonNames.json
    | { object: string }
    // метод объекта, ещё не вызванный
    | { object: string, method: string }
    | { tuple: readonly Known[] }

const FRAME: Known = { object: 'DataFrame' }
const SERIES: Known = { object: 'Series' }
const ARRAY: Known = { object: 'ndarray' }
const AXES: Known = { object: 'Axes' }
const FIGURE: Known = { object: 'Figure' }

// Что возвращает функция модуля.
const RETURNS: Record<string, Known> = {
    'pandas.DataFrame': FRAME,
    'pandas.read_csv': FRAME,
    'pandas.read_table': FRAME,
    'pandas.read_excel': FRAME,
    'pandas.read_fwf': FRAME,
    'pandas.concat': FRAME,
    'pandas.merge': FRAME,
    'pandas.Series': SERIES,
    'pandas.to_numeric': SERIES,
    'pandas.to_datetime': SERIES,
    'matplotlib.pyplot.figure': FIGURE,
    'matplotlib.pyplot.gcf': FIGURE,
    'matplotlib.pyplot.gca': AXES,
    'matplotlib.pyplot.axes': AXES,
    'matplotlib.pyplot.subplot': AXES,
    'matplotlib.pyplot.subplots': { tuple: [FIGURE, AXES] },
    'astropy.time.Time': { object: 'Time' },
    'astropy.table.Table': { object: 'Table' },
    'astropy.table.Table.read': { object: 'Table' },
    'astropy.table.Column': { object: 'Column' },
    'astropy.coordinates.SkyCoord': { object: 'SkyCoord' },
    'astropy.coordinates.EarthLocation': { object: 'EarthLocation' },
    'astropy.coordinates.Angle': { object: 'Angle' },
    'astropy.io.ascii.read': { object: 'Table' },
    'astropy.io.fits.open': { object: 'HDUList' },
    'astropy.io.fits.getdata': ARRAY,
    'astropy.io.fits.getheader': { object: 'Header' },
    'astropy.timeseries.LombScargle': { object: 'LombScargle' },
}

// Методы, после которых объект остаётся того же класса.
const KEEPS_CLASS = /^(?:copy|astype|round|clip|fillna|dropna|drop|head|tail|sample|query|assign|merge|join|rename|sort_values|sort_index|reset_index|set_index|drop_duplicates|apply|abs|diff|cumsum|shift|interpolate|reshape|flatten|ravel|T|loc|iloc|to|transform_to|strip|replace|lower|upper)$/
const REDUCES = /^(?:mean|sum|median|std|var|min|max|count)$/


function callResult(known: Known): Known | null {
    if ('path' in known) {
        return RETURNS[known.path]
            ?? (known.path.startsWith('numpy.') ? ARRAY : null)
    }

    if (!('method' in known)) {
        return null
    }

    const { object, method } = known

    if (KEEPS_CLASS.test(method)) {
        return { object }
    }

    if (method === 'to_numpy') {
        return ARRAY
    }

    if (method === 'to_pandas') {
        return FRAME
    }

    if (object === 'DataFrame' && REDUCES.test(method)) {
        return SERIES
    }

    if (object === 'Figure' && method.startsWith('add_')) {
        return AXES
    }

    return null
}

function fieldOf(known: Known, name: string, names: PythonNames): Known | null {
    if ('path' in known) {
        return known.path === 'astropy.constants'
            ? { object: 'Quantity' }
            : { path: `${known.path}.${name}` }
    }

    if (!('object' in known) || 'method' in known) {
        return null
    }

    if (name === 'values') {
        return ARRAY
    }

    if (/^(?:T|loc|iloc)$/.test(name)) {
        return known
    }

    if (names.classes[known.object]?.includes(name)) {
        return { object: known.object, method: name }
    }

    // незнакомое поле таблицы — это столбец
    return known.object === 'DataFrame' ? SERIES : null
}

function itemOf(known: Known, index: string): Known | null {
    if (!('object' in known) || 'method' in known) {
        return null
    }

    const isColumn = /^\s*["'][^"']*["']\s*$/.test(index)

    switch (known.object) {
        case 'DataFrame':
            return isColumn ? SERIES : FRAME
        case 'Table':
            return isColumn ? { object: 'Column' } : known
        case 'HDUList':
            return null
        default:
            return known
    }
}


function readImports(code: string): Map<string, string> {
    const imports = new Map<string, string>()

    for (const [, module, list] of code.matchAll(
        /^\s*from\s+([\w.]+)\s+import\s+\(?([^)#\n]*)/gm,
    )) {
        for (const item of list.split(',')) {
            const [name, alias = name] = item.trim().split(/\s+as\s+/)

            imports.set(alias, `${module}.${name}`)
        }
    }

    for (const [, list] of code.matchAll(/^\s*import\s+([^#\n]*)/gm)) {
        for (const item of list.split(',')) {
            const [module, alias] = item.trim().split(/\s+as\s+/)

            if (alias) {
                imports.set(alias, module)
            } else {
                imports.set(module.split('.')[0], module.split('.')[0])
            }
        }
    }

    return imports
}

// Последнее присваивание переменной до курсора.
function findValue(code: string, name: string) {
    const pattern = new RegExp(
        `^[ \\t]*((?:\\w+[ \\t]*,[ \\t]*)*\\b${name}\\b(?:[ \\t]*,[ \\t]*\\w+)*)`
        + '[ \\t]*=(?!=)[ \\t]*(.+)',
        'gm',
    )
    const match = [...code.matchAll(pattern)].at(-1)

    return match ? {
        targets: match[1].split(',').map((target) => target.trim()),
        value: match[2],
        before: code.slice(0, match.index),
    } : null
}


export function inferType(
    code: string,
    expression: string,
    names: PythonNames,
    depth = 0,
): Known | null {
    if (/^["']/.test(expression)) {
        return { object: 'str' }
    }

    const head = /^[A-Za-z_]\w*/.exec(expression)?.[0]

    if (!head || depth > 6) {
        return null
    }

    const imports = readImports(code)
    const path = imports.get(head)
    const variable = path === undefined ? findValue(code, head) : null
    let known: Known | null = null

    if (path !== undefined) {
        known = path.startsWith('astropy.constants.')
            ? { object: 'Quantity' }
            : { path }
    } else if (variable) {
        const { value, targets, before } = variable
        const units = [...imports].find(
            ([, target]) => target === 'astropy.units',
        )?.[0]

        if (/^f?["']/.test(value)) {
            known = { object: 'str' }
        } else if (value.startsWith('[')) {
            known = { object: 'list' }
        } else if (value.startsWith('{')) {
            known = { object: 'dict' }
        } else {
            known = inferType(before, value, names, depth + 1)
        }

        if (
            !known
            && units
            && new RegExp(`\\*\\s*${units}\\.`).test(value)
        ) {
            known = { object: 'Quantity' }
        }

        if (targets.length > 1) {
            known = known && 'tuple' in known
                ? known.tuple[targets.indexOf(head)] ?? null
                : null
        }
    }

    // дальше по цепочке: .поле, (вызов), [индекс]
    const blank = withoutText(expression)
    let position = head.length

    while (known && position < expression.length) {
        const rest = blank.slice(position)
        const field = /^\s*\.(\w+)/.exec(rest)

        if (field) {
            known = fieldOf(known, field[1], names)
            position += field[0].length
        } else if (/^[([]/.test(rest)) {
            const end = closingBracket(blank, position)
            const inside = expression.slice(position + 1, end)

            known = rest.startsWith('(')
                ? callResult(known)
                : itemOf(known, inside)
            position = end + 1
        } else {
            // сумма или произведение массивов — тоже массив
            break
        }
    }

    return known
}

function closingBracket(blank: string, open: number): number {
    let depth = 0

    for (let index = open; index < blank.length; index += 1) {
        if ('([{'.includes(blank[index])) {
            depth += 1
        } else if (')]}'.includes(blank[index])) {
            depth -= 1

            if (depth === 0) {
                return index
            }
        }
    }

    return blank.length
}
