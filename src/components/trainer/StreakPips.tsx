import { defineText, useText } from '../../i18n/text'
import { REQUIRED_STREAK } from '../../progress/spacedRepetition'


const text = defineText({
    ru: {
        streak: (streak: number) =>
            `Серия ${streak} из ${REQUIRED_STREAK}`,
        check: 'Проверка выученного',
    },
    en: {
        streak: (streak: number) =>
            `Streak ${streak} of ${REQUIRED_STREAK}`,
        check: 'Checking a learned card',
    },
})


/*
 * Серия карточки: восемь точек, как звёзды
 * на карте главной. Показывается только вместе
 * с ответом, до него она была бы подсказкой.
 */
function StreakPips({
    streak,
    isCheck,
}: {
    streak: number
    isCheck: boolean
}) {
    const t = useText(text)
    const label = isCheck ? t.check : t.streak(streak)

    return (
        <p className="streak">
            <span className={isCheck ? 'streak-check' : 'visually-hidden'}>{label}</span>

            <span
                aria-hidden="true"
                className="streak-pips"
            >
                {Array.from({ length: REQUIRED_STREAK }, (_, index) => (
                    <i
                        className={index < streak ? 'is-lit' : ''}
                        key={index}
                    />
                ))}
            </span>
        </p>
    )
}


export default StreakPips
