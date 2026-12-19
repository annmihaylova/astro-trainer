import {
    BookOpen,
    Code,
    Telescope,
    Zap,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Link } from 'react-router'


type HomeSection = {
    // Ключ раздела: задаёт цвет значка
    // (переменные --section-* в index.css).
    key: 'nabla' | 'blitz' | 'practice' | 'theory'
    icon: LucideIcon
    title: string
    subtitle: string
    description: string
    path: string
    isReady: boolean
    topics: readonly {
        title: string
        path: string
    }[]
}


/*
 * Разделы в порядке готовности: сначала те,
 * где уже есть тренажёры.
 */
const homeSections: readonly HomeSection[] = [
    {
        key: 'nabla',
        icon: Telescope,
        title: 'Набла',
        subtitle: 'наблюдательный тур',
        description:
            'Объекты Мессье, звёзды, скайчарты и теория по работе с картой неба.',
        path: '/nabla',
        isReady: true,
        topics: [
            {
                title: 'Мессье',
                path: '/nabla/messier',
            },
            {
                title: 'Звёзды',
                path: '/nabla/stars',
            },
            {
                title: 'Скайчарты',
                path: '/nabla/skycharts',
            },
            {
                title: 'Теория',
                path: '/nabla/theory',
            },
        ],
    },
    {
        key: 'blitz',
        icon: Zap,
        title: 'Блиц',
        subtitle: 'быстрое повторение',
        description:
            'Карточки со всеми формулами, которые встречаются в задачах блица.',
        path: '/blitz',
        isReady: true,
        topics: [
            {
                title: 'Формулы',
                path: '/blitz',
            },
            {
                title: 'Теория',
                path: '/blitz/theory',
            },
        ],
    },
    {
        key: 'practice',
        icon: Code,
        title: 'Праки',
        subtitle: 'практический тур',
        description:
            'Решения прошлых практических туров в Jupyter и шпаргалка по Python, Astropy и SciPy.',
        path: '/practice',
        isReady: true,
        topics: [
            {
                title: 'Решения прошлых туров',
                path: '/practice',
            },
            {
                title: 'Шпаргалка по Python',
                path: '/practice/cheatsheet',
            },
        ],
    },
    {
        key: 'theory',
        icon: BookOpen,
        title: 'Теорка',
        subtitle: 'теоретический тур',
        description:
            'Астрофизический дивертисмент, конспекты сложных тем и подборки задач.',
        path: '/theory',
        isReady: false,
        topics: [
            {
                title: 'Дивертисмент',
                path: '/theory',
            },
            {
                title: 'Конспекты',
                path: '/theory',
            },
        ],
    },
]


function HomePage() {
    return (
        <main className="page">
            <header className="page-header">
                <h1>Подготовка к отборам</h1>

                <p className="page-lead">
                    Тренажёры и материалы для повторения
                    перед отборами на международную олимпиаду
                    по астрономии и астрофизике.
                </p>
            </header>

            <div className="home-grid">
                {homeSections.map((section) => (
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
                                    {section.title}
                                </Link>

                                <span className="home-card-subtitle">
                                    {' · '}
                                    {section.subtitle}
                                </span>
                            </div>

                            {section.isReady ? null : (
                                <span className="status-badge">
                                    В работе
                                </span>
                            )}
                        </div>

                        <p className="home-card-description">
                            {section.description}
                        </p>

                        <ul className="home-card-links">
                            {section.topics.map((topic) => (
                                <li key={topic.title}>
                                    <Link to={topic.path}>
                                        {topic.title}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </article>
                ))}
            </div>
        </main>
    )
}


export default HomePage
