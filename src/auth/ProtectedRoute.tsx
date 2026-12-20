import {
    Navigate,
    Outlet,
    useLocation,
} from 'react-router'

import { useAuth } from './useAuth'

import SiteHeader from '../components/SiteHeader'
import { defineText, useText } from '../i18n/text'


const text = defineText({
    ru: {
        checking: 'Проверяем аккаунт...',
    },
    en: {
        checking: 'Checking your account...',
    },
})

function ProtectedRoute() {
    const {
        user,
        isLoading,
    } = useAuth()

    const location = useLocation()

    const t = useText(text)


    if (isLoading) {
        return (
            <main
                style={{
                    minHeight: '100vh',
                    display: 'grid',
                    placeItems: 'center',
                    background: '#090b14',
                    color: '#ffffff',
                }}
            >
                <p>{t.checking}</p>
            </main>
        )
    }


    if (!user) {
        const returnPath = (
            location.pathname
            + location.search
            + location.hash
        )

        return (
            <Navigate
                replace
                state={{
                    returnPath,
                }}
                to="/login"
            />
        )
    }


    return (
        <>
            <SiteHeader />
            <Outlet />
        </>
    )
}


export default ProtectedRoute