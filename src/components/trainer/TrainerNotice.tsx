import type { ReactNode } from 'react'


/*
 * Вместо карточки: загрузка, ошибка
 * или пустая колода.
 */
function TrainerNotice({
    children,
}: {
    children: ReactNode
}) {
    return (
        <div
            className="study-card trainer-notice"
            role="status"
        >
            {children}
        </div>
    )
}


export default TrainerNotice
