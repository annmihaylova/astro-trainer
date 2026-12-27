import {
    useEffect,
    useMemo,
    useState,
} from 'react'

import {
    getBlitzProgress,
} from '../api/blitzProgress'
import type {
    BlitzProgressItem,
} from '../api/blitzProgress'
import { ApiError } from '../api/client'
import {
    getMessierProgress,
} from '../api/messierProgress'
import type {
    MessierProgressItem,
} from '../api/messierProgress'
import {
    getStarsProgress,
} from '../api/starsProgress'
import type {
    StarsProgressItem,
} from '../api/starsProgress'
import { useAuth } from '../auth/useAuth'
import {
    getAccessToken,
} from '../auth/tokenStorage'
import DeckProgressStrip from '../components/DeckProgressStrip'
import SkyChartHistoryCard from '../components/SkyChartHistoryCard'
import {
    getBlitzProgressOverview,
} from '../progress/blitzProgress'
import {
    getMessierProgressOverview,
} from '../progress/messierProgress'
import {
    getStarsProgressOverviews,
} from '../progress/starsProgress'
import { useLanguage } from '../i18n/language'
import {
    currentText,
    defineText,
    LOCALES,
    useText,
} from '../i18n/text'
import './ProfilePage.css'


const text = defineText({
    ru: {
        loadFailed:
            'Прогресс не загрузился.',
        signInRequired: 'Войдите снова.',
        verificationFailed: 'Письмо не отправлено. Попробуйте позже.',
        verificationSent: 'Письмо отправлено. Проверьте и папку «Спам».',
        verify: 'Подтвердить почту',
        sending: 'Отправляем…',
        account: 'Аккаунт',
        login: 'Логин',
        email: 'Электронная почта',
        registrationDate: 'Дата регистрации',
        progress: 'Прогресс',
        loadingProgress: 'Загрузка…',
        retry: 'Повторить',
        messier: 'Мессье',
        mainStars: 'Звёзды: основные',
        allStars: 'Звёзды: все',
        blitz: 'Карточки',
    },
    en: {
        loadFailed:
            'Progress did not load.',
        signInRequired: 'Please sign in again.',
        verificationFailed: 'The email was not sent. Please try later.',
        verificationSent: 'Email sent. Check your spam folder too.',
        verify: 'Confirm email',
        sending: 'Sending…',
        account: 'Account',
        login: 'Username',
        email: 'Email',
        registrationDate: 'Registered on',
        progress: 'Progress',
        loadingProgress: 'Loading…',
        retry: 'Try again',
        messier: 'Messier',
        mainStars: 'Stars: main',
        allStars: 'Stars: all',
        blitz: 'Cards',
    },
})


function getProgressErrorMessage(
    error: unknown,
): string {
    if (error instanceof ApiError) {
        return error.message
    }

    return currentText(text).loadFailed
}


