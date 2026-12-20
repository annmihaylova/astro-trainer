import { Languages } from 'lucide-react'

import { useLanguage } from '../../i18n/language'


/*
 * Решения праков и шпаргалка пока есть только
 * на русском. В английской версии об этом
 * предупреждает строка над содержимым.
 */
function RussianOnlyNote() {
    const language = useLanguage()

    if (language !== 'en') {
        return null
    }

    return (
        <p className="practice-language-note">
            <Languages
                aria-hidden="true"
                size={16}
                strokeWidth={1.75}
            />
            Problem summaries, solutions and the cheat sheet
            are available in Russian only for now.
        </p>
    )
}


export default RussianOnlyNote
