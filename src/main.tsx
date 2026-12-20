import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'

import App from './App'
import { AuthProvider } from './auth/AuthContext'
import ScrollToTop from './components/ScrollToTop'
import { prepareLanguage } from './i18n/language'
import './index.css'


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
        <BrowserRouter>
            <AuthProvider>
                <ScrollToTop />
                <App />
            </AuthProvider>
        </BrowserRouter>
    </StrictMode>,
))