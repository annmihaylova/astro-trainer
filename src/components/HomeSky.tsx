import { useMemo, useState } from 'react'
import type { CSSProperties, PointerEvent } from 'react'

import type { StudyOverview } from '../hooks/useStudyOverview'
import homeSky from '../data/homeSky.json'
import { messierObjects } from '../data/messierObjects'
import { mainStars, stars } from '../data/stars'
import theorySky from '../data/theorySky.json'
import { parseAngle } from '../features/skycharts/parseAngle'
import { useLanguage } from '../i18n/language'
import { starName } from '../i18n/localizedData'
import { defineText, useText } from '../i18n/text'
import { REQUIRED_STREAK } from '../progress/spacedRepetition'


const text = defineText({
    ru: {
        label: (lit: number, total: number) =>
            `Карта неба. Выучено ${lit} из ${total} звёзд `
            + 'и объектов Мессье.',
        plainLabel: 'Карта неба.',
        learned: 'выучено',
        streak: (streak: number) =>
            `серия ${streak} из ${REQUIRED_STREAK}`,
        notStarted: 'ещё не начато',
    },
    en: {
        label: (lit: number, total: number) =>
            `Sky map. ${lit} of ${total} stars `
            + 'and Messier objects learned.',
        plainLabel: 'Sky map.',
        learned: 'learned',
        streak: (streak: number) =>
            `streak ${streak} of ${REQUIRED_STREAK}`,
        notStarted: 'not started',
    },
})


type SkyMark = {
    id: string
    kind: 'star' | 'messier'
    x: number
    y: number
    size: number
    // 0 — не начато, 1 — выучено
    light: number
    streak: number
    name: string
}


const RADIUS = 300
const SOUTH_LIMIT_DEG = -72
// дальше этого расстояния от метки подпись не меняется
const HOVER_DISTANCE = 16

const starCoordinates =
    homeSky as unknown as Record<string, [number, number, number]>

const backgroundStars =
    theorySky.stars as [number, number, number][]

const constellationLines =
    Object.values(theorySky.lines).flat() as number[][]


/*
 * Равновеликая проекция с северным полюсом в центре,
 * вид изнутри сферы: прямое восхождение растёт
 * по часовой стрелке. Внизу стоят созвездия, которые
 * сегодня в полночь проходят через юг.
 */
function createProjection(midnightRaDeg: number) {
    const scale = RADIUS / Math.sin(
        (90 - SOUTH_LIMIT_DEG) / 2 * Math.PI / 180,
    )

    return (raDeg: number, decDeg: number): [number, number] => {
        const distance = scale * Math.sin(
            (90 - decDeg) / 2 * Math.PI / 180,
        )
        const angle =
            (raDeg - midnightRaDeg) * Math.PI / 180

        return [
            -distance * Math.sin(angle),
            distance * Math.cos(angle),
        ]
    }
}


function getMidnightRa(date: Date): number {
    // около 22 сентября в полночь на юге α = 0
    const daysSinceEquinox = (
        date.getTime()
        - Date.UTC(date.getUTCFullYear(), 8, 22)
    ) / 86_400_000

    return daysSinceEquinox / 365.25 * 360
}


function starSize(magnitude: number): number {
    return Math.max(0.9, 4.6 - magnitude * 0.85)
}


/*
 * Карта прогресса: метка тем ярче, чем длиннее
 * серия правильных ответов.
 */
