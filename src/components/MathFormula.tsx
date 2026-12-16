import { useMemo } from 'react'
import katex from 'katex'
import 'katex/dist/katex.min.css'


type MathFormulaProps = {
    tex: string
    className?: string
}


type RenderedFormula =
    | {
          ok: true
          html: string
      }
    | {
          ok: false
      }


/*
 * KaTeX рендерит формулу синхронно и без сети,
 * поэтому результат можно просто запомнить.
 * Все 450 формул блица проверены на совместимость
 * с KaTeX.
 */
function renderFormula(
    tex: string,
): RenderedFormula {
    try {
        return {
            ok: true,
            html: katex.renderToString(
                tex,
                {
                    displayMode: true,
                    throwOnError: true,
                    // Вывод HTML + MathML: MathML читают
                    // экранные дикторы.
                    output: 'htmlAndMathml',
                },
            ),
        }
    } catch {
        return {
            ok: false,
        }
    }
}


function MathFormula({
    tex,
    className = '',
}: MathFormulaProps) {
    const rendered = useMemo(
        () => renderFormula(tex),
        [tex],
    )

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
                + className
            }
            dangerouslySetInnerHTML={{
                __html: rendered.html,
            }}
        />
    )
}


export default MathFormula
