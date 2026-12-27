import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Check, X } from 'lucide-react'

import { useAuth } from '../../auth/useAuth'
import LoadError from '../../components/LoadError'
import { loadPrakCheck } from '../../data/prakChecks'
import type { CheckField, PrakCheck } from '../../data/prakChecks'
import { useLanguage } from '../../i18n/language'
import { useText } from '../../i18n/text'
import { setPrakSolved, usePrakProgress } from '../../progress/prakProgress'
import { checkText } from './checkText'
import type {
    AnswerCheck,
    CheckRequest,
    PlotCheck,
    WorkCheck,
} from './messages'
import type { NotebookCell } from './notebookFile'
import type { CellRun } from './usePython'
import './CheckPanel.css'


type Words = (typeof checkText)['ru']


function readAnswers(key: string): Record<string, string> {
    try {
        return JSON.parse(localStorage.getItem(key) ?? '{}')
    } catch {
        return {}
    }
}

function saveAnswers(key: string, answers: Record<string, string>) {
    try {
        localStorage.setItem(key, JSON.stringify(answers))
    } catch {
        // Ответы останутся до закрытия страницы.
    }
}


function describeAnswer(
    result: AnswerCheck,
    t: Words,
    language: 'ru' | 'en',
): string {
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


function Field({ field, value, onChange }: {
    field: CheckField
    value: string
    onChange: (value: string) => void
}) {
    const t = useText(checkText)
    const language = useLanguage()
    const unit = 'unit' in field ? field.unit[language] : ''
    const isList = field.kind === 'names' || field.kind === 'numbers'

    return (
        <label className="check-field">
            <span>{field.name[language]}</span>

            {field.kind === 'choice' ? (
                <select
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
            ) : (
                <span className="check-input">
                    <input
                        autoCapitalize="off"
                        autoComplete="off"
                        data-list={isList || undefined}
                        onChange={(event) => onChange(event.target.value)}
                        placeholder={isList ? t.list : undefined}
                        spellCheck={false}
                        type="text"
                        value={value}
                    />
                    {unit ? <span>{unit}</span> : null}
                </span>
            )}
        </label>
    )
}


/*
 * Проверка работы: ответы вписываются в поля, а графики и
 * промежуточные числа берутся из ноутбука.
 */
function CheckPanel({
    taskId,
    cells,
    runs,
    status,
    onCheck,
    onShowCell,
}: {
    taskId: string
    cells: readonly NotebookCell[] | null
    runs: Record<string, CellRun>
    // чем занят Python, если это надолго
    status: string
    onCheck: (request: CheckRequest) => Promise<WorkCheck | null>
    onShowCell: (id: string) => void
}) {
    const t = useText(checkText)
    const language = useLanguage()
    const userId = useAuth().user?.id
    const { solved } = usePrakProgress()
    const storageKey = `astro-trainer:prak-answers:v1:${userId}:${taskId}`
    const [spec, setSpec] = useState<PrakCheck | null>(null)
    const [error, setError] = useState('')
    const [attempt, setAttempt] = useState(0)
    const [answers, setAnswers] = useState(() => readAnswers(storageKey))
    const [isChecking, setIsChecking] = useState(false)
    const [isBroken, setIsBroken] = useState(false)
    // вместе с ответами, которые проверяли: изменённое поле без отметки
    const [checked, setChecked] = useState<{
        number: number
        result: WorkCheck
        answers: Record<string, string>
    } | null>(null)

    useEffect(() => {
        let isCurrent = true

        loadPrakCheck(taskId).then(
            (loaded) => {
                if (isCurrent) {
                    setSpec(loaded)
                    setError('')
                }
            },
            (reason: Error) => {
                if (isCurrent) {
                    setError(reason.message)
                }
            },
        )

        return () => {
            isCurrent = false
        }
    }, [taskId, attempt])

    if (!spec) {
        return error
            ? (
                <LoadError
                    message={error}
                    onRetry={() => setAttempt(attempt + 1)}
                />
            )
            : null
    }

    function changeAnswer(id: string, value: string) {
        const next = { ...answers, [id]: value }

        setAnswers(next)
        saveAnswers(storageKey, next)
    }

    async function check() {
        if (!spec || !cells) {
            return
        }

        setIsChecking(true)
        setIsBroken(false)

        const result = await onCheck({
            spec: spec.source,
            answers,
            cells: cells.map(({ id, source }) => ({ id, source })),
        })

        setIsChecking(false)

        if (!result) {
            setIsBroken(true)
            return
        }

        setChecked({
            number: (checked?.number ?? 0) + 1,
            result,
            answers,
        })

        if (
            result.score === 100
            && userId !== undefined
            && !solved.has(taskId)
        ) {
            setPrakSolved(userId, taskId, true)
        }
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
    const failed = cells?.filter(({ id }) => runs[id]?.state === 'error') ?? []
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

    return (
        <form
            className="check"
            onSubmit={(event) => {
                event.preventDefault()
                void check()
            }}
        >
            <p className="check-hint">{t.hint}</p>

            {spec.answers.map((field) => {
                const value = answers[field.id] ?? ''
                const verdict = (checked?.answers[field.id] ?? '') === value
                    ? result?.answers.find(({ id }) => id === field.id)
                    : undefined

                return (
                    <div className="check-answer" key={field.id}>
                        <Field
                            field={field}
                            onChange={(next) => changeAnswer(field.id, next)}
                            value={value}
                        />

                        {verdict ? (
                            <Verdict isRight={verdict.status === 'ok'}>
                                {describeAnswer(verdict, t, language)}
                            </Verdict>
                        ) : null}

                        {verdict && verdict.status !== 'ok' ? (
                            <Steps
                                key={checked?.number}
                                result={verdict}
                                spec={spec}
                            />
                        ) : null}
                    </div>
                )
            })}

            <div className="check-run">
                <button
                    className="btn btn--primary"
                    disabled={isChecking || !cells}
                    type="submit"
                >
                    {isChecking ? t.checking : t.check}
                </button>

                <p role="status">
                    {isChecking ? status : ''}
                    {!isChecking && isBroken ? t.broken : ''}
                    {!isChecking && !isBroken && result ? (
                        <strong>{t.score(result.score)}</strong>
                    ) : null}
                </p>
            </div>

            {result && !isChecking ? (
                <>
                    {result.score === 100 ? (
                        <p className="check-hint">{t.solved}</p>
                    ) : null}

                    {failed.length > 0 ? (
                        <p className="check-hint">
                            {t.failedCells(failed.length)}
                            {' '}
                            {failed.map(({ id }) => cellLink(id))}
                        </p>
                    ) : null}
                </>
            ) : null}

            {plots.length > 0 ? (
                <section className="check-plots">
                    <h3>{t.plots}</h3>

                    {plots.map(({ plot, found }) => {
                        const problems = describePlot(found, plot, t, language)

                        return (
                            <div className="check-answer" key={plot.id}>
                                <p className="check-plot-name">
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
        </form>
    )
}


export default CheckPanel
