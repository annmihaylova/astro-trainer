import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import katex from 'katex'
import 'katex/dist/katex.min.css'


type MathFormulaProps = {
    tex: string
    className?: string
}


type RenderedFormula =
    | {
          ok: true
          markup: { __html: string }
      }
    | {
          ok: false
      }


/*
 * KaTeX рендерит формулу синхронно и без сети,
 * поэтому результат можно просто запомнить.
 * Все формулы блица проверены на совместимость
 * с KaTeX.
 */
function renderFormula(
    tex: string,
): RenderedFormula {
    try {
        return {
            ok: true,
            // Объект запоминается вместе с формулой: на каждый новый
            // React переписывает HTML, и ResizeObserver ниже
            // следил бы за удалённым узлом.
            markup: {
                __html: katex.renderToString(
                    tex,
                    {
                        displayMode: true,
                        throwOnError: true,
                        // Вывод HTML + MathML: MathML читают
                        // экранные дикторы.
                        output: 'htmlAndMathml',
                    },
                ),
            },
        }
    } catch {
        return {
            ok: false,
        }
    }
}


// Мельче этого индексы уже не прочитать: дальше формула прокручивается.
const MIN_FORMULA_PX = 12


function MathFormula({
    tex,
    className = '',
}: MathFormulaProps) {
    const rendered = useMemo(
        () => renderFormula(tex),
        [tex],
    )

    const formulaRef = useRef<HTMLDivElement | null>(null)
    const [isFitting, setIsFitting] = useState(false)

    /*
     * Широкая формула сжимается до ширины карточки. Если и так
     * не влезла, она прокручивается пальцем; если помещается
     * целиком, движение вбок достаётся карточке.
     */
    useLayoutEffect(() => {
        const element = formulaRef.current

        if (!element) {
            return
        }

        let scale = 1

        const observer = new ResizeObserver(() => {
            const content = element.firstElementChild
            const fullSize = content
                ? parseFloat(getComputedStyle(content).fontSize) / scale
                : MIN_FORMULA_PX
            const fullWidth = element.scrollWidth > element.clientWidth
                || scale < 1
                ? (content?.scrollWidth ?? 0) / scale
                : 0
            const nextScale = fullWidth > element.clientWidth
                ? Math.max(
                    Math.min(1, MIN_FORMULA_PX / fullSize),
                    Math.floor(element.clientWidth / fullWidth * 98) / 100,
                )
                : 1

            if (Math.abs(nextScale - scale) > 0.015) {
                scale = nextScale
                element.style.setProperty('--formula-scale', String(scale))
            }

            setIsFitting(element.scrollWidth <= element.clientWidth)
        })

        observer.observe(element)

        // Ширина содержимого меняется и после загрузки шрифтов KaTeX.
        if (element.firstElementChild) {
            observer.observe(element.firstElementChild)
        }

        return () => {
            observer.disconnect()
            element.style.removeProperty('--formula-scale')
        }
    }, [rendered])

    if (!rendered.ok) {
        // Если формулу не удалось разобрать,
        // показываем исходный TeX.
        return (
            <div
                className={
                    'math-formula math-formula--error '
                    + className
                }
            >
                {tex}
            </div>
        )
    }

    return (
        <div
            className={
                'math-formula '
                + (isFitting ? 'math-formula--fits ' : '')
                + className
            }
            dangerouslySetInnerHTML={rendered.markup}
            ref={formulaRef}
        />
    )
}


export default MathFormula
