import {
    Navigate,
    Route,
    Routes,
} from 'react-router'

import './App.css'

import { defineText, useText } from './i18n/text'

import ProtectedRoute from './auth/ProtectedRoute'

import HomePage from './pages/HomePage'
import SectionPlaceholderPage from './pages/SectionPlaceholderPage'

import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import VerifyEmailPage from './pages/auth/VerifyEmailPage'
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage'
import ResetPasswordPage from './pages/auth/ResetPasswordPage'

import BlitzLayout from './pages/blitz/BlitzLayout'
import BlitzFormulasPage from './pages/blitz/BlitzFormulasPage'
import BlitzTheoryPage from './pages/blitz/BlitzTheoryPage'

import NablaLayout from './pages/nabla/NablaLayout'
import NablaOverviewPage from './pages/nabla/NablaOverviewPage'
import StarsPage from './pages/nabla/StarsPage'
import MessierPage from './pages/nabla/MessierPage'
import TheoryPage from './pages/nabla/TheoryPage'
import SkyChartsPage from './pages/nabla/SkyChartsPage'
import ProfilePage from './pages/ProfilePage'
import PracticeCheatsheetPage from './pages/practice/PracticeCheatsheetPage'
import PracticeLayout from './pages/practice/PracticeLayout'
import PracticeListPage from './pages/practice/PracticeListPage'
import PracticeTaskPage from './pages/practice/PracticeTaskPage'


const text = defineText({
    ru: {
        theoryTitle: 'Теоретический тур',
        theoryDescription:
            'Здесь появятся решения старых квалификаций, конспекты и астрономический дивертисмент.',
    },
    en: {
        theoryTitle: 'Theory round',
        theoryDescription:
            'Solutions to past qualifying rounds, study notes and an astronomy miscellany will appear here.',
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
                        <SectionPlaceholderPage
                            title={t.theoryTitle}
                            description={t.theoryDescription}
                        />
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
                    path="/blitz"
                    element={<BlitzLayout />}
                >
                    <Route
                        index
                        element={<BlitzFormulasPage />}
                    />

                    <Route
                        path="theory"
                        element={<BlitzTheoryPage />}
                    />
                </Route>

                <Route
                    path="/nabla"
                    element={<NablaLayout />}
                >
                    <Route
                        index
                        element={<NablaOverviewPage />}
                    />

                    <Route
                        path="stars"
                        element={<StarsPage />}
                    />

                    <Route
                        path="messier"
                        element={<MessierPage />}
                    />

                    <Route
                        path="theory"
                        element={<TheoryPage />}
                    />

                    <Route
                        path="skycharts"
                        element={<SkyChartsPage />}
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
