import { useState } from 'react'
import type { FormEvent } from 'react'
import {
    Link,
    useNavigate,
} from 'react-router'

import { ApiError } from '../../api/client'
import { useAuth } from '../../auth/useAuth'
import { defineText, useText } from '../../i18n/text'
import AuthLanguageSwitch from './AuthLanguageSwitch'
import './AuthPage.css'


const text = defineText({
    ru: {
        passwordsDiffer: 'Пароли не совпадают',
        serverUnavailable: 'Не удалось связаться с сервером',
        title: 'Создание аккаунта',
        firstName: 'Имя',
        lastName: 'Фамилия',
        email: 'Электронная почта',
        login: 'Логин',
        loginHint:
            '3–32 символа: латинские буквы, '
            + 'цифры и знаки без пробелов',
        password: 'Пароль',
        passwordHint: 'Минимум 8 символов',
        passwordRepeat: 'Повторите пароль',
        submitting: 'Создаём аккаунт...',
        submit: 'Создать аккаунт',
        back: 'Уже есть аккаунт? Войти',
    },
    en: {
        passwordsDiffer: 'The passwords do not match',
        serverUnavailable: 'Could not reach the server',
        title: 'Create an account',
        firstName: 'First name',
        lastName: 'Last name',
        email: 'Email',
        login: 'Username',
        loginHint:
            '3–32 characters: Latin letters, '
            + 'digits and symbols, no spaces',
        password: 'Password',
        passwordHint: 'At least 8 characters',
        passwordRepeat: 'Repeat the password',
        submitting: 'Creating account...',
        submit: 'Create account',
        back: 'Already have an account? Sign in',
    },
})


function RegisterPage() {
    const navigate = useNavigate()
    const { register } = useAuth()
    const t = useText(text)
    const [firstName, setFirstName] =
        useState('')
    const [lastName, setLastName] =
        useState('')
    const [email, setEmail] =
        useState('')
    const [login, setLogin] =
        useState('')
    const [password, setPassword] =
        useState('')
    const [passwordRepeat, setPasswordRepeat] =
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

        if (password !== passwordRepeat) {
            setErrorMessage(
                t.passwordsDiffer,
            )
            return
        }

        setIsSubmitting(true)

        try {
            await register({
                first_name: firstName,
                last_name: lastName,
                email,
                login,
                password,
                password_repeat: passwordRepeat,
            })

            navigate(
                '/',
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
                    <div className="auth-name-row">
                        <label className="auth-field">
                            <span>{t.firstName}</span>

                            <input
                                autoComplete="given-name"
                                maxLength={100}
                                name="firstName"
                                onChange={(event) =>
                                    setFirstName(
                                        event.target.value,
                                    )
                                }
                                required
                                type="text"
                                value={firstName}
                            />
                        </label>

                        <label className="auth-field">
                            <span>{t.lastName}</span>

                            <input
                                autoComplete="family-name"
                                maxLength={100}
                                name="lastName"
                                onChange={(event) =>
                                    setLastName(
                                        event.target.value,
                                    )
                                }
                                required
                                type="text"
                                value={lastName}
                            />
                        </label>
                    </div>

                    <label className="auth-field">
                        <span>{t.email}</span>

                        <input
                            autoComplete="email"
                            maxLength={320}
                            name="email"
                            onChange={(event) =>
                                setEmail(
                                    event.target.value,
                                )
                            }
                            required
                            type="email"
                            value={email}
                        />
                    </label>

                    <label className="auth-field">
                        <span>{t.login}</span>

                        <input
                            autoComplete="username"
                            maxLength={32}
                            minLength={3}
                            name="login"
                            onChange={(event) =>
                                setLogin(
                                    event.target.value,
                                )
                            }
                            required
                            type="text"
                            value={login}
                        />

                        <p className="auth-hint">
                            {t.loginHint}
                        </p>
                    </label>

                    <label className="auth-field">
                        <span>{t.password}</span>

                        <input
                            autoComplete="new-password"
                            maxLength={128}
                            minLength={8}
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

                        <p className="auth-hint">
                            {t.passwordHint}
                        </p>
                    </label>

                    <label className="auth-field">
                        <span>{t.passwordRepeat}</span>

                        <input
                            autoComplete="new-password"
                            maxLength={128}
                            minLength={8}
                            name="passwordRepeat"
                            onChange={(event) =>
                                setPasswordRepeat(
                                    event.target.value,
                                )
                            }
                            required
                            type="password"
                            value={passwordRepeat}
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

                <Link
                    className="auth-back-link"
                    to="/login"
                >
                    {t.back}
                </Link>
            </section>
        </main>
    )
}


export default RegisterPage