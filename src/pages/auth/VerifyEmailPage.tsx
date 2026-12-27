import {
    useEffect,
    useState,
} from 'react'
import {
    Link,
    useSearchParams,
} from 'react-router'

import {
    confirmEmailVerification,
} from '../../api/auth'
import type {
    EmailVerificationResponse,
} from '../../api/auth'
import { ApiError } from '../../api/client'
import { useAuth } from '../../auth/useAuth'
import {
    currentText,
    defineText,
    useText,
} from '../../i18n/text'
import AuthLanguageSwitch from './AuthLanguageSwitch'
import './AuthPage.css'


const text = defineText({
    ru: {
        checkingLink: 'Загрузка…',
        noToken: 'Откройте ссылку из письма целиком.',
        serverUnavailable: 'Нет связи. Проверьте интернет.',
        title: 'Подтверждение почты',
        toProfile: 'Перейти в профиль',
        signIn: 'Войти',
        backToProfile: 'Перейти в профиль',
        toSignIn: 'Войти',
    },
    en: {
        checkingLink: 'Loading…',
        noToken: 'Open the full link from the email.',
        serverUnavailable: 'No connection. Check your internet.',
        title: 'Email confirmation',
        toProfile: 'Go to profile',
        signIn: 'Sign in',
        backToProfile: 'Go to profile',
        toSignIn: 'Sign in',
    },
})


type VerificationState =
    | 'checking'
    | 'success'
    | 'error'


/*
 * React StrictMode может дважды запускать
 * useEffect в режиме разработки.
 *
 * Эта Map гарантирует, что один токен
 * отправится на backend только один раз.
 */
const confirmationRequests =
    new Map<
        string,
        Promise<EmailVerificationResponse>
    >()


function confirmTokenOnce(
    token: string,
): Promise<EmailVerificationResponse> {
    const existingRequest =
        confirmationRequests.get(token)

    if (existingRequest) {
        return existingRequest
    }

    const request =
        confirmEmailVerification(token)

    confirmationRequests.set(
        token,
        request,
    )

    return request
}


function VerifyEmailPage() {
    const [searchParams] =
        useSearchParams()

    const {
        user,
        refreshUser,
    } = useAuth()

    const t = useText(text)

    const [
        checkedState,
        setVerificationState,
    ] = useState<VerificationState>(
        'checking',
    )

    const [checkedMessage, setMessage] =
        useState('')


    const token =
        searchParams.get('token')

    /*
     * Пустое сообщение — проверка ещё идёт,
     * текст берётся на текущем языке.
     *
     * Ссылку без токена проверять не нужно:
     * ошибка известна сразу при рендере.
     */
    const verificationState: VerificationState =
        token
            ? checkedState
            : 'error'

    const message =
        token
            ? checkedMessage || t.checkingLink
            : t.noToken


    useEffect(() => {
        let isActive = true

        if (!token) {
            return
        }

        /*
        * После проверки TypeScript точно знает,
        * что verificationToken — строка, а не null.
        */
        const verificationToken = token


        async function verifyEmail() {
            try {
                const response =
                    await confirmTokenOnce(
                        verificationToken,
                    )

                /*
                * Если пользователь уже вошёл
                * в этом браузере, обновляем
                * email_verified внутри AuthContext.
                */
                try {
                    await refreshUser()
                } catch {
                    /*
                    * Подтверждение уже прошло успешно.
                    * Ошибка обновления сессии не должна
                    * превращать результат в ошибку.
                    */
                }

                if (!isActive) {
                    return
                }

                setVerificationState(
                    'success',
                )

                setMessage(
                    response.message,
                )
            } catch (error) {
                if (!isActive) {
                    return
                }

                setVerificationState(
                    'error',
                )

                if (error instanceof ApiError) {
                    // токен обрезан вместе со ссылкой
                    setMessage(
                        error.status === 422
                            ? currentText(text).noToken
                            : error.message,
                    )
                } else {
                    setMessage(
                        currentText(text).serverUnavailable,
                    )
                }
            }
        }


        void verifyEmail()


        return () => {
            isActive = false
        }
    }, [token, refreshUser])

    return (
        <main className="auth-page">
            <section className="auth-card">
                <AuthLanguageSwitch />

                <header className="auth-heading">
                    <p className="auth-kicker">
                        Astro Trainer
                    </p>

                    <h1>
                        {t.title}
                    </h1>
                </header>


                <div
                    className={
                        'auth-status '
                        + `auth-status--${verificationState}`
                    }
                >
                    <span
                        aria-hidden="true"
                        className="auth-status-icon"
                    >
                        {verificationState
                            === 'checking'
                            ? '…'
                            : verificationState
                                === 'success'
                                ? '✓'
                                : '!'}
                    </span>

                    <p>{message}</p>
                </div>


                <div className="auth-page-actions">
                    {verificationState
                        === 'success' ? (
                        <Link
                            className="
                                auth-submit
                                auth-submit--link
                            "
                            to={
                                user
                                    ? '/profile'
                                    : '/login'
                            }
                        >
                            {user
                                ? t.toProfile
                                : t.signIn}
                        </Link>
                    ) : null}


                    {verificationState
                        === 'error' ? (
                        <Link
                            className="auth-secondary-link"
                            to={
                                user
                                    ? '/profile'
                                    : '/login'
                            }
                        >
                            {user
                                ? t.backToProfile
                                : t.toSignIn}
                        </Link>
                    ) : null}
                </div>
            </section>
        </main>
    )
}


export default VerifyEmailPage