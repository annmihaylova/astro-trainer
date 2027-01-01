import { useMemo } from 'react'

import MathFormula from '../../components/MathFormula'
import MathText from '../../components/MathText'
import { theoryFigures } from '../../data/theoryContent'
import { parseBlocks } from './richBlocks'
import type { Block } from './richBlocks'
import './RichText.css'


function renderBlock(block: Block) {
    switch (block.kind) {
        case 'heading':
            return <h2 id={block.id}><MathText text={block.text} /></h2>

        case 'subheading':
            return <h3><MathText text={block.text} /></h3>

        case 'paragraph':
            return <p><MathText text={block.text} /></p>

        case 'formula':
            return <MathFormula tex={block.text} />

        case 'list':
            return (
                <ul>
                    {block.items.map((item) => (
                        <li key={item}><MathText text={item} /></li>
                    ))}
                </ul>
            )

        case 'table':
            return (
                <div className="rich-table">
                    <table>
                        <thead>
                            <tr>
                                {block.head.map((cell, index) => (
                                    <th key={index} scope="col">
                                        <MathText text={cell} />
                                    </th>
                                ))}
                            </tr>
                        </thead>

                        <tbody>
                            {block.rows.map((row) => (
                                <tr key={row.join()}>
                                    {row.map((cell, index) => (
                                        <td key={index}>
                                            <MathText text={cell} />
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )

        case 'figure':
            return (
                <figure>
                    <div
                        aria-hidden="true"
                        className="rich-drawing"
                        dangerouslySetInnerHTML={{
                            __html: theoryFigures[
                                `../content/theory/figures/${block.name}.svg`
                            ] ?? '',
                        }}
                    />
                    <figcaption><MathText text={block.caption} /></figcaption>
                </figure>
            )
    }
}


/*
 * Решение или конспект: текст с формулами, таблицами и рисунками.
 */
function RichText({ source }: { source: string }) {
    const blocks = useMemo(() => parseBlocks(source), [source])

    return (
        <div className="rich-text" lang="ru">
            {blocks.map((block, index) => (
                <div className={`rich-${block.kind}`} key={index}>
                    {renderBlock(block)}
                </div>
            ))}
        </div>
    )
}


export default RichText
