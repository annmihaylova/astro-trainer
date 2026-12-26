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
    topics: readonly string[]
}


const text = defineText<{
    title: string
    inProgress: string
    sections: Record<HomeSectionKey, HomeSectionText>
}>({
    ru: {
        title: 'Подготовка к отборам',
        inProgress: 'В работе',
        sections: {
            nabla: {
                title: 'Набла',
                subtitle: 'наблюдательный тур',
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
                topics: [
                    'Формулы',
                    'Теория',
                ],
            },
            practice: {
                title: 'Праки',
                subtitle: 'практический тур',
                topics: [
                    'Решения прошлых туров',
                    'Шпаргалка по Python',
                ],
            },
            theory: {
                title: 'Теорка',
                subtitle: 'теоретический тур',
                topics: [
                    'Дивертисмент',
                    'Конспекты',
                ],
            },
        },
    },
    en: {
        title: 'Olympiad selection training',
        inProgress: 'In progress',
        sections: {
            nabla: {
                title: 'Nabla',
                subtitle: 'observational round',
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
                topics: [
                    'Formulas',
                    'Theory',
                ],
            },
            practice: {
                title: 'Practicals',
                subtitle: 'practical round',
                topics: [
                    'Past round solutions',
                    'Python cheat sheet',
                ],
            },
            theory: {
                title: 'Theory',
                subtitle: 'theory round',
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
