import {
    useCallback,
    useEffect,
    useState,
} from 'react'
import type {
    ReactNode,
} from 'react'

import {
    getCurrentUser,
    loginUser,
    registerUser,
    requestEmailVerification,
} from '../api/auth'
import type {
    AuthUser,
    LoginUserRequest,
    RegisterUserRequest,
} from '../api/auth'
import {
    clearAccessToken,
    getAccessToken,
    setAccessToken,
} from './tokenStorage'
import { AuthContext } from './useAuth'
import { currentText, defineText } from '../i18n/text'


const text = defineText({
    ru: {
        signInRequired: 'Необходимо войти в аккаунт',
    },
    en: {
        signInRequired: 'Please sign in to your account',
    },
})


type AuthProviderProps = {
    children: ReactNode
}


export function AuthProvider({
    children,
}: AuthProviderProps) {
    const [user, setUser] =
        useState<AuthUser | null>(null)

    const [isLoading, setIsLoading] =
        useState(true)


    useEffect(() => {
        let isActive = true

        async function restoreSession() {
            const token = getAccessToken()

            if (!token) {
                if (isActive) {
                    setIsLoading(false)
                }

                return
            }

            try {
                const currentUser =
                    await getCurrentUser(token)

                if (isActive) {
                    setUser(currentUser)
                }
            } catch {
                clearAccessToken()

                if (isActive) {
                    setUser(null)
                }
            } finally {
                if (isActive) {
                    setIsLoading(false)
                }
            }
        }

        void restoreSession()

        return () => {
            isActive = false
        }
    }, [])

    const refreshUser = useCallback(
        async (): Promise<void> => {
            const token = getAccessToken()

            if (!token) {
                setUser(null)
                return
            }

            try {
                const currentUser =
                    await getCurrentUser(token)

                setUser(currentUser)
            } catch (error) {
                clearAccessToken()
                setUser(null)

                throw error
            }
        },
        [],
    )


    const requestVerificationEmail =
        useCallback(
            async (): Promise<string> => {
                const token =
                    getAccessToken()

                if (!token) {
                    throw new Error(
                        currentText(text).signInRequired,
                    )
                }

                const response =
                    await requestEmailVerification(
                        token,
                    )

                if (response.email_verified) {
                    await refreshUser()
                }

                return response.message
            },
            [refreshUser],
        )

    async function login(
        credentials: LoginUserRequest,
    ): Promise<void> {
        const response =
            await loginUser(credentials)

        setAccessToken(
            response.access_token,
        )

        setUser(response.user)
    }


    async function register(
        registration: RegisterUserRequest,
    ): Promise<void> {
        const response =
            await registerUser(registration)

        setAccessToken(
            response.access_token,
        )

        setUser(response.user)
    }


    function logout(): void {
        clearAccessToken()
        setUser(null)
    }


    return (
        <AuthContext.Provider
            value={{
                user,
                isLoading,
                login,
                register,
                refreshUser,
                requestVerificationEmail,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    )
}
