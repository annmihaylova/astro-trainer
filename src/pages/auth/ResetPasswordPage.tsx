import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router'

import { confirmPasswordReset } from '../../api/auth'
import { ApiError } from '../../api/client'
import { defineText, useText } from '../../i18n/text'
import AuthLanguageSwitch from './AuthLanguageSwitch'
import './AuthPage.css'


const text = defineText({
    ru: {
        passwordsDiffer: 'Пароли не совпадают',
        serverUnavailable: 'Нет связи. Проверьте интернет.',
        incompleteTitle: 'Ссылка неполная',
        incompleteLead:
            'Откройте ссылку из письма целиком '
            + 'или запросите новое письмо.',
        requestNew: 'Запросить новое письмо',
        changedTitle: 'Пароль изменён',
        yourLogin: (login: string) => `Ваш логин: ${login}`,
        signIn: 'Войти',
        title: 'Новый пароль',
        newPassword: 'Новый пароль (от 8 символов)',
        passwordRepeat: 'Повторите пароль',
        submitting: 'Сохраняем...',
        submit: 'Сохранить пароль',
    },
    en: {
        passwordsDiffer: 'The passwords do not match',
        serverUnavailable: 'No connection. Check your internet.',
        incompleteTitle: 'The link is incomplete',
        incompleteLead:
            'Open the full link from the email '
            + 'or request a new one.',
        requestNew: 'Request a new email',
        changedTitle: 'Password changed',
        yourLogin: (login: string) => `Your username: ${login}`,
        signIn: 'Sign in',
        title: 'New password',
        newPassword: 'New password (at least 8 characters)',
        passwordRepeat: 'Repeat the password',
        submitting: 'Saving...',
        submit: 'Save password',
    },
})


/*
 * Токен приходит во фрагменте ссылки из письма:
 * /reset-password#token=…  Фрагмент не уходит
 * на сервер при открытии страницы.
 */
function readTokenFromHash(): string {
    const hash = window.location.hash.replace(/^#/, '')

    return new URLSearchParams(hash).get('token') ?? ''
}


function ResetPasswordPage() {
    const t = useText(text)
    const [token] = useState(readTokenFromHash)
    const [password, setPassword] = useState('')
    const [passwordRepeat, setPasswordRepeat] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [errorMessage, setErrorMessage] = useState('')
    const [changedLogin, setChangedLogin] =
        useState<string | null>(null)


    async function handleSubmit(
        event: FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault()
        setErrorMessage('')

        if (password !== passwordRepeat) {
            setErrorMessage(t.passwordsDiffer)
            return
        }

        setIsSubmitting(true)

        try {
            const response = await confirmPasswordReset(
                token,
                password,
                passwordRepeat,
            )

            setChangedLogin(response.login ?? '')
        } catch (error) {
            setErrorMessage(
                error instanceof ApiError
                    ? error.message
                    : t.serverUnavailable,
            )
        } finally {
            setIsSubmitting(false)
        }
    }


    if (!token) {
        return (
            <main className="auth-page">
                <section className="auth-card">
                    <AuthLanguageSwitch />

                    <header className="auth-heading">
                        <p className="auth-kicker">
                            Astro Trainer
                        </p>

                        <h1>{t.incompleteTitle}</h1>

                        <p>
                            {t.incompleteLead}
                        </p>
                    </header>

                    <Link
                        className="auth-submit auth-submit--link"
                        to="/forgot-password"
                    >
                        {t.requestNew}
                    </Link>
                </section>
            </main>
        )
    }


    if (changedLogin !== null) {
        return (
            <main className="auth-page">
                <section className="auth-card">
                    <AuthLanguageSwitch />

                    <header className="auth-heading">
                        <p className="auth-kicker">
                            Astro Trainer
                        </p>

                        <h1>{t.changedTitle}</h1>

                        {changedLogin ? (
                            <p>{t.yourLogin(changedLogin)}</p>
                        ) : null}
                    </header>

                    <Link
                        className="auth-submit auth-submit--link"
                        state={{ login: changedLogin }}
                        to="/login"
                    >
                        {t.signIn}
                    </Link>
                </section>
            </main>
        )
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
                        <span>{t.newPassword}</span>

                        <input
                            autoComplete="new-password"
                            maxLength={128}
                            minLength={8}
                            name="password"
                            onChange={(event) =>
                                setPassword(event.target.value)
                            }
                            required
                            type="password"
                            value={password}
                        />
                    </label>

                    <label className="auth-field">
                        <span>{t.passwordRepeat}</span>

                        <input
                            autoComplete="new-password"
                            maxLength={128}
                            minLength={8}
                            name="password_repeat"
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
            </section>
        </main>
    )
}


export default ResetPasswordPage
