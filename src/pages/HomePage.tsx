import { useEffect, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'

import HomeSky from '../components/HomeSky'
import LoadError from '../components/LoadError'
import { BlitzRows, NablaRows, StudyRow } from '../components/StudyRows'
import { loadPrakIndex } from '../data/praks'
import type { PrakTask } from '../data/praks'
import { useStudyOverview } from '../hooks/useStudyOverview'
import { useLanguage } from '../i18n/language'
import { usePageTransition } from '../pageTransition'
import { defineText, useText } from '../i18n/text'
import { getLastTraining } from '../progress/lastTraining'
import type { TrainingKey } from '../progress/lastTraining'
import { usePrakProgress } from '../progress/prakProgress'
import { sectionText, siteSections } from '../siteSections'
import './home-page.css'


const text = defineText({
    ru: {
        title: 'Подготовка к отборам',
        start: 'Начать',
        resume: 'Продолжить',
        trainings: {
            messier: 'Мессье',
            stars: 'Звёзды',
            skycharts: 'Скайчарты',
            blitz: 'Карточки',
        } as Record<TrainingKey, string>,
        pastProblems: 'Задачи прошлых лет',
        error: 'Прогресс не загрузился.',
    },
    en: {
        title: 'Olympiad selection training',
        start: 'Start',
        resume: 'Continue',
        trainings: {
            messier: 'Messier',
            stars: 'Stars',
            skycharts: 'Sky charts',
            blitz: 'Cards',
        },
        pastProblems: 'Past problems',
        error: 'Progress did not load.',
    },
})


const TRAINING_PATHS: Record<TrainingKey, string> = {
    messier: '/nabla/messier',
    stars: '/nabla/stars',
    skycharts: '/nabla/skycharts',
    blitz: '/blitz/cards',
}


// Название раздела ведёт на его страницу.
function RoundTitle({
    round,
}: {
    round: 'nabla' | 'blitz' | 'practice' | 'theory'
}) {
    const names = useText(sectionText)
    const openPage = usePageTransition()
    const section = siteSections.find(({ key }) => key === round)
    const path = section?.path ?? '/'
    const Icon = section?.icon

    return (
        <h2>
            <Link
                onClick={(event) => openPage(event, path, 'forward')}
                to={path}
            >
                {Icon ? (
                    <Icon
                        aria-hidden="true"
                        className={`home-round-icon home-round-icon--${round}`}
                        size={18}
                        strokeWidth={1.75}
                    />
                ) : null}
                {names.sections[round]}
            </Link>
        </h2>
    )
}


/*
 * Главная: что делать дальше, карта выученного
 * и все разделы с прогрессом.
 */
function HomePage() {
    const t = useText(text)
    const names = useText(sectionText)
    const openPage = usePageTransition()
    const language = useLanguage()
    const { overview, hasError, retry } = useStudyOverview()
    const solvedPraks = usePrakProgress().solved
    const [praks, setPraks] = useState<PrakTask[]>([])
    const [lastTraining] = useState(getLastTraining)

    useEffect(() => {
        loadPrakIndex(language)
            .then(setPraks)
            .catch(() => {
                // без числа задач строка остаётся ссылкой
            })
    }, [language])

    const nextTraining = lastTraining ?? 'messier'
    const [nextTitle, nextPath] = typeof nextTraining === 'string'
        ? [t.trainings[nextTraining], TRAINING_PATHS[nextTraining]]
        : [
            nextTraining.taskId.replace('_', ' '),
            `/practice/${nextTraining.taskId}/notebook`,
        ]
    const hasStarted =
        lastTraining !== null
        || Boolean(overview?.messier?.length)

    return (
        <main className="page home">
            <div className="home-main">
                <h1>{t.title}</h1>

                <Link
                    className="btn btn--primary home-next"
                    onClick={(event) => openPage(event, nextPath)}
                    to={nextPath}
                >
                    <span>
                        {hasStarted ? t.resume : t.start}
                        {': '}
                        {nextTitle}
                    </span>

                    <ArrowRight
                        aria-hidden="true"
                        size={18}
                    />
                </Link>

                {hasError ? (
                    <LoadError message={t.error} onRetry={retry} />
                ) : null}

                <section className="home-round">
                    <RoundTitle round="nabla" />

                    <NablaRows overview={overview} />
                </section>

                <section className="home-round">
                    <RoundTitle round="blitz" />

                    <BlitzRows overview={overview} />
                </section>

                <section className="home-round">
                    <RoundTitle round="practice" />

                    <ul className="study-rows">
                        <StudyRow
                            done={praks.filter(({ id }) => solvedPraks.has(id)).length}
                            title={names.places.tasks}
                            to="/practice"
                            total={praks.length}
                        />
                        <StudyRow
                            title={names.places.cheatsheet}
                            to="/practice/cheatsheet"
                        />
                    </ul>
                </section>

                <section className="home-round">
                    <RoundTitle round="theory" />

                    <ul className="study-rows">
                        <StudyRow title={t.pastProblems} to="/theory" />
                    </ul>
                </section>
            </div>

            <HomeSky overview={overview} />
        </main>
    )
}


export default HomePage
