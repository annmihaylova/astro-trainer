import { useLayoutEffect } from 'react'
import { useLocation } from 'react-router'


function ScrollToTop() {
    const { pathname } = useLocation()

    // раньше самой страницы: список задач возвращается на своё место
    useLayoutEffect(() => {
        window.scrollTo({
            top: 0,
            behavior: 'instant',
        })
    }, [pathname])

    return null
}


export default ScrollToTop
