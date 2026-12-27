export const BAYER_GREEK_LETTERS = [
    'α',
    'β',
    'γ',
    'δ',
    'ε',
    'ζ',
    'η',
    'θ',
    'ι',
    'κ',
    'λ',
    'μ',
    'ν',
    'ξ',
    'ο',
    'π',
    'ρ',
    'σ',
    'τ',
    'υ',
    'φ',
    'χ',
    'ψ',
    'ω',
] as const


const GREEK_PATTERN = /[αβγδεζηθικλμνξοπρστυφχψω]/u

const INDEX_PATTERN = /[0-9⁰¹²³⁴⁵⁶⁷⁸⁹]/gu


export type SimpleBayerDesignation = {
    greekLetter: string
    constellation: string
}

export function parseSimpleBayerDesignation(
    value: string,
): SimpleBayerDesignation {
    const normalized = value
        .replace(INDEX_PATTERN, '')
        .replace(/\s+/gu, ' ')
        .trim()

    const greekLetter = normalized.match(GREEK_PATTERN)?.[0] ?? ''
    const constellation = normalized
        .replace(GREEK_PATTERN, '')
        .replace(/[^A-Za-z]/gu, '')
        .slice(0, 3)

    return {
        greekLetter,
        constellation,
    }
}

export function isDesignationComplete(designation: string) {
    const { greekLetter, constellation } = (
        parseSimpleBayerDesignation(designation)
    )

    return greekLetter !== '' && constellation.length === 3
}

export function buildSimpleBayerDesignation(
    greekLetter: string,
    constellation: string,
) {
    return [greekLetter, constellation]
        .filter(Boolean)
        .join(' ')
}
