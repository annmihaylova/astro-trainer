import { useState } from 'react'
import { Link } from 'react-router'

import type { StudyOverview } from '../hooks/useStudyOverview'
import { defineText, useText } from '../i18n/text'
import { usePageTransition } from '../pageTransition'
import {
    getBlitzCardIds,
    loadBlitzCategories,
} from '../progress/blitzProgress'
import { useBlitzDifficulty } from '../progress/blitzDifficulty'
import { getMessierProgressOverview } from '../progress/messierProgress'
import { getSkyChartResultPercent } from '../progress/skyChartResults'
import {
    getStarsProgressOverviews,
    loadStarsMode,
} from '../progress/starsProgress'
import { sectionText } from '../siteSections'
import './StudyRows.css'


const text = defineText({
    ru: {
        lastChart: (percent: number) => `последний ${percent}%`,
        count: (done: number, total: number) => `${done} из ${total}`,
    },
    en: {
        lastChart: (percent: number) => `last one ${percent}%`,
        count: (done: number, total: number) => `${done} of ${total}`,
    },
})


type StudyRowProps = {
    to: string
    title: string
    done?: number
    total?: number
    note?: string
}


export function StudyRow({
    to,
    title,
    done,
    total,
    note,
}: StudyRowProps) {
    const t = useText(text)
    const openPage = usePageTransition()
    const hasProgress =
        done !== undefined && total !== undefined && total > 0

    return (
        <li>
            <Link
                className="study-row"
                onClick={(event) => openPage(event, to, 'forward')}
                to={to}
            >
                <span className="study-row-title">{title}</span>

                {hasProgress ? (
                    <>
                        <span aria-hidden="true" className="study-row-bar">
                            <span style={{ width: `${done / total * 100}%` }} />
                        </span>

                        <span className="study-row-note">
                            {t.count(done, total)}
                        </span>
                    </>
                ) : note ? (
                    <span className="study-row-note">{note}</span>
                ) : null}
            </Link>
        </li>
    )
}


type RowsProps = {
    overview: StudyOverview | null
}


export function NablaRows({ overview }: RowsProps) {
    const t = useText(text)
    const names = useText(sectionText)
    // колода та же, что выбрана в тренажёре
    const [starsMode] = useState(loadStarsMode)
    const messier = overview
        ? getMessierProgressOverview(overview.messier)
        : null
    const stars = overview
        ? getStarsProgressOverviews(overview.stars)[starsMode]
        : null
    const lastChart = overview?.skyCharts[0]

    return (
        <ul className="study-rows">
            <StudyRow
                done={messier?.learned}
                title={names.places.messier}
                to="/nabla/messier"
                total={messier?.total}
            />
            <StudyRow
                done={stars?.learned}
                title={names.places.stars}
                to="/nabla/stars"
                total={stars?.total}
            />
            <StudyRow
                note={lastChart
                    ? t.lastChart(getSkyChartResultPercent(lastChart))
                    : undefined}
                title={names.places.skycharts}
                to="/nabla/skycharts"
            />
            <StudyRow
                title={names.places.nablaTheory}
                to="/nabla/theory"
            />
        </ul>
    )
}


export function BlitzRows({ overview }: RowsProps) {
    const names = useText(sectionText)
    const { levels } = useBlitzDifficulty()
    // колода та же, что выбрана в тренажёре
    const [categories] = useState(loadBlitzCategories)
    const cardIds = new Set(getBlitzCardIds(categories, levels))
    const learned = overview?.blitz.filter(
        (item) => item.learned && cardIds.has(item.item_id),
    ).length

    return (
        <ul className="study-rows">
            <StudyRow
                done={learned}
                title={names.places.cards}
                to="/blitz/cards"
                total={cardIds.size}
            />
            <StudyRow
                title={names.places.formulas}
                to="/blitz/formulas"
            />
            <StudyRow
                title={names.places.methods}
                to="/blitz/theory"
            />
        </ul>
    )
}
