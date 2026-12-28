import { useState } from 'react'
import type { ReactNode } from 'react'
import { Check, X } from 'lucide-react'

import LoadError from '../../components/LoadError'
import type { CheckField, PrakCheck } from '../../data/prakChecks'
import { useLanguage } from '../../i18n/language'
import { useText } from '../../i18n/text'
import { checkText, toSuperscript } from './checkText'
import type { AnswerCheck, PlotCheck } from './messages'
import type { usePrakCheck } from './usePrakCheck'
import type { CellRun } from './usePython'
import './CheckPanel.css'


type Words = (typeof checkText)['ru']


function describeAnswer(
    result: AnswerCheck,
    t: Words,
    language: 'ru' | 'en',
): string {
    if (result.status === 'open') {
        return ''
    }

    if (result.status !== 'wrong') {
        return result.status === 'ok' ? t.right : t[result.status]
    }

    if (result.formula) {
        return t.formula
    }

    switch (result.code) {
        case 'sign':
            return t.sign
        case 'power':
            return t.power(result.power ?? 0)
        case 'factor': {
            const factor = result.factor ?? ''

            return t.factors[factor] ?? t.factor(factor)
        }
        case 'near':
            return t.near
        case 'mistake':
            return result.text?.[language] ?? t.wrong
        case 'names':
            return t.names(
                result.found ?? 0,
                result.total ?? 0,
                result.extra ?? 0,
            )
        case 'numbers':
            return t.numbers(result.found ?? 0, result.total ?? 0)
        default:
            return t.wrong
    }
}


// Число, как его пишут в ответе: 2.2 · 10⁴, а не 21983.083488930737.
function formatNumber(value: number): string {
    const size = Math.abs(value)

    if (size !== 0 && (size >= 1e6 || size < 1e-3)) {
        const [digits, power] = value.toExponential(2).split('e')

        return `${Number(digits)} · 10${toSuperscript(Number(power))}`
    }

    return String(Number(value.toPrecision(size >= 1000 ? 6 : 4)))
}


function describePlot(
    result: PlotCheck,
    plot: PrakCheck['plots'][number],
    t: Words,
    language: 'ru' | 'en',
): string[] {
    if (result.cell === undefined) {
        return [t.plotMissing]
    }

    const data = result.data ?? 0
    const problems: string[] = []

    if (data < 0.8) {
        problems.push(data < 0.1
            ? t.plotNoData
            : t.plotData(Math.round(100 * data)))
    }

    if (!result.kind) {
        problems.push(t.plotKind)
    }

    if (result.swapped) {
        problems.push(t.plotSwapped)
    }

    for (const axis of ['x', 'y'] as const) {
        const name = (axis === 'x' ? plot.xName : plot.yName)[language]
        const side = result.turned ? (axis === 'x' ? 'y' : 'x') : axis

        if (result[axis] === 'missing') {
            problems.push(t.axisMissing(side, name))
        } else if (result[axis] === 'wrong') {
            problems.push(t.axisWrong(side, name))
        }
    }

    return problems
}


function Verdict({ isRight, children }: {
    isRight: boolean
    children: ReactNode
}) {
    const Icon = isRight ? Check : X

    return (
        <p className="check-verdict" data-right={isRight}>
            <Icon aria-hidden="true" size={16} />
            <span>{children}</span>
        </p>
    )
}


// Что уже сделано на пути к ответу. Следующий шаг — только по просьбе.
function Steps({ result, spec }: { result: AnswerCheck, spec: PrakCheck }) {
    const t = useText(checkText)
    const language = useLanguage()
    const [shown, setShown] = useState(0)
    const done = result.done ?? []
    const left = result.left ?? []
    const nameOf = (id: string) => (
        spec.steps.find((step) => step.id === id)?.name[language]
    )
    const hidden = left.length - shown

    return (
        <div className="check-steps">
            {done.length > 0 ? (
                <>
                    <p>{t.found}</p>
                    <ul>
                        {done.map((id) => (
                            <li data-done key={id}>{nameOf(id)}</li>
                        ))}
                    </ul>
                </>
            ) : <p>{t.nothingFound}</p>}

            {shown > 0 ? (
                <ul>
                    {left.slice(0, shown).map((id) => (
                        <li key={id}>{nameOf(id)}</li>
                    ))}
                </ul>
            ) : null}

            {hidden > 0 ? (
                <p>
                    {t.left(left.length)}
                    {' '}
                    <button
                        className="check-link"
                        onClick={() => setShown(shown + 1)}
                        type="button"
                    >
                        {t.nextStep}
                    </button>
                </p>
            ) : null}
        </div>
    )
}