function HomeSky({
    overview,
}: {
    overview: StudyOverview | null
}) {
    const t = useText(text)
    const language = useLanguage()
    const [hoveredId, setHoveredId] =
        useState<string | null>(null)
    const [project] = useState(() => (
        createProjection(getMidnightRa(new Date()))
    ))

    const background = useMemo(() => {
        const points = backgroundStars.map(
            ([ra, dec]) => project(ra, dec),
        )

        const lines = constellationLines
            .filter((line) => line.every(
                (index) =>
                    backgroundStars[index][1] > SOUTH_LIMIT_DEG,
            ))
            .map((line) => 'M' + line.map(
                (index) => points[index]
                    .map((value) => value.toFixed(1))
                    .join(' '),
            ).join('L'))
            .join('')

        return (
            <>
                {[60, 30, 0, -30].map((dec) => (
                    <circle
                        className="home-sky-grid"
                        key={dec}
                        r={Math.hypot(...project(0, dec))}
                    />
                ))}

                <path
                    className="home-sky-lines"
                    d={lines}
                />

                {points.map(([x, y], index) => (
                    backgroundStars[index][1] > SOUTH_LIMIT_DEG ? (
                        <circle
                            className="home-sky-dot"
                            cx={x}
                            cy={y}
                            key={index}
                            r={starSize(backgroundStars[index][2]) * 0.6}
                        />
                    ) : null
                ))}
            </>
        )
    }, [project])

    const marks = useMemo<SkyMark[]>(() => {
        const streaks = new Map<string, number>()

        for (const item of [
            ...(overview?.stars ?? []),
            ...(overview?.messier ?? []),
        ]) {
            streaks.set(item.item_id, item.streak)
        }

        const mainIds = new Set(mainStars.map((star) => star.id))

        const starMarks = stars
            // дополнительные звёзды видны, когда они уже начаты
            .filter((star) => (
                mainIds.has(star.id) || streaks.has(star.id)
            ))
            .flatMap((star): SkyMark[] => {
                const place = starCoordinates[star.id]

                if (!place) {
                    return []
                }

                const [x, y] = project(place[0], place[1])
                const streak = streaks.get(star.id) ?? 0

                return [{
                    id: star.id,
                    kind: 'star',
                    x,
                    y,
                    size: starSize(place[2]),
                    light: streak / REQUIRED_STREAK,
                    streak,
                    name: `${starName(star, language)}, ${star.designation}`,
                }]
            })

        const messierMarks = messierObjects.map(
            (object): SkyMark => {
                const id = `m${object.number}`
                const [x, y] = project(
                    parseAngle(object.rightAscension) * 15,
                    parseAngle(object.declination),
                )
                const streak = streaks.get(id) ?? 0

                return {
                    id,
                    kind: 'messier',
                    x,
                    y,
                    size: 3,
                    light: streak / REQUIRED_STREAK,
                    streak,
                    name: object.title,
                }
            },
        )

        return [...messierMarks, ...starMarks]
    }, [language, overview, project])

    const hovered =
        marks.find((mark) => mark.id === hoveredId) ?? null

    const litCount =
        marks.filter((mark) => mark.light >= 1).length

    function handlePointer(event: PointerEvent<SVGSVGElement>) {
        const frame = event.currentTarget.getBoundingClientRect()
        const scale = 2 * (RADIUS + 6) / frame.width
        const x = (event.clientX - frame.left) * scale - RADIUS - 6
        const y = (event.clientY - frame.top) * scale - RADIUS - 6

        let nearestId: string | null = null
        let nearestDistance = HOVER_DISTANCE

        for (const mark of marks) {
            const distance = Math.hypot(mark.x - x, mark.y - y)

            if (distance < nearestDistance) {
                nearestId = mark.id
                nearestDistance = distance
            }
        }

        setHoveredId(nearestId)
    }

    function describe(mark: SkyMark): string {
        if (mark.light >= 1) {
            return t.learned
        }

        return mark.streak > 0
            ? t.streak(mark.streak)
            : t.notStarted
    }

    return (
        <figure className="home-sky">
            <svg
                // Пока прогресс не загружен, о нём ничего не говорим.
                aria-label={overview
                    ? t.label(litCount, marks.length)
                    : t.plainLabel}
                onPointerDown={handlePointer}
                onPointerLeave={(event) => {
                    // Палец уходит с карты сразу после нажатия,
                    // а подпись должна остаться.
                    if (event.pointerType !== 'touch') {
                        setHoveredId(null)
                    }
                }}
                onPointerMove={handlePointer}
                role="img"
                viewBox={
                    `${-RADIUS - 6} ${-RADIUS - 6} `
                    + `${2 * RADIUS + 12} ${2 * RADIUS + 12}`
                }
            >
                <circle
                    className="home-sky-disc"
                    r={RADIUS + 4}
                />

                {background}

                {marks.map((mark) => {
                    const className = [
                        'home-sky-mark',
                        `home-sky-mark--${mark.kind}`,
                        mark.light >= 1 ? 'home-sky-mark--lit' : '',
                        mark.light > 0 ? 'home-sky-mark--started' : '',
                    ].filter(Boolean).join(' ')

                    return (
                        <circle
                            className={className}
                            cx={mark.x}
                            cy={mark.y}
                            key={mark.id}
                            r={mark.size}
                            style={{
                                '--light': mark.light,
                            } as CSSProperties}
                        />
                    )
                })}

                {hovered ? (
                    <circle
                        className="home-sky-cursor"
                        cx={hovered.x}
                        cy={hovered.y}
                        r={hovered.size + 6}
                    />
                ) : null}
            </svg>

            <figcaption>
                {hovered ? (
                    <>
                        <strong>{hovered.name}</strong>
                        {' '}
                        {overview ? describe(hovered) : null}
                    </>
                ) : null}
            </figcaption>
        </figure>
    )
}


export default HomeSky
