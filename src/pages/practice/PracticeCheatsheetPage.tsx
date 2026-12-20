import {
    useEffect,
    useMemo,
    useState,
    type MouseEvent,
} from 'react'
import { useNavigate } from 'react-router'
import { Download, Search } from 'lucide-react'

import NotebookCells from '../../components/NotebookCells'
import {
    loadCheatsheet,
    prakFileUrl,
    type CheatCard,
    type CheatSection,
} from '../../data/praks'

import { useLanguage } from '../../i18n/language'
import { defineText, useText } from '../../i18n/text'
import './practice-page.css'
import './cheatsheet.css'


const pageText = defineText({
    ru: {
        title: 'Шпаргалка по Python',
        lead: 'Приёмы, которые встречались в праках, с рабочими '
            + 'примерами. Файлы с данными не нужны: достаточно '
            + 'скопировать импорты и любую карточку после них.',
        loading: 'Загрузка…',
        search: 'Поиск по шпаргалке',
        searchPlaceholder: 'curve_fit, азимут…',
        contents: 'Оглавление шпаргалки',
        nothingFound: 'Ничего не нашлось. Попробуйте '
            + 'одно слово или имя функции.',
    },
    en: {
        title: 'Python cheat sheet',
        lead: 'Techniques that came up in the practical rounds, with working '
            + 'examples. No data files are needed: copy the imports '
            + 'and any card after them.',
        loading: 'Loading…',
        search: 'Search the cheat sheet',
        searchPlaceholder: 'curve_fit, azimuth…',
        contents: 'Cheat sheet contents',
        nothingFound: 'Nothing found. Try a single word '
            + 'or a function name.',
    },
})


const FOLDER = 'cheatsheet'


// весь текст карточки строчными буквами, для поиска
function getCardText(
    section: CheatSection,
    card: CheatCard,
): string {
    const html = card.cells
        .map((cell) => cell.html)
        .join(' ')

    const text = new DOMParser()
        .parseFromString(html, 'text/html')
        .body.textContent ?? ''

    return [section.title, card.title, text]
        .join(' ')
        .toLowerCase()
}


function scrollToId(id: string): void {
    document.getElementById(id)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
    })
}


/*
 * Шпаргалка по Python: слева оглавление и поиск,
 * справа карточки с примерами. Содержание лежит
 * в praks/src/cheatsheet.py.
 */
