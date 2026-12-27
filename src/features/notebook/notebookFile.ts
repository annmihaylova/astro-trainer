export type NotebookCell = { id: string, source: string }


let lastId = 0

export function createCodeCell(source = ''): NotebookCell {
    lastId += 1

    return { id: `cell-${lastId}`, source }
}


// Тетрадка для настоящего Jupyter.
export function toJupyter(cells: readonly NotebookCell[]): string {
    return JSON.stringify({
        cells: cells.map(({ source }) => ({
            cell_type: 'code',
            execution_count: null,
            metadata: {},
            outputs: [],
            source,
        })),
        metadata: {
            kernelspec: {
                display_name: 'Python 3',
                language: 'python',
                name: 'python3',
            },
        },
        nbformat: 4,
        nbformat_minor: 4,
    }, null, 1)
}