function Field({ field, label, value, onChange }: {
    field: CheckField
    // у вписанного ответа название уже стоит строкой выше
    label?: string
    value: string
    onChange: (value: string) => void
}) {
    const t = useText(checkText)
    const language = useLanguage()
    const unit = 'unit' in field ? field.unit[language] : ''
    const isList = field.kind === 'names' || field.kind === 'numbers'

    if (field.kind === 'choice') {
        return (
            <select
                aria-label={label}
                onChange={(event) => onChange(event.target.value)}
                value={value}
            >
                <option value="">{t.choose}</option>
                {field.options.map((option) => (
                    <option key={option.id} value={option.id}>
                        {option[language]}
                    </option>
                ))}
            </select>
        )
    }

    return (
        <span className="check-input">
            <input
                aria-label={label}
                autoCapitalize="off"
                autoComplete="off"
                data-list={isList || undefined}
                onChange={(event) => onChange(event.target.value)}
                placeholder={isList ? t.list : undefined}
                spellCheck={false}
                title={isList ? undefined : t.fieldHint}
                type="text"
                value={value}
            />
            {unit ? <span>{unit}</span> : null}
        </span>
    )
}


// Что нашлось в коде: значение и откуда оно.
function Found({ field, result, cellLink }: {
    field: CheckField
    result: AnswerCheck
    cellLink: (id: string) => ReactNode
}) {
    const t = useText(checkText)
    const language = useLanguage()
    const { from, value, values } = result
    const numbers = values ?? (value === undefined ? [] : [value])
    const unit = 'unit' in field ? field.unit[language] : ''

    if (!from) {
        return null
    }

    return (
        <p className="check-found">
            {numbers.length > 0 ? (
                <strong>
                    {numbers.map(formatNumber).join('; ')}
                    {unit ? ` ${unit}` : ''}
                </strong>
            ) : null}
            {from.name ? (
                <span>
                    {t.variable}
                    {' '}
                    <code>{from.name}</code>
                </span>
            ) : null}
            {from.cell ? cellLink(from.cell) : null}
        </p>
    )
}


function Answer({ field, check, cellLink }: {
    field: CheckField
    check: ReturnType<typeof usePrakCheck>
    cellLink: (id: string) => ReactNode
}) {
    const t = useText(checkText)
    const language = useLanguage()
    const { checked, spec } = check
    const value = check.answers[field.id] ?? ''
    const [isTyping, setIsTyping] = useState(value !== '')
    const isConclusion = field.kind === 'choice' || field.manual
    const name = field.name[language]
    const result = (checked?.answers[field.id] ?? '') === value
        ? checked?.result.answers.find(({ id }) => id === field.id)
        : undefined
    const verdict = result && result.status !== 'open' ? result : undefined

    return (
        <div className="check-answer">
            <div className="check-name">
                <span>{name}</span>

                {isConclusion || (!verdict && !isTyping)
                    || verdict?.status === 'ok' && !isTyping
                    ? null
                    : (
                        <button
                            className="check-link"
                            onClick={() => {
                                if (isTyping) {
                                    check.changeAnswer(field.id, '')
                                }

                                setIsTyping(!isTyping)
                            }}
                            type="button"
                        >
                            {isTyping ? t.takeFromCode : t.typeOwn}
                        </button>
                    )}
            </div>

            {isConclusion || isTyping ? (
                <Field
                    field={field}
                    label={name}
                    onChange={(next) => check.changeAnswer(field.id, next)}
                    value={value}
                />
            ) : null}

            {verdict ? (
                <>
                    <Verdict isRight={verdict.status === 'ok'}>
                        {describeAnswer(verdict, t, language)}
                    </Verdict>

                    <Found
                        cellLink={cellLink}
                        field={field}
                        result={verdict}
                    />

                    {verdict.status !== 'ok' && spec ? (
                        <Steps
                            key={checked?.number}
                            result={verdict}
                            spec={spec}
                        />
                    ) : null}
                </>
            ) : null}
        </div>
    )
}


/*
 * Итог проверки. Ответы, графики и промежуточные числа берутся из
 * ноутбука. Вписывают только то, чего в коде не видно.
 */
