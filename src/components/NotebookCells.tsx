import { useRef } from 'react'

import CopyButton from './CopyButton'
import NotebookHtml from './NotebookHtml'
import {
    prakFileUrl,
    type PrakCell,
    type PrakOutput,
} from '../data/praks'


type NotebookCellsProps = {
    cells: PrakCell[]
    // папка в public/praks, где лежат картинки
    folder: string
}


function CellOutput({
    output,
    folder,
}: {
    output: PrakOutput
    folder: string
}) {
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
        <img
            alt="График"
            className="nb-image"
            loading="lazy"
            src={prakFileUrl(folder, output.src)}
            style={
                output.width
                    ? { width: output.width }
                    : undefined
            }
        />
    )
}


function CodeCell({
    cell,
    folder,
}: {
    cell: Extract<PrakCell, { kind: 'code' }>
    folder: string
}) {
    const codeRef = useRef<HTMLPreElement>(null)

    return (
        <div className="nb-code-cell">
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
                    />
                ),
            )}
        </div>
    )
}


export default NotebookCells
