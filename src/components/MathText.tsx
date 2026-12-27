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
          // знак препинания сразу после формулы
          tail: string
      }


/*
 * Текст с формулами внутри строки: всё, что между
 * знаками $…$, рендерится KaTeX в строчном режиме.
 * Если формула не разобралась, показываем её как
 * обычный текст, чтобы не терять содержание.
 * Знак препинания после формулы остаётся с ней на строке.
 */
function splitMathText(
    text: string,
): TextPart[] {
    return text
        .split(/(\$[^$]+\$[.,;:?!)»]*)/g)
        .filter((part) => part.length > 0)
        .map((part) => {
            const match = /^\$([^$]+)\$([^$]*)$/.exec(part)

            if (!match) {
                return {
                    kind: 'text',
                    value: part,
                }
            }

            const [, source, tail] = match

            try {
                return {
                    kind: 'math',
                    tail,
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
                    value: source + tail,
                }
            }
        })
}


/*
 * KaTeX делит длинную формулу на куски, между которыми
 * можно перенести строку. Из одного куска — переносить нечего.
 */
function isUnbreakable(html: string): boolean {
    return html.split('class="katex-base"').length === 2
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
                        className={
                            part.tail && isUnbreakable(part.html)
                                ? 'math-with-tail'
                                : undefined
                        }
                        key={index}
                    >
                        <span
                            className="math-inline"
                            dangerouslySetInnerHTML={{
                                __html: part.html,
                            }}
                        />
                        {part.tail}
                    </span>
                ),
            )}
        </>
    )
}


export default MathText
