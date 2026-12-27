import {
    Navigate,
    Outlet,
    useLocation,
} from 'react-router'

import { useAuth } from './useAuth'

import LoadError from '../components/LoadError'
import SiteHeader from '../components/SiteHeader'
import { defineText, useText } from '../i18n/text'


const text = defineText({
    ru: {
        loading: 'Загрузка…',
        unavailable: 'Нет связи. Проверьте интернет.',
    },
    en: {
        loading: 'Loading…',
        unavailable: 'No connection. Check your internet.',
    },
})

function ProtectedRoute() {
    const {
        user,
        isLoading,
        isUnavailable,
    } = useAuth()

    const location = useLocation()

    const t = useText(text)


    if (isLoading || (isUnavailable && !user)) {
        return (
            <main
                style={{
                    minHeight: '60dvh',
                    display: 'grid',
                    placeItems: 'center',
                    color: 'var(--text-muted)',
                }}
            >
                {isUnavailable
                    ? <LoadError message={t.unavailable} />
                    : <p>{t.loading}</p>}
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