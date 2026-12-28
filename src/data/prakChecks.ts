/*
 * Критерии проверки задач. Их собирает praks/tools/build_checks.py
 * из praks/checks в public/praks/checks. Странице нужны только поля
 * для ответов и названия, остальное читает check.py.
 */
import { currentText, defineText } from '../i18n/text'
import type { TextPair } from '../i18n/text'


const text = defineText({
    ru: { failed: 'Проверка не загрузилась.' },
    en: { failed: 'The checker did not load.' },
})


type Named = { id: string, name: TextPair<string> }

// manual — ответ читают с графика или из рассуждений, в коде его нет
export type CheckField = Named & { manual?: boolean } & (
    | { kind: 'number' | 'numbers', unit: TextPair<string> }
    | { kind: 'choice', options: { id: string, ru: string, en: string }[] }
    | { kind: 'names' }
)

export type PrakCheck = {
    answers: CheckField[]
    steps: Named[]
    plots: (Named & {
        required: boolean
        xName: TextPair<string>
        yName: TextPair<string>
    })[]
    // файл целиком: его разбирает Python
    source: string
}


export async function loadPrakCheck(taskId: string): Promise<PrakCheck> {
    try {
        const response = await fetch(`/praks/checks/${taskId}.json`)

        if (!response.ok) {
            throw new Error(String(response.status))
        }

        const source = await response.text()

        return { ...JSON.parse(source), source }
    } catch {
        throw new Error(currentText(text).failed)
    }
}
