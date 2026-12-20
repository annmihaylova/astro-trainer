import {
    getLanguage,
    useLanguage,
} from './language'
import type { Language } from './language'


/*
 * Тексты интерфейса лежат рядом с компонентом:
 *
 *     const text = defineText({
 *         ru: { title: 'Вход' },
 *         en: { title: 'Sign in' },
 *     })
 *
 * Если в английской половине не хватает строки,
 * TypeScript не соберёт проект.
 */
export type TextPair<T> = {
    ru: T
    en: NoInfer<T>
}


export function defineText<T>(
    pair: TextPair<T>,
): TextPair<T> {
    return pair
}


export function useText<T>(pair: TextPair<T>): T {
    return pair[useLanguage()]
}


// Для кода вне компонентов.
export function currentText<T>(pair: TextPair<T>): T {
    return pair[getLanguage()]
}


export type PluralForms = {
    // 1, 21, 31… / 1
    one: string
    // 2–4, 22–24… (только русский)
    few?: string
    // 5–20, 25–30… / все остальные
    many: string
}


const pluralRules: Record<Language, Intl.PluralRules> = {
    ru: new Intl.PluralRules('ru'),
    en: new Intl.PluralRules('en'),
}


/*
 * Форма слова для числа: plural('ru', 3,
 * { one: 'точка', few: 'точки', many: 'точек' }).
 */
export function plural(
    language: Language,
    count: number,
    forms: PluralForms,
): string {
    const category = pluralRules[language].select(count)

    if (category === 'one') {
        return forms.one
    }

    if (category === 'few') {
        return forms.few ?? forms.many
    }

    return forms.many
}


export const LOCALES: Record<Language, string> = {
    ru: 'ru-RU',
    en: 'en-GB',
}
