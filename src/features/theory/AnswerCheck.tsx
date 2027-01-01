import { useId, useState } from 'react'
import { Check, X } from 'lucide-react'

import MathText from '../../components/MathText'
import { isAccepted, readNumber } from '../../data/theoryContent'
import type { TheoryAnswer } from '../../data/theoryContent'
import { defineText, useText } from '../../i18n/text'
import './AnswerCheck.css'


const text = defineText({
    ru: {
        title: 'Проверка ответов',
        check: 'Проверить',
        right: 'Верно',
        wrong: 'Не сходится',
        unreadable: 'Нужно число, например 1.2e5',
        score: (right: number, total: number) => `Верно ${right} из ${total}`,
        rest: 'Формулы, графики и рассуждения можно сверить с ответом.',
        none: 'Здесь нет числового ответа: сверьтесь с ответом и решением.',
    },
    en: {
        title: 'Check your answers',
        check: 'Check',
        right: 'Correct',
        wrong: 'Does not match',
        unreadable: 'Enter a number, for example 1.2e5',
        score: (right: number, total: number) => `${right} of ${total} correct`,
        rest: 'Compare formulas, graphs and reasoning with the answer.',
        none: 'There is no numerical answer: compare with the solution.',
    },
})

type Verdict = 'right' | 'wrong' | 'unreadable'


function judge(answer: TheoryAnswer, input: string): Verdict | undefined {
    if (!input.trim()) {
        return undefined
    }

    const value = readNumber(input)

    if (value === null) {
        return 'unreadable'
    }

    return isAccepted(answer, value) ? 'right' : 'wrong'
}


/*
 * Числовые ответы задачи: по строке на каждый. Проверяется всё
 * сразу и только по кнопке; правка строки снимает её отметку.
 */
function AnswerCheck({ answers, onSolved }: {
    answers: readonly TheoryAnswer[]
    // все строки верны
    onSolved: () => void
}) {
    const t = useText(text)
    const id = useId()
    const numeric = answers.filter(({ accepted }) => accepted.length > 0)
    const [inputs, setInputs] = useState<Record<number, string>>({})
    const [verdicts, setVerdicts] = useState<
        Record<number, Verdict | undefined>
    >({})
    const checked = Object.values(verdicts).filter(Boolean)
    const rightCount = checked.filter((verdict) => verdict === 'right').length

    function check() {
        const next = Object.fromEntries(numeric.map((answer, index) => (
            [index, judge(answer, inputs[index] ?? '')]
        )))

        setVerdicts(next)

        if (Object.values(next).every((verdict) => verdict === 'right')) {
            onSolved()
        }
    }

    return (
        <section aria-labelledby={`${id}-title`} className="answer-check">
            <h2 id={`${id}-title`}>{t.title}</h2>

            {numeric.length === 0 ? <p>{t.none}</p> : (
                <form
                    onSubmit={(event) => {
                        event.preventDefault()
                        check()
                    }}
                >
                    {numeric.map((answer, index) => {
                        const verdict = verdicts[index]

                        return (
                            <div className="answer-check-row" key={index}>
                                <label htmlFor={`${id}-${index}`} lang="ru">
                                    <MathText text={answer.label} />
                                </label>

                                <input
                                    aria-describedby={`${id}-${index}-note`}
                                    autoComplete="off"
                                    id={`${id}-${index}`}
                                    inputMode="text"
                                    onChange={({ target }) => {
                                        setInputs({
                                            ...inputs,
                                            [index]: target.value,
                                        })
                                        setVerdicts({
                                            ...verdicts,
                                            [index]: undefined,
                                        })
                                    }}
                                    spellCheck={false}
                                    type="text"
                                    value={inputs[index] ?? ''}
                                />

                                <span className="answer-check-unit" lang="ru">
                                    <MathText text={answer.unit} />
                                </span>

                                <span
                                    className={
                                        'answer-check-note '
                                        + `answer-check-note--${verdict}`
                                    }
                                    id={`${id}-${index}-note`}
                                    role="status"
                                >
                                    {verdict === 'right' ? (
                                        <Check aria-hidden="true" size={16} />
                                    ) : null}
                                    {verdict === 'wrong' ? (
                                        <X aria-hidden="true" size={16} />
                                    ) : null}
                                    {verdict ? t[verdict] : null}
                                </span>
                            </div>
                        )
                    })}

                    <div className="answer-check-submit">
                        <button className="btn btn--primary" type="submit">
                            {t.check}
                        </button>

                        {checked.length > 0 ? (
                            <span>{t.score(rightCount, numeric.length)}</span>
                        ) : null}
                    </div>

                    {numeric.length < answers.length ? <p>{t.rest}</p> : null}
                </form>
            )}
        </section>
    )
}


export default AnswerCheck
