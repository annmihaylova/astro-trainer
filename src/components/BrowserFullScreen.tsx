import { useSyncExternalStore } from 'react'
import { Maximize2, Minimize2 } from 'lucide-react'

import { useMediaQuery } from '../hooks/useMediaQuery'
import { defineText, useText } from '../i18n/text'
import BarButton from './BarButton'


const text = defineText({
    ru: {
        enter: 'На весь экран',
        exit: 'Выйти из полного экрана',
    },
    en: {
        enter: 'Full screen',
        exit: 'Exit full screen',
    },
})


function subscribe(listener: () => void) {
    document.addEventListener('fullscreenchange', listener)

    return () => document.removeEventListener('fullscreenchange', listener)
}


/*
 * Убирает рамку браузера на телефоне и планшете: у компьютера для
 * этого есть своя кнопка окна. iPhone этого не разрешает, тогда
 * кнопки нет.
 */
function BrowserFullScreen() {
    const t = useText(text)
    const isFullScreen = useSyncExternalStore(
        subscribe,
        () => document.fullscreenElement !== null,
    )

    const isTouch = useMediaQuery('(hover: none) and (pointer: coarse)')

    if (!isTouch || !document.fullscreenEnabled) {
        return null
    }

    return (
        <BarButton
            className="full-bar-screen"
            icon={isFullScreen ? Minimize2 : Maximize2}
            label={isFullScreen ? t.exit : t.enter}
            onClick={() => {
                // Браузер может отказать, экран останется прежним.
                void (isFullScreen
                    ? document.exitFullscreen()
                    : document.documentElement.requestFullscreen()
                ).catch(() => undefined)
            }}
        />
    )
}


export default BrowserFullScreen
