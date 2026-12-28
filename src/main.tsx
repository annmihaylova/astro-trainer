import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'

import '@fontsource-variable/golos-text'

import App from './App'
import { AuthProvider } from './auth/AuthContext'
import ScrollToTop from './components/ScrollToTop'
import { prepareLanguage } from './i18n/language'
import './index.css'
import './overlay.css'
import './motion.css'


const rootElement =
    document.getElementById('root')

if (!rootElement) {
    throw new Error(
        'Не найден HTML-элемент с id="root"',
    )
}


/*
 * Ширина полосы прокрутки. В занятии её нет, но верхняя строка
 * кончается там же, где на остальных страницах.
 */
function measureScrollbar(): number {
    const probe = document.createElement('div')

    probe.style.cssText = 'position:absolute;visibility:hidden;width:100px;'
        + 'overflow-y:scroll;scrollbar-width:thin'
    document.body.append(probe)

    const width = probe.offsetWidth - probe.clientWidth

    probe.remove()

    return width
}

document.documentElement.style.setProperty(
    '--scrollbar',
    `${measureScrollbar()}px`,
)


const root = createRoot(rootElement)


void prepareLanguage().then(() => root.render(
    <StrictMode>
        {/* без React.startTransition: переход рисует pageTransition.ts */}
        <BrowserRouter useTransitions={false}>
            <AuthProvider>
                <ScrollToTop />
                <App />
            </AuthProvider>
        </BrowserRouter>
    </StrictMode>,
))