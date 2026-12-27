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