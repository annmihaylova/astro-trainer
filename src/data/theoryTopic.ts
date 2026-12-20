import type {
    TheoryFigure,
} from '../features/skycharts/theoryFigure'

export type { TheoryFigure }


/*
 * Тема на страницах «Теория» (Блиц и Набла).
 *
 * В текстах формулы внутри строки пишутся
 * между знаками $…$ (KaTeX, строчный режим).
 * Отдельные формулы — в поле formulas.
 */
export type TheoryFormula = {
    label?: string
    tex: string
}


export type TheoryTable = {
    head: readonly string[]
    rows: readonly (readonly string[])[]
}


export type TheoryTopic = {
    id: string
    title: string
    // Одна строка: когда это нужно.
    summary: string
    rules: readonly string[]
    figures?: readonly TheoryFigure[]
    table?: TheoryTable
    formulas: readonly TheoryFormula[]
    example: {
        task: string
        solution: readonly string[]
    }
}


// Перевод темы: настройки рисунков остаются
// в основном файле, здесь только текст.
export type TheoryFigureText = {
    caption: string
    alt: string
    labels?: readonly string[]
}


export type TheoryTopicText = Pick<
    TheoryTopic,
    'title' | 'summary' | 'rules' | 'table' | 'formulas' | 'example'
> & {
    figures?: readonly TheoryFigureText[]
}
