import { useState } from 'react'
import type {
    FormEvent,
} from 'react'
import {
    Link,
    useLocation,
    useNavigate,
} from 'react-router'
import { ApiError } from '../../api/client'
import { useAuth } from '../../auth/useAuth'
import { defineText, useText } from '../../i18n/text'
import AuthLanguageSwitch from './AuthLanguageSwitch'
import './AuthPage.css'


const text = defineText({
    ru: {
        serverUnavailable: 'Нет связи. Проверьте интернет.',
        title: 'Вход в аккаунт',
        login: 'Логин',
        password: 'Пароль',
        submitting: 'Входим...',
        submit: 'Войти',
        forgot: 'Забыли пароль или логин?',
        register: 'Нет аккаунта? Создать',
    },
    en: {
        serverUnavailable: 'No connection. Check your internet.',
        title: 'Sign in',
        login: 'Username',
        password: 'Password',
        submitting: 'Signing in...',
        submit: 'Sign in',
        forgot: 'Forgot your password or username?',
        register: 'No account yet? Create one',
    },
})

type LoginLocationState = {
    returnPath?: string
    // только что сменили пароль
    login?: string
}

function LoginPage() {
    const navigate = useNavigate()
    const location = useLocation()
    const { login } = useAuth()
    const t = useText(text)

    const locationState =
        location.state as LoginLocationState | null

    const returnPath =
        locationState?.returnPath ?? '/'

    const [loginValue, setLoginValue] =
        useState(locationState?.login ?? '')

    const [password, setPassword] =
        useState('')

    const [errorMessage, setErrorMessage] =
        useState('')

    const [isSubmitting, setIsSubmitting] =
        useState(false)


    async function handleSubmit(
        event: FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault()
        setErrorMessage('')
        setIsSubmitting(true)

        try {
            await login({
                login: loginValue,
                password,
            })

            navigate(
                returnPath,
                {
                    replace: true,
                },
            )
        } catch (error) {
            if (error instanceof ApiError) {
                setErrorMessage(
                    error.message,
                )
            } else {
                setErrorMessage(
                    t.serverUnavailable,
                )
            }
        } finally {
            setIsSubmitting(false)
        }
    }


    return (
        <main className="auth-page">
            <section className="auth-card">
                <AuthLanguageSwitch />

                <header className="auth-heading">
                    <p className="auth-kicker">
                        Astro Trainer
                    </p>

                    <h1>{t.title}</h1>
                </header>

                <form
                    className="auth-form"
                    onSubmit={handleSubmit}
                >
                    <label className="auth-field">
                        <span>{t.login}</span>

                        <input
                            autoComplete="username"
                            autoFocus={!locationState?.login}
                            maxLength={32}
                            minLength={3}
                            name="login"
                            onChange={(event) =>
                                setLoginValue(
                                    event.target.value,
                                )
                            }
                            required
                            type="text"
                            value={loginValue}
                        />
                    </label>

                    <label className="auth-field">
                        <span>{t.password}</span>

                        <input
                            autoComplete="current-password"
                            autoFocus={Boolean(locationState?.login)}
                            maxLength={128}
                            name="password"
                            onChange={(event) =>
                                setPassword(
                                    event.target.value,
                                )
                            }
                            required
                            type="password"
                            value={password}
                        />
                    </label>

                    {errorMessage ? (
                        <p
                            className="auth-error"
                            role="alert"
                        >
                            {errorMessage}
                        </p>
                    ) : null}

                    <button
                        className="auth-submit"
                        disabled={isSubmitting}
                        type="submit"
                    >
                        {isSubmitting
                            ? t.submitting
                            : t.submit}
                    </button>
                </form>

                <div className="auth-links">
                    <Link
                        className="auth-back-link"
                        state={location.state}
                        to="/forgot-password"
                    >
                        {t.forgot}
                    </Link>

                    <Link
                        className="auth-back-link"
                        state={location.state}
                        to="/register"
                    >
                        {t.register}
                    </Link>
                </div>
            </section>
        </main>
    )
}


export default LoginPage