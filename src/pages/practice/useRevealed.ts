import { useState } from 'react'


export type PrakPart = 'answer' | 'solution'

// Живёт до перезагрузки: общее для страницы задачи и её ноутбука.
const revealedByTask = new Map<string, readonly PrakPart[]>()


// Что в этой задаче уже открывали: снова удерживать кнопку не нужно.
export function useRevealed(taskId: string) {
    const [revealed, setRevealed] = useState(
        () => revealedByTask.get(taskId) ?? [],
    )

    function reveal(part: PrakPart) {
        const next = [...new Set([...revealed, part])]

        revealedByTask.set(taskId, next)
        setRevealed(next)
    }

    return { revealed, reveal }
}
