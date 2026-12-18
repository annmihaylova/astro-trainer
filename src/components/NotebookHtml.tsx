import { useEffect, useMemo, useRef } from 'react'
import katex from 'katex'
import 'katex/dist/katex.min.css'


type NotebookHtmlProps = {
    html: string
    className?: string
}


/*
 * Готовый HTML из тетрадки (его собирает
 * build_site.py). Формулы лежат в
 * span.nb-math с атрибутом data-tex,
 * здесь их дорисовывает KaTeX.
 */
function NotebookHtml({
    html,
    className,
}: NotebookHtmlProps) {
    const ref = useRef<HTMLDivElement>(null)

    // Один и тот же объект между перерисовками: иначе React
    // заново вставит HTML и сотрёт уже нарисованные формулы.
    const markup = useMemo(
        () => ({ __html: html }),
        [html],
    )

    useEffect(() => {
        const root = ref.current

        if (!root) {
            return
        }

        root.querySelectorAll<HTMLElement>('.nb-math')
            .forEach((node) => {
                katex.render(
                    node.dataset.tex ?? '',
                    node,
                    {
                        displayMode: node.classList.contains(
                            'nb-math--display',
                        ),
                        throwOnError: false,
                    },
                )
            })
    }, [html])

    return (
        <div
            className={className}
            dangerouslySetInnerHTML={markup}
            ref={ref}
        />
    )
}


export default NotebookHtml
