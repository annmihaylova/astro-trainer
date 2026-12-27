import { Orbit } from 'lucide-react'
import {
    Link,
    useLocation,
} from 'react-router'

import { usePageTransition } from '../pageTransition'
import AccountMenu from './AccountMenu'
import SectionLinks from './SectionLinks'
import './SiteHeader.css'


// На телефоне строка с аккаунтом нужна только здесь.
const PAGES_WITH_ACCOUNT = ['/', '/profile']


function SiteHeader() {
    const { pathname } = useLocation()
    const openPage = usePageTransition()

    return (
        <header
            className={
                PAGES_WITH_ACCOUNT.includes(pathname)
                    ? 'site-header'
                    : 'site-header site-header--tabs-only'
            }
        >
            <div className="site-header-inner">
                <Link
                    className="site-brand"
                    onClick={(event) => openPage(event, '/', 'back')}
                    to="/"
                >
                    <Orbit
                        aria-hidden="true"
                        className="site-brand-mark"
                        size={20}
                        strokeWidth={1.75}
                    />

                    <span>Astro Trainer</span>
                </Link>

                <SectionLinks />

                <AccountMenu />
            </div>
        </header>
    )
}


export default SiteHeader
