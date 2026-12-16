import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router'

import { confirmPasswordReset } from '../../api/auth'
import { ApiError } from '../../api/client'
import './AuthPage.css'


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
            setErrorMessage('Пароли не совпадают')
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
                    : 'Не удалось связаться с сервером',
            )
        } finally {
            setIsSubmitting(false)
        }
    }


    if (!token) {
        return (
            <main className="auth-page">
                <section className="auth-card">
                    <header className="auth-heading">
                        <p className="auth-kicker">
                            Astro Trainer
                        </p>

                        <h1>Ссылка неполная</h1>

                        <p>
                            Откройте ссылку из письма целиком
                            или запросите новое письмо.
                        </p>
                    </header>

                    <Link
                        className="auth-submit auth-submit--link"
                        to="/forgot-password"
                    >
                        Запросить новое письмо
                    </Link>
                </section>
            </main>
        )
    }


    if (changedLogin !== null) {
        return (
            <main className="auth-page">
                <section className="auth-card">
                    <header className="auth-heading">
                        <p className="auth-kicker">
                            Astro Trainer
                        </p>

                        <h1>Пароль изменён</h1>

                        <p>
                            {changedLogin
                                ? `Ваш логин: ${changedLogin}. `
                                : ''}
                            Теперь можно войти с новым паролем.
                        </p>
                    </header>

                    <Link
                        className="auth-submit auth-submit--link"
                        to="/login"
                    >
                        Войти
                    </Link>
                </section>
            </main>
        )
    }


    return (
        <main className="auth-page">
            <section className="auth-card">
                <header className="auth-heading">
                    <p className="auth-kicker">
                        Astro Trainer
                    </p>

                    <h1>Новый пароль</h1>

                    <p>
                        Придумайте новый пароль:
                        от 8 до 128 символов.
                    </p>
                </header>

                <form
                    className="auth-form"
                    onSubmit={handleSubmit}
                >
                    <label className="auth-field">
                        <span>Новый пароль</span>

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
                        <span>Повторите пароль</span>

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
                            ? 'Сохраняем...'
                            : 'Сохранить пароль'}
                    </button>
                </form>
            </section>
        </main>
    )
}


export default ResetPasswordPage
