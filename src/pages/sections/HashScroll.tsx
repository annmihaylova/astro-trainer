import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router'


/*
 * Ссылка на часть страницы (#…): сама страница рисуется уже после
 * перехода, поэтому браузер нужного места не находит. Стоит после
 * страницы, чтобы её разделы уже были в документе.
 */
function HashScroll() {
    const { hash, pathname } = useLocation()
    const navigate = useNavigate()

    useEffect(() => {
        if (!hash) {
            return
        }

        const target = document.getElementById(hash.slice(1))
        const show = () => target?.scrollIntoView({
            behavior: 'instant',
            block: 'start',
        })

        show()

        const shownAt = window.scrollY

        // шрифты формул меняют высоту страницы; кто уже листает, остаётся
        void document.fonts.ready.then(() => {
            if (window.scrollY === shownAt) {
                show()
            }
        })

        // иначе «Назад» вернёт сюда же, а не туда, где читали
        void navigate(pathname, { replace: true })
    }, [hash, navigate, pathname])

    return null
}


export default HashScroll