function ProfilePage() {
    const {
        user,
        requestVerificationEmail,
    } = useAuth()

    const language = useLanguage()
    const t = useText(text)

    const [
        messierItems,
        setMessierItems,
    ] = useState<
        MessierProgressItem[]
    >([])

    const [
        starsItems,
        setStarsItems,
    ] = useState<
        StarsProgressItem[]
    >([])

    const [
        blitzItems,
        setBlitzItems,
    ] = useState<
        BlitzProgressItem[]
    >([])

    const [
        isProgressLoading,
        setIsProgressLoading,
    ] = useState(true)

    const [
        progressError,
        setProgressError,
    ] = useState('')

    const [
        progressRequestVersion,
        setProgressRequestVersion,
    ] = useState(0)

    const messierProgress = useMemo(
        () =>
            getMessierProgressOverview(
                messierItems,
            ),
        [messierItems],
    )

    const starsProgress = useMemo(
        () =>
            getStarsProgressOverviews(
                starsItems,
            ),
        [starsItems],
    )

    const blitzProgress = useMemo(
        () =>
            getBlitzProgressOverview(
                blitzItems,
            ),
        [blitzItems],
    )

    const [
        isSendingVerification,
        setIsSendingVerification,
    ] = useState(false)

    const [
        verificationMessage,
        setVerificationMessage,
    ] = useState('')

    const [
        verificationError,
        setVerificationError,
    ] = useState(false)


    useEffect(() => {
        let isActive = true

        async function loadProgress() {
            if (!user) {
                return
            }

            const token =
                getAccessToken()

            if (!token) {
                if (isActive) {
                    setProgressError(
                        currentText(text).signInRequired,
                    )

                    setIsProgressLoading(
                        false,
                    )
                }

                return
            }

            setIsProgressLoading(true)
            setProgressError('')

            try {
                const [
                    messierResponse,
                    starsResponse,
                    blitzResponse,
                ] = await Promise.all([
                    getMessierProgress(
                        token,
                    ),

                    getStarsProgress(
                        token,
                        'all',
                    ),

                    getBlitzProgress(
                        token,
                    ),
                ])

                if (!isActive) {
                    return
                }

                setMessierItems(
                    messierResponse.items,
                )

                setStarsItems(
                    starsResponse.items,
                )

                setBlitzItems(
                    blitzResponse.items,
                )
            } catch (error) {
                if (!isActive) {
                    return
                }

                setProgressError(
                    getProgressErrorMessage(
                        error,
                    ),
                )
            } finally {
                if (isActive) {
                    setIsProgressLoading(
                        false,
                    )
                }
            }
        }

        void loadProgress()

        return () => {
            isActive = false
        }
    }, [
        user,
        progressRequestVersion,
    ])


    if (!user) {
        return null
    }


    const registrationDate =
        new Intl.DateTimeFormat(
            LOCALES[language],
            {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
            },
        ).format(
            new Date(
                user.created_at,
            ),
        )


    async function handleSendVerification() {
        setIsSendingVerification(true)
        setVerificationMessage('')
        setVerificationError(false)

        try {
            await requestVerificationEmail()
            setVerificationMessage(t.verificationSent)
        } catch (error) {
            setVerificationError(true)

            if (error instanceof ApiError) {
                setVerificationMessage(
                    error.message,
                )
            } else {
                setVerificationMessage(
                    t.verificationFailed,
                )
            }
        } finally {
            setIsSendingVerification(false)
        }
    }


    return (
        <main className="page profile-page">
            <section className="profile-card">
                <div className="profile-heading">
                    <h1>
                        {user.first_name}{' '}
                        {user.last_name}
                    </h1>
                </div>

                <section className="profile-progress">
                    <h2>{t.progress}</h2>

                    {isProgressLoading ? (
                        <div className="profile-progress-state">
                            {t.loadingProgress}
                        </div>
                    ) : progressError ? (
                        <div
                            className="
                                profile-progress-state
                                profile-progress-state--error
                            "
                        >
                            <p>{progressError}</p>

                            <button
                                className="btn"
                                onClick={() => {
                                    setProgressRequestVersion(
                                        (version) =>
                                            version + 1,
                                    )
                                }}
                                type="button"
                            >
                                {t.retry}
                            </button>
                        </div>
                    ) : (
                        <div className="profile-progress-list">
                            <DeckProgressStrip
                                inProgress={
                                    messierProgress
                                        .inProgress
                                }
                                inProgressStreakCounts={
                                    messierProgress
                                        .inProgressStreakCounts
                                }
                                learned={
                                    messierProgress
                                        .learned
                                }
                                notStarted={
                                    messierProgress
                                        .notStarted
                                }
                                requiredStreak={
                                    messierProgress
                                        .requiredStreak
                                }
                                title={t.messier}
                                total={
                                    messierProgress
                                        .total
                                }
                            />

                                <DeckProgressStrip
                                    inProgress={
                                        starsProgress
                                            .main
                                            .inProgress
                                    }
                                    inProgressStreakCounts={
                                        starsProgress
                                            .main
                                            .inProgressStreakCounts
                                    }
                                    learned={
                                        starsProgress
                                            .main
                                            .learned
                                    }
                                    notStarted={
                                        starsProgress
                                            .main
                                            .notStarted
                                    }
                                    requiredStreak={
                                        starsProgress
                                            .main
                                            .requiredStreak
                                    }
                                    title={t.mainStars}
                                    total={
                                        starsProgress
                                            .main
                                            .total
                                    }
                                />

                                <DeckProgressStrip
                                    inProgress={
                                        starsProgress
                                            .all
                                            .inProgress
                                    }
                                    inProgressStreakCounts={
                                        starsProgress
                                            .all
                                            .inProgressStreakCounts
                                    }
                                    learned={
                                        starsProgress
                                            .all
                                            .learned
                                    }
                                    notStarted={
                                        starsProgress
                                            .all
                                            .notStarted
                                    }
                                    requiredStreak={
                                        starsProgress
                                            .all
                                            .requiredStreak
                                    }
                                    title={t.allStars}
                                    total={
                                        starsProgress
                                            .all
                                            .total
                                    }
                                />

                            <DeckProgressStrip
                                inProgress={
                                    blitzProgress
                                        .inProgress
                                }
                                inProgressStreakCounts={
                                    blitzProgress
                                        .inProgressStreakCounts
                                }
                                learned={
                                    blitzProgress
                                        .learned
                                }
                                notStarted={
                                    blitzProgress
                                        .notStarted
                                }
                                requiredStreak={
                                    blitzProgress
                                        .requiredStreak
                                }
                                title={t.blitz}
                                total={
                                    blitzProgress
                                        .total
                                }
                            />
                        </div>
                    )}

                    {/* Загружается сама: её ошибка
                        не мешает остальным карточкам. */}
                    <SkyChartHistoryCard />
                </section>

                <section className="profile-progress">
                    <h2>{t.account}</h2>

                    <dl className="profile-details">
                        <div>
                            <dt>{t.login}</dt>
                            <dd>@{user.login}</dd>
                        </div>

                        <div>
                            <dt>
                                {t.email}
                            </dt>
                            <dd>
                                {user.email}

                                {!user.email_verified ? (
                                    <div className="profile-email-actions">
                                        <button
                                            className="btn"
                                            disabled={
                                                isSendingVerification
                                            }
                                            onClick={
                                                handleSendVerification
                                            }
                                            type="button"
                                        >
                                            {isSendingVerification
                                                ? t.sending
                                                : t.verify}
                                        </button>

                                        {verificationMessage ? (
                                            <p
                                                className={
                                                    verificationError
                                                        ? (
                                                            'profile-email-message '
                                                            + 'profile-email-message--error'
                                                        )
                                                        : 'profile-email-message'
                                                }
                                            >
                                                {verificationMessage}
                                            </p>
                                        ) : null}
                                    </div>
                                ) : null}
                            </dd>
                        </div>

                        <div>
                            <dt>
                                {t.registrationDate}
                            </dt>
                            <dd>
                                {registrationDate}
                            </dd>
                        </div>
                    </dl>
                </section>
            </section>
        </main>
    )
}


export default ProfilePage
