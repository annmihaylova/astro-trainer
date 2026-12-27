import { useCallback, useEffect, useState } from 'react'


// Раздел текущий, когда его начало ушло под шапку и выбор раздела.
const TOP_OFFSET = 140


/*
 * Длинная страница с оглавлением: какой раздел сейчас на экране
 * и переход к другому.
 */
export function useSectionScroll(ids: readonly string[]): {
    activeId: string
    scrollTo: (id: string) => void
} {
    const [activeId, setActiveId] = useState('')
    // массив каждый раз новый, а подписка нужна одна
    const idList = ids.join(' ')

    useEffect(() => {
        const sectionIds = idList.split(' ')
        let frame = 0

        function update() {
            frame = 0

            const passed = sectionIds.filter((id) => {
                const element = document.getElementById(id)

                return element !== null
                    && element.getBoundingClientRect().top <= TOP_OFFSET
            })

            setActiveId(passed.at(-1) ?? sectionIds[0])
        }

        function handleScroll() {
            if (frame === 0) {
                frame = window.requestAnimationFrame(update)
            }
        }

        update()
        window.addEventListener('scroll', handleScroll, { passive: true })

        return () => {
            window.removeEventListener('scroll', handleScroll)
            window.cancelAnimationFrame(frame)
        }
    }, [idList])

    const scrollTo = useCallback((id: string) => {
        document.getElementById(id)?.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
        })
    }, [])

    return { activeId, scrollTo }
}
