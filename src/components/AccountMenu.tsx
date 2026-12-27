import {
    useEffect,
    useRef,
    useState,
} from 'react'
import {
    Link,
    useNavigate,
} from 'react-router'

import { useAuth } from '../auth/useAuth'
import { defineText, useText } from '../i18n/text'
import { usePageTransition } from '../pageTransition'
import { setTheme, useTheme } from '../theme'
import Glide from './Glide'
import LanguageSwitch from './LanguageSwitch'
import './AccountMenu.css'


const text = defineText({
    ru: {
        openMenu: 'Открыть меню профиля',
        profile: 'Профиль',
        logout: 'Выйти',
        language: 'Язык',
        theme: 'Тема',
        dark: 'Ночь',
        light: 'День',
    },
    en: {
        openMenu: 'Open profile menu',
        profile: 'Profile',
        logout: 'Sign out',
        language: 'Language',
        theme: 'Theme',
        dark: 'Night',
        light: 'Day',
    },
})


function getFirstCharacter(
    value: string,
): string {
    return Array.from(
        value.trim(),
    )[0] ?? ''
}


function AccountMenu() {
    const {
        user,
        logout,
    } = useAuth()

    const t = useText(text)
    const theme = useTheme()

    const navigate = useNavigate()
    const openPage = usePageTransition()

    const [isOpen, setIsOpen] =
        useState(false)

    const menuRef =
        useRef<HTMLDivElement>(null)


    useEffect(() => {
        if (!isOpen) {
            return
        }

        function handlePointerDown(
            event: MouseEvent,
        ) {
            const menuElement =
                menuRef.current

            if (
                menuElement
                && event.target instanceof Node
                && !menuElement.contains(event.target)
            ) {
                setIsOpen(false)
            }
        }


        function handleKeyDown(
            event: KeyboardEvent,
        ) {
            if (event.key === 'Escape') {
                setIsOpen(false)
                menuRef.current?.querySelector('button')?.focus()
            }
        }


        document.addEventListener(
            'mousedown',
            handlePointerDown,
        )

        document.addEventListener(
            'keydown',
            handleKeyDown,
        )


        return () => {
            document.removeEventListener(
                'mousedown',
                handlePointerDown,
            )

            document.removeEventListener(
                'keydown',
                handleKeyDown,
            )
        }
    }, [isOpen])


    if (!user) {
        return null
    }


    const initials = (
        getFirstCharacter(user.first_name)
        + getFirstCharacter(user.last_name)
    ).toLocaleUpperCase()


    function handleLogout() {
        setIsOpen(false)
        logout()

        navigate(
            '/login',
            {
                replace: true,
            },
        )
    }


    return (
        <div
            className="account-menu"
            onBlur={(event) => {
                if (
                    event.relatedTarget
                    && !event.currentTarget.contains(event.relatedTarget)
                ) {
                    setIsOpen(false)
                }
            }}
            ref={menuRef}
        >
            <button
                aria-expanded={isOpen}
                aria-label={t.openMenu}
                className="account-menu-trigger"
                onClick={() =>
                    setIsOpen(
                        (previousValue) =>
                            !previousValue,
                    )
                }
                type="button"
            >
                <span
                    aria-hidden="true"
                    className="account-menu-avatar"
                >
                    {initials}
                </span>
            </button>


            {isOpen ? (
                <div
                    className="account-menu-dropdown"
                >
                    <div className="account-menu-user">
                        <span className="account-menu-user-name">
                            {user.first_name}{' '}
                            {user.last_name}
                        </span>

                        <span className="account-menu-login">
                            @{user.login}
                        </span>
                    </div>


                    <div className="account-menu-divider" />


                    <Link
                        className="account-menu-item"
                        onClick={(event) => {
                            openPage(event, '/profile')
                            setIsOpen(false)
                        }}
                        to="/profile"
                    >
                        {t.profile}
                    </Link>


                    <div className="account-menu-setting">
                        <span>{t.language}</span>
                        <LanguageSwitch />
                    </div>

                    <div className="account-menu-setting">
                        <span>{t.theme}</span>

                        <Glide
                            aria-label={t.theme}
                            className="segmented"
                            role="group"
                        >
                            <button
                                aria-pressed={theme === 'dark'}
                                onClick={() => setTheme('dark')}
                                type="button"
                            >
                                {t.dark}
                            </button>

                            <button
                                aria-pressed={theme === 'light'}
                                onClick={() => setTheme('light')}
                                type="button"
                            >
                                {t.light}
                            </button>
                        </Glide>
                    </div>

                    <div className="account-menu-divider" />

                    <button
                        className="
                            account-menu-item
                            account-menu-item--logout
                        "
                        onClick={handleLogout}
                        type="button"
                    >
                        {t.logout}
                    </button>
                </div>
            ) : null}
        </div>
    )
}


export default AccountMenu