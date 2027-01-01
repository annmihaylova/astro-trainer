import {
    useEffect,
    useEffectEvent,
    useLayoutEffect,
    useRef,
    useState,
} from 'react'
import { ZoomIn, ZoomOut } from 'lucide-react'

import { statementFileUrl } from '../../data/praks'
import type { StatementSource } from '../../data/praks'
import { defineText, useText } from '../../i18n/text'
import { drawStatement } from './statementPdf'
import type { StatementIntros } from './statementPdf'
import './Statement.css'


const text = defineText({
    ru: {
        label: 'Условие',
        loading: 'Загрузка…',
        error: 'Не получилось показать условие.',
        open: 'Открыть PDF на astroedu.ru',
        zoomIn: 'Крупнее',
        zoomOut: 'Целиком',
    },
    en: {
        label: 'Statement in Russian',
        loading: 'Loading…',
        error: 'Could not show the statement.',
        open: 'Open the PDF on astroedu.ru',
        zoomIn: 'Larger',
        zoomOut: 'Fit',
    },
})

// Самый широкий лист условия на экране.
const MAX_WIDTH = 860
// Ширина текста в PDF.
const TEXT_WIDTH = 480


/*
 * Условие одной задачи из официального PDF, вписанное в тему
 * сайта. На телефоне его можно увеличить и двигать пальцем.
 */
function Statement({ task, intros, onReady }: {
    task: StatementSource
    // постоянный объект: при новом условие рисуется заново
    intros?: StatementIntros
    // высота листа уже известна, но на экране его ещё нет
    onReady?: () => void
}) {
    const t = useText(text)
    const sheetsRef = useRef<HTMLDivElement | null>(null)
    const [state, setState] = useState<'loading' | 'ready' | 'error'>(
        'loading',
    )
    const [isZoomed, setIsZoomed] = useState(false)
    const url = statementFileUrl(task)

    useEffect(() => {
        let isCurrent = true
        const width = Math.min(
            MAX_WIDTH,
            Math.max(window.innerWidth, 640),
        )
        const density = Math.min(window.devicePixelRatio || 1, 2)

        drawStatement(
            url,
            task.task,
            width * density / TEXT_WIDTH,
            intros,
        )
            .then((sheets) => {
                if (isCurrent) {
                    sheetsRef.current?.replaceChildren(...sheets)
                    setState('ready')
                }
            })
            .catch((error: unknown) => {
                console.error(error)

                if (isCurrent) {
                    setState('error')
                }
            })

        return () => {
            isCurrent = false
        }
    }, [intros, task.task, url])

    const isSettled = state !== 'loading'
    const handleReady = useEffectEvent(() => onReady?.())

    useLayoutEffect(() => {
        if (isSettled) {
            handleReady()
        }
    }, [isSettled])

    return (
        <section
            aria-busy={state === 'loading'}
            aria-label={t.label}
            className={`statement ${isZoomed ? 'statement--zoomed' : ''}`}
        >
            {state === 'loading' ? (
                <p className="statement-message">{t.loading}</p>
            ) : null}

            {state === 'error' ? (
                <p className="statement-message">
                    {t.error}
                    {' '}
                    <a
                        href={task.statementUrl}
                        rel="noreferrer"
                        target="_blank"
                    >
                        {t.open}
                    </a>
                </p>
            ) : null}

            <div
                aria-label={`${t.label}: ${task.title}`}
                className="statement-sheets"
                hidden={state !== 'ready'}
                role="img"
            >
                <div ref={sheetsRef} />
            </div>

            {state === 'ready' ? (
                <button
                    aria-pressed={isZoomed}
                    className="statement-zoom"
                    onClick={() => setIsZoomed(!isZoomed)}
                    type="button"
                >
                    {isZoomed
                        ? <ZoomOut aria-hidden="true" size={18} />
                        : <ZoomIn aria-hidden="true" size={18} />}
                    {isZoomed ? t.zoomOut : t.zoomIn}
                </button>
            ) : null}
        </section>
    )
}


export default Statement
