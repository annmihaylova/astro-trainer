import { defineText, plural } from '../../i18n/text'


// Слова для кодов, которые возвращает check.py.
export const checkText = defineText({
    ru: {
        hint: 'Ответы берутся из переменных и вывода ячеек, вписывать их не нужно.',
        fieldHint: 'Число, выражение или имя переменной.',
        conclusions: 'Выводы',
        conclusionsHint: 'По коду их не проверить. Можно выбрать ответ и проверить себя, пустые поля оценку не снижают.',
        typeOwn: 'Указать самому',
        takeFromCode: 'Взять из кода',
        variable: 'переменная',
        missing: 'В коде не нашлось',
        list: 'через запятую',
        choose: 'Выберите',
        check: 'Проверить',
        checking: 'Проверяю…',
        broken: 'Проверка не удалась. Попробуйте ещё раз.',
        score: (score: number) => `${score} из 100`,
        solved: 'Задача отмечена решённой.',
        failedCells: (count: number) => (
            `${count} ${plural('ru', count, {
                one: 'ячейка завершилась',
                few: 'ячейки завершились',
                many: 'ячеек завершились',
            })} с ошибкой.`
        ),
        cell: (number: number | null) => (
            number === null ? 'ячейка' : `ячейка ${number}`
        ),

        right: 'Верно',
        wrong: 'Неверно',
        empty: 'Ответа нет',
        unread: 'Не удалось прочитать число',
        sign: 'Неверный знак',
        power: (power: number) => (
            `Ошибка в 10${toSuperscript(power)} раз, проверьте единицы`
        ),
        factor: (factor: string) => `Ошибка примерно в ${factor} раз`,
        factors: {
            '2': 'Ошибка в 2 раза',
            '3': 'Ошибка в 3 раза',
            '4': 'Ошибка в 4 раза',
            deg: 'Похоже, перепутаны градусы и радианы',
            pc: 'Похоже, парсеки не переведены в километры или метры',
            au: 'Похоже, астрономические единицы не переведены в километры',
        } as Record<string, string>,
        near: 'Близко, но отличие больше допустимого',
        names: (found: number, total: number, extra: number) => (
            `Верно ${found} из ${total}${extra ? `, лишних ${extra}` : ''}`
        ),
        numbers: (found: number, total: number) => (
            `Верно ${found} из ${total}`
        ),
        formula: 'Формула верна, ошибка в исходных числах',

        found: 'Уже есть в работе',
        nothingFound: 'Промежуточных результатов пока не видно.',
        left: (count: number) => (
            `Не хватает ${count} ${plural('ru', count, {
                one: 'шага',
                few: 'шагов',
                many: 'шагов',
            })}.`
        ),
        nextStep: 'Показать следующий',

        plots: 'Графики',
        plotMissing: 'Не найден',
        plotRight: 'Данные, тип и подписи верны',
        plotData: (percent: number) => `Данные совпали на ${percent} %`,
        plotNoData: 'Данные не те',
        plotKind: 'Другой тип графика',
        plotSwapped: 'Оси перепутаны местами',
        axisMissing: (axis: string, name: string) => (
            `Ось ${axis} не подписана, на ней ${name}`
        ),
        axisWrong: (axis: string, name: string) => (
            `Подпись оси ${axis} не подходит, на ней ${name}`
        ),
        others: 'Оси без подписей',
    },
    en: {
        hint: 'Answers are taken from variables and cell output, there is no need to type them.',
        fieldHint: 'A number, an expression or a variable name.',
        conclusions: 'Conclusions',
        conclusionsHint: 'These cannot be checked from the code. Pick an answer to test yourself, empty fields do not lower the score.',
        typeOwn: 'Enter it yourself',
        takeFromCode: 'Take it from the code',
        variable: 'variable',
        missing: 'Not found in the code',
        list: 'separated by commas',
        choose: 'Choose',
        check: 'Check',
        checking: 'Checking…',
        broken: 'The check failed. Try again.',
        score: (score: number) => `${score} out of 100`,
        solved: 'The problem is marked as solved.',
        failedCells: (count: number) => (
            `${count} ${plural('en', count, {
                one: 'cell',
                many: 'cells',
            })} ended with an error.`
        ),
        cell: (number: number | null) => (
            number === null ? 'cell' : `cell ${number}`
        ),

        right: 'Correct',
        wrong: 'Incorrect',
        empty: 'No answer',
        unread: 'Could not read a number',
        sign: 'Wrong sign',
        power: (power: number) => (
            `Off by a factor of 10${toSuperscript(power)}, check the units`
        ),
        factor: (factor: string) => `Off by a factor of about ${factor}`,
        factors: {
            deg: 'Degrees and radians seem to be mixed up',
            pc: 'Parsecs do not seem to be converted to kilometers or meters',
            au: 'Astronomical units do not seem to be converted to kilometers',
        } as Record<string, string>,
        near: 'Close, but outside the tolerance',
        names: (found: number, total: number, extra: number) => (
            `${found} of ${total} correct${extra ? `, ${extra} extra` : ''}`
        ),
        numbers: (found: number, total: number) => (
            `${found} of ${total} correct`
        ),
        formula: 'The formula is right, the error is in its inputs',

        found: 'Already in your work',
        nothingFound: 'No intermediate results found yet.',
        left: (count: number) => (
            `${count} ${plural('en', count, {
                one: 'step is',
                many: 'steps are',
            })} missing.`
        ),
        nextStep: 'Show the next one',

        plots: 'Plots',
        plotMissing: 'Not found',
        plotRight: 'Data, type and labels are correct',
        plotData: (percent: number) => `${percent} % of the data match`,
        plotNoData: 'The data are different',
        plotKind: 'A different type of plot',
        plotSwapped: 'The axes are swapped',
        axisMissing: (axis: string, name: string) => (
            `The ${axis} axis has no label, it shows ${name}`
        ),
        axisWrong: (axis: string, name: string) => (
            `The ${axis} axis label does not fit, it shows ${name}`
        ),
        others: 'Axes without labels',
    },
})


export function toSuperscript(power: number): string {
    return [...String(power)]
        .map((digit) => digit === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(digit)])
        .join('')
}