function CheckPanel({
    check,
    canCheck,
    runs,
    failed,
    status,
    onShowCell,
}: {
    check: ReturnType<typeof usePrakCheck>
    canCheck: boolean
    runs: Record<string, CellRun>
    // ячейки, которые закончились ошибкой
    failed: readonly string[]
    // чем занят Python, если это надолго
    status: string
    onShowCell: (id: string) => void
}) {
    const t = useText(checkText)
    const language = useLanguage()
    const { spec, checked, isChecking, isBroken } = check

    if (!spec) {
        return check.error
            ? <LoadError message={check.error} onRetry={check.retry} />
            : null
    }

    const cellLink = (id: string) => (
        <button
            className="check-link"
            key={id}
            onClick={() => onShowCell(id)}
            type="button"
        >
            {t.cell(runs[id]?.count ?? null)}
        </button>
    )
    const result = checked?.result
    // необязательный график показываем, только если он нарисован
    const plots = spec.plots.flatMap((plot) => {
        const found = result?.plots.find(({ id }) => id === plot.id)

        return found && (plot.required || found.cell !== undefined)
            ? [{ plot, found }]
            : []
    })
    const bare = [...new Set(
        result?.others
            .filter(({ x, y }) => !x || !y)
            .map(({ cell }) => cell),
    )]

    const isConclusion = (field: CheckField) => (
        field.kind === 'choice' || Boolean(field.manual)
    )
    const computed = spec.answers.filter((field) => !isConclusion(field))
    const conclusions = spec.answers.filter(isConclusion)
    const row = (field: CheckField) => (
        <Answer
            cellLink={cellLink}
            check={check}
            field={field}
            key={field.id}
        />
    )

    return (
        <form
            className="check"
            onSubmit={(event) => {
                event.preventDefault()
                void check.check()
            }}
        >
            <div className="check-card check-run">
                <p role="status">
                    {isChecking ? status || t.checking : ''}
                    {!isChecking && isBroken ? t.broken : ''}
                    {!isChecking && !isBroken && result ? (
                        <strong>{t.score(result.score)}</strong>
                    ) : null}
                    {!isChecking && !isBroken && !result ? t.hint : ''}
                </p>

                <button
                    className="btn btn--primary"
                    disabled={isChecking || !canCheck}
                    type="submit"
                >
                    {t.check}
                </button>

                {result && !isChecking ? (
                    <span
                        aria-hidden="true"
                        className="check-bar"
                        data-full={result.score === 100 || undefined}
                    >
                        <span style={{ width: `${result.score}%` }} />
                    </span>
                ) : null}

                {result?.score === 100 && !isChecking ? (
                    <p className="check-hint">{t.solved}</p>
                ) : null}

                {result && !isChecking && failed.length > 0 ? (
                    <p className="check-hint">
                        {t.failedCells(failed.length)}
                        {' '}
                        {failed.map(cellLink)}
                    </p>
                ) : null}
            </div>

            {computed.length > 0 ? (
                <section className="check-card">
                    {computed.map(row)}
                </section>
            ) : null}

            {plots.length > 0 ? (
                <section className="check-card">
                    <h3>{t.plots}</h3>

                    {plots.map(({ plot, found }) => {
                        const problems = describePlot(found, plot, t, language)

                        return (
                            <div className="check-answer" key={plot.id}>
                                <p className="check-name">
                                    <span>{plot.name[language]}</span>
                                    {found.cell === undefined
                                        ? null
                                        : cellLink(found.cell)}
                                </p>

                                {problems.length > 0
                                    ? problems.map((problem) => (
                                        <Verdict
                                            isRight={false}
                                            key={problem}
                                        >
                                            {problem}
                                        </Verdict>
                                    ))
                                    : (
                                        <Verdict isRight>
                                            {t.plotRight}
                                        </Verdict>
                                    )}
                            </div>
                        )
                    })}
                </section>
            ) : null}

            {bare.length > 0 ? (
                <p className="check-hint">
                    {t.others}
                    {': '}
                    {bare.map(cellLink)}
                </p>
            ) : null}

            {conclusions.length > 0 ? (
                <section className="check-card">
                    <h3>{t.conclusions}</h3>
                    <p className="check-hint">{t.conclusionsHint}</p>

                    {conclusions.map(row)}
                </section>
            ) : null}
        </form>
    )
}


export default CheckPanel
