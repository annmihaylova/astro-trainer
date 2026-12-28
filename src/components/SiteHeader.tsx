import { useLocation } from 'react-router'

import AccountMenu from './AccountMenu'
import SectionLinks from './SectionLinks'
import SiteBrand from './SiteBrand'
import './SiteHeader.css'


// На телефоне строка с аккаунтом нужна только здесь.
const PAGES_WITH_ACCOUNT = ['/', '/profile']


function SiteHeader() {
    const { pathname } = useLocation()

    return (
        <header
            className={
                PAGES_WITH_ACCOUNT.includes(pathname)
                    ? 'site-header'
                    : 'site-header site-header--tabs-only'
            }
        >
            <div className="top-bar">
                <SiteBrand />

                <SectionLinks />

                <AccountMenu />
            </div>
        </header>
    )
}


export default SiteHeader
