import {
    defineText,
    useText,
} from '../i18n/text'
import './DeckProgressStrip.css'


const text = defineText({
    ru: {
        totalObjects: 'Всего объектов',
        learned: 'Выучено',
        inProgress: 'В процессе',
        notStarted: 'Не начато',
        fullyLearned: 'полностью выучено',
        of: 'из',
        summary: (
            title: string,
            learned: number,
            inProgress: number,
            notStarted: number,
            total: number,
        ) =>
            `${title}: выучено ${learned} из ${total}, `
            + `в процессе ${inProgress} из ${total}, `
            + `не начато ${notStarted} из ${total}`,
    },
    en: {
        totalObjects: 'Total objects',
        learned: 'Learned',
        inProgress: 'In progress',
        notStarted: 'Not started',
        fullyLearned: 'fully learned',
        of: 'of',
        summary: (
            title: string,
            learned: number,
            inProgress: number,
            notStarted: number,
            total: number,
        ) =>
            `${title}: ${learned} of ${total} learned, `
            + `${inProgress} of ${total} in progress, `
            + `${notStarted} of ${total} not started`,
    },
})


type DeckProgressStripProps = {
    title: string
    total: number
    learned: number
    inProgress: number
    notStarted: number
    requiredStreak: number
    inProgressStreakCounts:
        readonly number[]
    totalLabel?: string
}


type ProgressSection = {
    key:
        | 'learned'
        | 'in-progress'
        | 'not-started'
    label: string
    count: number
}


/*
 * Оттенок «в процессе» зависит от серии:
 * 1 — приглушённый синий, requiredStreak - 1 —
 * полный акцентный цвет сайта. Если уровень
 * всего один, берём полный акцент.
 */
function getInProgressColor(
    streak: number,
    requiredStreak: number,
): string {
    const maximumStreak =
        requiredStreak - 1

    const share =
        maximumStreak <= 1
            ? 1
            : (streak - 1) / (maximumStreak - 1)

    const accentPercentage =
        Math.round(40 + share * 60)

    return (
        'color-mix(in srgb, '
        + `var(--accent) ${accentPercentage}%, `
        + 'var(--bar-track))'
    )
}


/*
 * Ровные ступени без размытия: ширина каждой —
 * число карточек с такой серией. Длинные серии
 * стоят слева, рядом с «Выучено».
 */
function buildInProgressBackground(
    streakCounts: readonly number[],
    requiredStreak: number,
): string {
    const total = streakCounts.reduce(
        (sum, count) => sum + count,
        0,
    )

    let completed = 0
    const stops: string[] = []

    for (
        let index = streakCounts.length - 1;
        index >= 0;
        index -= 1
    ) {
        const count = streakCounts[index]

        if (count === 0) {
            continue
        }

        const start = completed / total * 100
        completed += count
        const end = completed / total * 100

        stops.push(
            getInProgressColor(
                index + 1,
                requiredStreak,
            )
            + ` ${start.toFixed(2)}% ${end.toFixed(2)}%`,
        )
    }

    return `linear-gradient(90deg, ${stops.join(', ')})`
}


function DeckProgressStrip({
    title,
    total,
    learned,
    inProgress,
    notStarted,
    requiredStreak,
    inProgressStreakCounts,
    totalLabel,
}: DeckProgressStripProps) {
    const t = useText(text)

    const learnedPercentage =
        total === 0
            ? 0
            : Math.round(
                  learned / total * 100,
              )

    const sections: ProgressSection[] = [
        {
            key: 'learned',
            label: t.learned,
            count: learned,
        },
        {
            key: 'in-progress',
            label: t.inProgress,
            count: inProgress,
        },
        {
            key: 'not-started',
            label: t.notStarted,
            count: notStarted,
        },
    ]


    return (
        <article className="deck-progress-card">
            <header className="deck-progress-heading">
                <div>
                    <h3>{title}</h3>
                </div>

                <div className="deck-progress-percentage">
                    <strong>
                        {learnedPercentage}%
                    </strong>

                    <span>
                        {t.fullyLearned}
                    </span>
                </div>
            </header>

            <div
                aria-label={
                    t.summary(
                        title,
                        learned,
                        inProgress,
                        notStarted,
                        total,
                    )
                }
                className="deck-progress-bar"
                role="group"
            >
                {sections.map((section) => {
                    if (section.count === 0) {
                        return null
                    }

                    const tooltip =
                        `${section.label}: `
                        + `${section.count} ${t.of} ${total}`

                    return (
                        <span
                            aria-label={tooltip}
                            className={
                                'deck-progress-section '
                                + `deck-progress-section--${section.key}`
                            }
                            key={section.key}
                            role="img"
                            style={{
                                flexGrow:
                                    section.count,

                                background:
                                    section.key
                                    === 'in-progress'
                                        ? buildInProgressBackground(
                                            inProgressStreakCounts,
                                            requiredStreak,
                                        )
                                        : undefined,
                            }}
                            tabIndex={0}
                        >
                            <span
                                aria-hidden="true"
                                className="deck-progress-tooltip"
                            >
                                {section.label}:{' '}
                                <strong>
                                    {section.count}
                                </strong>{' '}
                                {t.of} {total}
                            </span>
                        </span>
                    )
                })}
            </div>

            <div className="deck-progress-legend">
                <div className="deck-progress-legend-item">
                    <span
                        className="
                            deck-progress-legend-dot
                            deck-progress-legend-dot--learned
                        "
                    />

                    <div>
                        <span>{t.learned}</span>
                        <strong>{learned}</strong>
                    </div>
                </div>

                <div className="deck-progress-legend-item">
                    <span
                        className="
                            deck-progress-legend-dot
                            deck-progress-legend-dot--progress
                        "
                    />

                    <div>
                        <span>{t.inProgress}</span>
                        <strong>{inProgress}</strong>
                    </div>
                </div>

                <div className="deck-progress-legend-item">
                    <span
                        className="
                            deck-progress-legend-dot
                            deck-progress-legend-dot--empty
                        "
                    />

                    <div>
                        <span>{t.notStarted}</span>
                        <strong>{notStarted}</strong>
                    </div>
                </div>

                <div className="deck-progress-total">
                    {totalLabel ?? t.totalObjects}: {total}
                </div>
            </div>
        </article>
    )
}


export default DeckProgressStrip
