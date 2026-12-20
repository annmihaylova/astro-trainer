import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router'

import { requestPasswordReset } from '../../api/auth'
import { ApiError } from '../../api/client'
import { defineText, useText } from '../../i18n/text'
import AuthLanguageSwitch from './AuthLanguageSwitch'
import './AuthPage.css'


const text = defineText({
    ru: {
        serverUnavailable: 'Не удалось связаться с сервером',
        title: 'Восстановление доступа',
        lead:
            'Укажите почту, с которой '
            + 'регистрировались. Мы пришлём '
            + 'ваш логин и ссылку, чтобы задать '
            + 'новый пароль.',
        email: 'Электронная почта',
        checkSpam: 'Проверьте и папку «Спам».',
        submitting: 'Отправляем...',
        submit: 'Отправить письмо',
        backToLogin: 'Вспомнили пароль? Войти',
    },
    en: {
        serverUnavailable: 'Could not reach the server',
        title: 'Recover access',
        lead:
            'Enter the email you signed up with. '
            + 'We will send you your username '
            + 'and a link to set a new password.',
        email: 'Email',
        checkSpam: 'Check your spam folder too.',
        submitting: 'Sending...',
        submit: 'Send email',
        backToLogin: 'Remembered your password? Sign in',
    },
})


/*
 * Первый шаг восстановления: человек вводит почту,
 * сервер присылает письмо с логином и ссылкой
 * для нового пароля.
 */
function ForgotPasswordPage() {
    const t = useText(text)
    const [email, setEmail] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [errorMessage, setErrorMessage] = useState('')
    const [successMessage, setSuccessMessage] = useState('')


    async function handleSubmit(
        event: FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault()
        setErrorMessage('')
        setSuccessMessage('')
        setIsSubmitting(true)

        try {
            const response =
                await requestPasswordReset(email)

            setSuccessMessage(response.message)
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


    return (
        <main className="auth-page">
            <section className="auth-card">
                <AuthLanguageSwitch />

                <header className="auth-heading">
                    <p className="auth-kicker">
                        Astro Trainer
                    </p>

                    <h1>{t.title}</h1>

                    <p>
                        {t.lead}
                    </p>
                </header>

                <form
                    className="auth-form"
                    onSubmit={handleSubmit}
                >
                    <label className="auth-field">
                        <span>{t.email}</span>

                        <input
                            autoComplete="email"
                            maxLength={320}
                            name="email"
                            onChange={(event) =>
                                setEmail(event.target.value)
                            }
                            placeholder="email@example.com"
                            required
                            type="email"
                            value={email}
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

                    {successMessage ? (
                        <p
                            className="auth-success"
                            role="status"
                        >
                            {successMessage}
                            {' '}
                            {t.checkSpam}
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
                    {t.backToLogin}
                </Link>
            </section>
        </main>
    )
}


export default ForgotPasswordPage
