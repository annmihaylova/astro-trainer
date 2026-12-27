import {
    createContext,
    useContext,
} from 'react'

import type {
    AuthUser,
    LoginUserRequest,
    RegisterUserRequest,
} from '../api/auth'


export type AuthContextValue = {
    user: AuthUser | null
    isLoading: boolean
    // вход запомнен, но сервер не ответил
    isUnavailable: boolean
    login: (
        credentials: LoginUserRequest,
    ) => Promise<void>
    register: (
        registration: RegisterUserRequest,
    ) => Promise<void>
    refreshUser: () => Promise<void>
    requestVerificationEmail: () => Promise<string>
    logout: () => void
}


export const AuthContext = createContext<AuthContextValue | null>(
    null,
)


export function useAuth(): AuthContextValue {
    const context = useContext(AuthContext)

    if (!context) {
        throw new Error(
            'useAuth должен использоваться внутри AuthProvider',
        )
    }

    return context
}