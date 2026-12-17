import { useMemo } from 'react'
import katex from 'katex'
import 'katex/dist/katex.min.css'


type MathTextProps = {
    text: string
}


type TextPart =
    | {
          kind: 'text'
          value: string
      }
    | {
          kind: 'math'
          html: string
      }


/*
 * Текст с формулами внутри строки: всё, что между
 * знаками $…$, рендерится KaTeX в строчном режиме.
 * Если формула не разобралась, показываем её как
 * обычный текст, чтобы не терять содержание.
 */
function splitMathText(
    text: string,
): TextPart[] {
    return text
        .split(/(\$[^$]+\$)/g)
        .filter((part) => part.length > 0)
        .map((part) => {
            if (
                part.length < 3
                || !part.startsWith('$')
                || !part.endsWith('$')
            ) {
                return {
                    kind: 'text',
                    value: part,
                }
            }

            const source = part.slice(1, -1)

            try {
                return {
                    kind: 'math',
                    html: katex.renderToString(
                        source,
                        {
                            displayMode: false,
                            throwOnError: true,
                            output: 'htmlAndMathml',
                        },
                    ),
                }
            } catch {
                return {
                    kind: 'text',
                    value: source,
                }
            }
        })
}


function MathText({
    text,
}: MathTextProps) {
    const parts = useMemo(
        () => splitMathText(text),
        [text],
    )

    return (
        <>
            {parts.map((part, index) =>
                part.kind === 'text' ? (
                    <span key={index}>
                        {part.value}
                    </span>
                ) : (
                    <span
                        className="math-inline"
                        dangerouslySetInnerHTML={{
                            __html: part.html,
                        }}
                        key={index}
                    />
                ),
            )}
        </>
    )
}


export default MathText
