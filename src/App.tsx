import {
    Navigate,
    Route,
    Routes,
} from 'react-router'

import './App.css'

import { defineText, useText } from './i18n/text'

import ProtectedRoute from './auth/ProtectedRoute'

import HomePage from './pages/HomePage'
import RoundPage from './pages/RoundPage'
import RoundSubPage from './pages/RoundSubPage'
import SectionPlaceholderPage from './pages/SectionPlaceholderPage'

import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import VerifyEmailPage from './pages/auth/VerifyEmailPage'
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage'
import ResetPasswordPage from './pages/auth/ResetPasswordPage'

import BlitzCardsPage from './pages/blitz/BlitzCardsPage'
import BlitzFormulasPage from './pages/blitz/BlitzFormulasPage'
import BlitzTheoryPage from './pages/blitz/BlitzTheoryPage'

import StarsPage from './pages/nabla/StarsPage'
import MessierPage from './pages/nabla/MessierPage'
import TheoryPage from './pages/nabla/TheoryPage'
import SkyChartsPage from './pages/nabla/SkyChartsPage'
import ProfilePage from './pages/ProfilePage'
import NotebookPage from './pages/practice/NotebookPage'
import PracticeCheatsheetPage from './pages/practice/PracticeCheatsheetPage'
import PracticeLayout from './pages/practice/PracticeLayout'
import PracticeListPage from './pages/practice/PracticeListPage'
import PracticeTaskPage from './pages/practice/PracticeTaskPage'


const text = defineText({
    ru: {
        theoryTitle: 'Теор',
    },
    en: {
        theoryTitle: 'Theory',
    },
})


function App() {
    const t = useText(text)

    return (
        <Routes>
            <Route
                path="/login"
                element={<LoginPage />}
            />

            <Route
                path="/register"
                element={<RegisterPage />}
            />

            <Route
                path="/verify-email"
                element={<VerifyEmailPage />}
            />

            <Route
                path="/forgot-password"
                element={<ForgotPasswordPage />}
            />

            <Route
                path="/reset-password"
                element={<ResetPasswordPage />}
            />

            <Route element={<ProtectedRoute />}>
                <Route
                    path="/"
                    element={<HomePage />}
                />

                <Route
                    path="/profile"
                    element={<ProfilePage />}
                />

                <Route
                    path="/theory"
                    element={
                        <SectionPlaceholderPage title={t.theoryTitle} />
                    }
                />

                <Route
                    path="/practice"
                    element={<PracticeLayout />}
                >
                    <Route
                        index
                        element={<PracticeListPage />}
                    />

                    <Route
                        path="cheatsheet"
                        element={<PracticeCheatsheetPage />}
                    />
                </Route>

                <Route
                    path="/practice/:taskId"
                    element={<PracticeTaskPage />}
                />

                <Route
                    path="/practice/:taskId/notebook"
                    element={<NotebookPage />}
                />

                <Route
                    path="/blitz"
                    element={<RoundPage key="blitz" round="blitz" />}
                />

                <Route
                    path="/blitz/cards"
                    element={<BlitzCardsPage />}
                />

                <Route element={<RoundSubPage round="blitz" />}>
                    <Route
                        path="/blitz/formulas"
                        element={<BlitzFormulasPage />}
                    />

                    <Route
                        path="/blitz/theory"
                        element={<BlitzTheoryPage />}
                    />
                </Route>

                <Route
                    path="/nabla"
                    element={<RoundPage key="nabla" round="nabla" />}
                />

                <Route
                    path="/nabla/stars"
                    element={<StarsPage />}
                />

                <Route
                    path="/nabla/messier"
                    element={<MessierPage />}
                />

                <Route
                    path="/nabla/skycharts"
                    element={<SkyChartsPage />}
                />

                <Route element={<RoundSubPage round="nabla" />}>
                    <Route
                        path="/nabla/theory"
                        element={<TheoryPage />}
                    />
                </Route>
            </Route>

            <Route
                path="*"
                element={
                    <Navigate
                        replace
                        to="/"
                    />
                }
            />
        </Routes>
    )
}


export default App
