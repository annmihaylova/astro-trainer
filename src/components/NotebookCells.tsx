import { useRef } from 'react'

import CopyButton from './CopyButton'
import NotebookHtml from './NotebookHtml'
import { useLanguage } from '../i18n/language'
import { defineText, useText } from '../i18n/text'
import {
    prakFileUrl,
    type PrakCell,
    type PrakOutput,
} from '../data/praks'


type NotebookCellsProps = {
    cells: PrakCell[]
    // папка в public/praks, где лежат картинки
    folder: string
    // без кода остаются текст, вывод и графики
    showCode?: boolean
}


const text = defineText({
    ru: { plot: 'График' },
    en: { plot: 'Plot' },
})


function CellOutput({
    output,
    folder,
}: {
    output: PrakOutput
    folder: string
}) {
    const t = useText(text)
    const language = useLanguage()

    if (output.kind === 'text') {
        return (
            <pre className="nb-output">
                {output.text}
            </pre>
        )
    }

    if (output.kind === 'html') {
        return (
            <div
                className="nb-output nb-output-html"
                dangerouslySetInnerHTML={{
                    __html: output.html,
                }}
            />
        )
    }

    return (
        <div className="nb-figure">
            <img
                alt={t.plot}
                loading="lazy"
                src={prakFileUrl(folder, output.src, language)}
                style={
                    output.width
                        ? { width: output.width }
                        : undefined
                }
            />
        </div>
    )
}


function CodeCell({
    cell,
    folder,
    showCode,
}: {
    cell: Extract<PrakCell, { kind: 'code' }>
    folder: string
    showCode: boolean
}) {
    const codeRef = useRef<HTMLPreElement>(null)

    if (!showCode && cell.outputs.length === 0) {
        return null
    }

    return (
        <div className="nb-code-cell">
            {showCode ? (
                <>
                    <CopyButton
                        getText={() => codeRef.current?.textContent ?? ''}
                    />

                    <pre
                        className="nb-code"
                        dangerouslySetInnerHTML={{
                            __html: cell.html,
                        }}
                        ref={codeRef}
                    />
                </>
            ) : null}

            {cell.outputs.map((output, index) => (
                <CellOutput
                    folder={folder}
                    key={index}
                    output={output}
                />
            ))}
        </div>
    )
}


/*
 * Ячейки тетрадки: текст, код с кнопкой
 * копирования, вывод и графики.
 */
function NotebookCells({
    cells,
    folder,
    showCode = true,
}: NotebookCellsProps) {
    return (
        <div className="notebook">
            {cells.map((cell, index) =>
                cell.kind === 'markdown' ? (
                    <NotebookHtml
                        className="nb-markdown"
                        html={cell.html}
                        key={index}
                    />
                ) : (
                    <CodeCell
                        cell={cell}
                        folder={folder}
                        key={index}
                        showCode={showCode}
                    />
                ),
            )}
        </div>
    )
}


export default NotebookCells
