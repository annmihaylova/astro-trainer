import LanguageSwitch from '../../components/LanguageSwitch'


/*
 * На страницах входа нет шапки сайта,
 * поэтому язык переключается в углу карточки.
 */
function AuthLanguageSwitch() {
    return (
        <div className="auth-language">
            <LanguageSwitch />
        </div>
    )
}


export default AuthLanguageSwitch
