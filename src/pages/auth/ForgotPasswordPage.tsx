import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router'

import { requestPasswordReset } from '../../api/auth'
import { ApiError } from '../../api/client'
import './AuthPage.css'


/*
 * Первый шаг восстановления: человек вводит почту,
 * сервер присылает письмо с логином и ссылкой
 * для нового пароля.
 */
function ForgotPasswordPage() {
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
                    : 'Не удалось связаться с сервером',
            )
        } finally {
            setIsSubmitting(false)
        }
    }


    return (
        <main className="auth-page">
            <section className="auth-card">
                <header className="auth-heading">
                    <p className="auth-kicker">
                        Astro Trainer
                    </p>

                    <h1>Восстановление доступа</h1>

                    <p>
                        Укажите почту, с которой
                        регистрировались. Мы пришлём
                        ваш логин и ссылку, чтобы задать
                        новый пароль.
                    </p>
                </header>

                <form
                    className="auth-form"
                    onSubmit={handleSubmit}
                >
                    <label className="auth-field">
                        <span>Электронная почта</span>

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
                            Проверьте и папку «Спам».
                        </p>
                    ) : null}

                    <button
                        className="auth-submit"
                        disabled={isSubmitting}
                        type="submit"
                    >
                        {isSubmitting
                            ? 'Отправляем...'
                            : 'Отправить письмо'}
                    </button>
                </form>

                <Link
                    className="auth-back-link"
                    to="/login"
                >
                    Вспомнили пароль? Войти
                </Link>
            </section>
        </main>
    )
}


export default ForgotPasswordPage
