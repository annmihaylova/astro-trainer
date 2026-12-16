import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'

import App from './App'
import { AuthProvider } from './auth/AuthContext'
import ScrollToTop from './components/ScrollToTop'
import './index.css'


const rootElement =
    document.getElementById('root')

if (!rootElement) {
    throw new Error(
        'Не найден HTML-элемент с id="root"',
    )
}


createRoot(rootElement).render(
    <StrictMode>
        <BrowserRouter>
            <AuthProvider>
                <ScrollToTop />
                <App />
            </AuthProvider>
        </BrowserRouter>
    </StrictMode>,
)