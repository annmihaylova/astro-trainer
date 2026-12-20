import {
    BookOpen,
    Code,
    Telescope,
    Zap,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Link } from 'react-router'

import { defineText, useText } from '../i18n/text'


type HomeSectionKey =
    'nabla' | 'blitz' | 'practice' | 'theory'


type HomeSection = {
    // Ключ раздела: задаёт цвет значка
    // (переменные --section-* в index.css).
    key: HomeSectionKey
    icon: LucideIcon
    path: string
    isReady: boolean
    // Подписи тем лежат в text, в том же порядке.
    topicPaths: readonly string[]
}


type HomeSectionText = {
    title: string
    subtitle: string
    description: string
    topics: readonly string[]
}


const text = defineText<{
    title: string
    lead: string
    inProgress: string
    sections: Record<HomeSectionKey, HomeSectionText>
}>({
    ru: {
        title: 'Подготовка к отборам',
        lead:
            'Тренажёры и материалы для повторения '
            + 'перед отборами на международную олимпиаду '
            + 'по астрономии и астрофизике.',
        inProgress: 'В работе',
        sections: {
            nabla: {
                title: 'Набла',
                subtitle: 'наблюдательный тур',
                description:
                    'Объекты Мессье, звёзды, скайчарты и теория по работе с картой неба.',
                topics: [
                    'Мессье',
                    'Звёзды',
                    'Скайчарты',
                    'Теория',
                ],
            },
            blitz: {
                title: 'Блиц',
                subtitle: 'быстрое повторение',
                description:
                    'Карточки со всеми формулами, которые встречаются в задачах блица.',
                topics: [
                    'Формулы',
                    'Теория',
                ],
            },
            practice: {
                title: 'Праки',
                subtitle: 'практический тур',
                description:
                    'Решения прошлых практических туров в Jupyter и шпаргалка по Python, Astropy и SciPy.',
                topics: [
                    'Решения прошлых туров',
                    'Шпаргалка по Python',
                ],
            },
            theory: {
                title: 'Теорка',
                subtitle: 'теоретический тур',
                description:
                    'Астрофизический дивертисмент, конспекты сложных тем и подборки задач.',
                topics: [
                    'Дивертисмент',
                    'Конспекты',
                ],
            },
        },
    },
    en: {
        title: 'Olympiad selection training',
        lead:
            'Trainers and review materials '
            + 'for the selection rounds of the International '
            + 'Olympiad on Astronomy and Astrophysics.',
        inProgress: 'In progress',
        sections: {
            nabla: {
                title: 'Nabla',
                subtitle: 'observational round',
                description:
                    'Messier objects, stars, sky charts and the theory of working with a sky map.',
                topics: [
                    'Messier',
                    'Stars',
                    'Sky charts',
                    'Theory',
                ],
            },
            blitz: {
                title: 'Blitz',
                subtitle: 'quick review',
                description:
                    'Flashcards with every formula that comes up in blitz problems.',
                topics: [
                    'Formulas',
                    'Theory',
                ],
            },
            practice: {
                title: 'Practicals',
                subtitle: 'practical round',
                description:
                    'Solutions to past practical rounds in Jupyter and a cheat sheet on Python, Astropy and SciPy.',
                topics: [
                    'Past round solutions',
                    'Python cheat sheet',
                ],
            },
            theory: {
                title: 'Theory',
                subtitle: 'theory round',
                description:
                    'An astrophysics miscellany, notes on difficult topics and problem sets.',
                topics: [
                    'Miscellany',
                    'Notes',
                ],
            },
        },
    },
})


/*
 * Разделы в порядке готовности: сначала те,
 * где уже есть тренажёры.
 */
const homeSections: readonly HomeSection[] = [
    {
        key: 'nabla',
        icon: Telescope,
        path: '/nabla',
        isReady: true,
        topicPaths: [
            '/nabla/messier',
            '/nabla/stars',
            '/nabla/skycharts',
            '/nabla/theory',
        ],
    },
    {
        key: 'blitz',
        icon: Zap,
        path: '/blitz',
        isReady: true,
        topicPaths: [
            '/blitz',
            '/blitz/theory',
        ],
    },
    {
        key: 'practice',
        icon: Code,
        path: '/practice',
        isReady: true,
        topicPaths: [
            '/practice',
            '/practice/cheatsheet',
        ],
    },
    {
        key: 'theory',
        icon: BookOpen,
        path: '/theory',
        isReady: false,
        topicPaths: [
            '/theory',
            '/theory',
        ],
    },
]


function HomePage() {
    const t = useText(text)

    return (
        <main className="page">
            <header className="page-header">
                <h1>{t.title}</h1>

                <p className="page-lead">
                    {t.lead}
                </p>
            </header>

            <div className="home-grid">
                {homeSections.map((section) => {
                    const sectionText =
                        t.sections[section.key]

                    return (
                        <article
                            className={
                                section.isReady
                                    ? 'home-card'
                                    : 'home-card home-card--soon'
                            }
                            key={section.path}
                        >
                            <div className="home-card-header">
                                <span
                                    aria-hidden="true"
                                    className={
                                        'section-icon '
                                        + `section-icon--${section.key}`
                                    }
                                >
                                    <section.icon
                                        size={20}
                                        strokeWidth={1.75}
                                    />
                                </span>

                                <div className="home-card-heading">
                                    <Link
                                        className="home-card-title"
                                        to={section.path}
                                    >
                                        {sectionText.title}
                                    </Link>

                                    <span className="home-card-subtitle">
                                        {' · '}
                                        {sectionText.subtitle}
                                    </span>
                                </div>

                                {section.isReady ? null : (
                                    <span className="status-badge">
                                        {t.inProgress}
                                    </span>
                                )}
                            </div>

                            <p className="home-card-description">
                                {sectionText.description}
                            </p>

                            <ul className="home-card-links">
                                {section.topicPaths.map((path, index) => (
                                    <li key={index}>
                                        <Link to={path}>
                                            {sectionText.topics[index]}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </article>
                    )
                })}
            </div>
        </main>
    )
}


export default HomePage
