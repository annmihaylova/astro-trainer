import { useEffect, useRef, useState } from 'react'

import { useAuth } from '../../auth/useAuth'
import type { NotebookCell } from './notebookFile'
import { openNotebook } from './openNotebook'
import type { NotebookState } from './openNotebook'


type Notebook = ReturnType<typeof openNotebook>


// Свой код одной задачи: открывается и сохраняется сам.
export function useNotebookCode(taskId: string) {
    const userId = useAuth().user?.id
    const notebookRef = useRef<Notebook | null>(null)
    const [state, setState] = useState<NotebookState>({
        cells: null,
        problem: '',
        conflict: null,
    })

    useEffect(() => {
        if (userId === undefined) {
            return
        }

        const notebook = openNotebook(userId, taskId, setState)

        notebookRef.current = notebook

        return () => {
            notebook.close()
            notebookRef.current = null
        }
    }, [taskId, userId])

    return {
        ...state,
        change: (cells: NotebookCell[]) => notebookRef.current?.change(cells),
        resolve: (choice: Parameters<Notebook['resolve']>[0]) => (
            notebookRef.current?.resolve(choice)
        ),
    }
}