function PracticeCheatsheetPage() {
    const t = useText(pageText)
    const language = useLanguage()
    const navigate = useNavigate()
    // шпаргалка запоминается вместе с языком, на котором загружена
    const [loaded, setLoaded] = useState<{
        language: string
        sections: CheatSection[]
    } | null>(null)
    const sections = loaded?.language === language
        ? loaded.sections
        : null
    const [error, setError] = useState<string | null>(null)
    const [query, setQuery] = useState('')
    const [activeId, setActiveId] = useState('s1')

    useEffect(() => {
        loadCheatsheet(language)
            .then((data) => setLoaded({ language, sections: data.sections }))
            .catch((reason: Error) => setError(reason.message))
    }, [language])

    const searchTexts = useMemo(() => {
        const texts = new Map<string, string>()

        for (const section of sections ?? []) {
            for (const card of section.cards) {
                texts.set(card.id, getCardText(section, card))
            }
        }

        return texts
    }, [sections])

    const words = query.toLowerCase().split(/\s+/).filter(Boolean)
    const isSearching = words.length > 0

    const visible = (sections ?? [])
        .map((section) => ({
            ...section,
            cards: section.cards.filter((card) =>
                words.every((word) =>
                    searchTexts.get(card.id)?.includes(word),
                ),
            ),
        }))
        .filter((section) => section.cards.length > 0)

    // какой раздел сейчас на экране, чтобы раскрыть его в оглавлении
    useEffect(() => {
        if (sections === null) {
            return
        }

        function handleScroll() {
            const passed = [...document.querySelectorAll<HTMLElement>(
                '.cheat-section',
            )].filter(
                (node) => node.getBoundingClientRect().top < 160,
            )

            setActiveId(passed.at(-1)?.id ?? 's1')
        }

        handleScroll()
        window.addEventListener('scroll', handleScroll, {
            passive: true,
        })

        return () => window.removeEventListener('scroll', handleScroll)
    }, [sections])

    // ссылки на задачи внутри готового HTML открываем без перезагрузки
    function handleContentClick(event: MouseEvent<HTMLDivElement>) {
        const link = (event.target as HTMLElement).closest('a')
        const href = link?.getAttribute('href')

        if (
            !href?.startsWith('/practice/')
            || event.ctrlKey
            || event.metaKey
            || event.shiftKey
        ) {
            return
        }

        event.preventDefault()
        navigate(href)
    }

    return (
        <>
            <header className="page-header cheat-header">
                <div>
                    <h1>{t.title}</h1>

                    <p className="page-lead">
                        {t.lead}
                    </p>
                </div>

                <div className="practice-downloads">
                    {['ipynb', 'pdf'].map((type) => (
                        <a
                            className="btn"
                            download
                            href={prakFileUrl(
                                FOLDER,
                                'cheatsheet.' + type,
                                language,
                            )}
                            key={type}
                        >
                            <Download size={16} />
                            {type === 'pdf' ? 'PDF' : '.ipynb'}
                        </a>
                    ))}
                </div>
            </header>

            {error ? (
                <p className="practice-error">{error}</p>
            ) : null}

            {sections === null && !error ? (
                <p className="page-lead">{t.loading}</p>
            ) : null}

            {sections ? (
                <div className="cheat-layout">
                    <aside className="cheat-side">
                        <label className="cheat-search">
                            <Search
                                aria-hidden="true"
                                size={16}
                            />

                            <input
                                aria-label={t.search}
                                className="cheat-search-input"
                                onChange={(event) =>
                                    setQuery(event.target.value)
                                }
                                placeholder={t.searchPlaceholder}
                                type="search"
                                value={query}
                            />
                        </label>

                        <nav
                            aria-label={t.contents}
                            className="cheat-toc"
                        >
                            {visible.map((section) => {
                                const isActive = section.id === activeId

                                return (
                                    <div key={section.id}>
                                        <button
                                            className={
                                                isActive
                                                    ? 'cheat-toc-section cheat-toc-section--active'
                                                    : 'cheat-toc-section'
                                            }
                                            onClick={() =>
                                                scrollToId(section.id)
                                            }
                                            type="button"
                                        >
                                            {section.title}
                                        </button>

                                        {isActive || isSearching ? (
                                            <div className="cheat-toc-cards">
                                                {section.cards.map((card) => (
                                                    <button
                                                        key={card.id}
                                                        onClick={() =>
                                                            scrollToId(card.id)
                                                        }
                                                        type="button"
                                                    >
                                                        {card.title}
                                                    </button>
                                                ))}
                                            </div>
                                        ) : null}
                                    </div>
                                )
                            })}
                        </nav>
                    </aside>

                    <div
                        className="cheat-content"
                        onClick={handleContentClick}
                    >
                        {visible.length === 0 ? (
                            <p className="page-lead">
                                {t.nothingFound}
                            </p>
                        ) : null}

                        {visible.map((section) => (
                            <section
                                className="cheat-section"
                                id={section.id}
                                key={section.id}
                            >
                                <h2>{section.title}</h2>

                                {section.cards.map((card) => (
                                    <article
                                        className="cheat-card"
                                        id={card.id}
                                        key={card.id}
                                    >
                                        <h3>{card.title}</h3>

                                        <NotebookCells
                                            cells={card.cells}
                                            folder={FOLDER}
                                        />
                                    </article>
                                ))}
                            </section>
                        ))}
                    </div>
                </div>
            ) : null}
        </>
    )
}


export default PracticeCheatsheetPage
