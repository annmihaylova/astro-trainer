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
            'Не удалось загрузить прогресс '
            + 'с сервера.',
        signInRequired:
            'Необходимо войти '
            + 'в аккаунт.',
        checkInbox:
            '. Проверьте почту, '
            + 'в том числе папку «Спам».',
        linkFailed:
            'Не удалось создать '
            + 'ссылку подтверждения.',
        kicker: 'Личный кабинет',
        login: 'Логин',
        email: 'Электронная почта',
        emailConfirmation: 'Подтверждение почты',
        verified: 'Подтверждена',
        notVerified: 'Пока не подтверждена',
        sendingLink: 'Создаём ссылку...',
        resendLink: 'Отправить ссылку ещё раз',
        registrationDate: 'Дата регистрации',
        progress: 'Прогресс',
        loadingProgress: 'Загружаем прогресс с сервера…',
        retry: 'Попробовать снова',
        messier: 'Объекты Мессье',
        mainStars: 'Основные звёзды',
        allStars: 'Вся колода звёзд',
        totalStars: 'Всего звёзд',
        blitz: 'Формулы блица',
        totalCards: 'Всего карточек',
    },
    en: {
        loadFailed:
            'Could not load progress '
            + 'from the server.',
        signInRequired:
            'Please sign in '
            + 'to your account.',
        checkInbox:
            '. Check your inbox, '
            + 'including the spam folder.',
        linkFailed:
            'Could not create '
            + 'a confirmation link.',
        kicker: 'Profile',
        login: 'Username',
        email: 'Email',
        emailConfirmation: 'Email confirmation',
        verified: 'Confirmed',
        notVerified: 'Not confirmed yet',
        sendingLink: 'Creating link...',
        resendLink: 'Send the link again',
        registrationDate: 'Registered on',
        progress: 'Progress',
        loadingProgress: 'Loading progress from the server…',
        retry: 'Try again',
        messier: 'Messier objects',
        mainStars: 'Main stars',
        allStars: 'Full star deck',
        totalStars: 'Total stars',
        blitz: 'Blitz formulas',
        totalCards: 'Total cards',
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
            const responseMessage =
                await requestVerificationEmail()

            setVerificationMessage(
                responseMessage
                + t.checkInbox,
            )
        } catch (error) {
            setVerificationError(true)

            if (error instanceof ApiError) {
                setVerificationMessage(
                    error.message,
                )
            } else {
                setVerificationMessage(
                    t.linkFailed,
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
                    <p className="profile-kicker">
                        {t.kicker}
                    </p>

                    <h1>
                        {user.first_name}{' '}
                        {user.last_name}
                    </h1>
                </div>

                <dl className="profile-details">
                    <div>
                        <dt>{t.login}</dt>
                        <dd>@{user.login}</dd>
                    </div>

                    <div>
                        <dt>
                            {t.email}
                        </dt>
                        <dd>{user.email}</dd>
                    </div>

                    <div>
                        <dt>
                            {t.emailConfirmation}
                        </dt>

                        <dd>
                            <span
                                className={
                                    user.email_verified
                                        ? (
                                            'profile-email-status '
                                            + 'profile-email-status--verified'
                                        )
                                        : (
                                            'profile-email-status '
                                            + 'profile-email-status--pending'
                                        )
                                }
                            >
                                {user.email_verified
                                    ? t.verified
                                    : t.notVerified}
                            </span>

                            {!user.email_verified ? (
                                <div className="profile-email-actions">
                                    <button
                                        className="profile-email-button"
                                        disabled={
                                            isSendingVerification
                                        }
                                        onClick={
                                            handleSendVerification
                                        }
                                        type="button"
                                    >
                                        {isSendingVerification
                                            ? t.sendingLink
                                            : t.resendLink}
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

                <section className="profile-progress">
                    <div className="profile-progress-heading">
                        <h2>{t.progress}</h2>
                    </div>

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

                            <div className="profile-progress-stars-grid">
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
                                    totalLabel={t.totalStars}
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
                                    totalLabel={t.totalStars}
                                />
                            </div>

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
                                totalLabel={t.totalCards}
                            />
                        </div>
                    )}

                    {/* Загружается сама: её ошибка
                        не мешает остальным карточкам. */}
                    <SkyChartHistoryCard />
                </section>
            </section>
        </main>
    )
}


export default ProfilePage
