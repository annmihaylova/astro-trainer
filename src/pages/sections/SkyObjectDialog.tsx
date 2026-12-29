import Dialog from '../../components/Dialog'
import { useLanguage } from '../../i18n/language'
import { defineText, LOCALES, useText } from '../../i18n/text'
import { REQUIRED_STREAK } from '../../progress/spacedRepetition'
import type { RepeatItem } from './repeat'
import type { SkyObject } from './skyObjects'
import SkySpot from './SkySpot'


const text = defineText({
    ru: {
        photo: (title: string) => `Снимок ${title}`,
        map: (title: string) => `${title} на карте неба`,
        constellation: 'Созвездие',
        magnitude: 'Величина',
        streak: 'Серия',
        streakValue: (streak: number) => `${streak} из ${REQUIRED_STREAK}`,
        wrongAnswers: 'Ошибки',
    },
    en: {
        photo: (title: string) => `Photo of ${title}`,
        map: (title: string) => `${title} on the sky map`,
        constellation: 'Constellation',
        magnitude: 'Magnitude',
        streak: 'Streak',
        streakValue: (streak: number) => `${streak} of ${REQUIRED_STREAK}`,
        wrongAnswers: 'Mistakes',
    },
})


// Объект крупно: снимок, место на небе и что о нём нужно помнить.
function SkyObjectDialog({
    object,
    item,
    onClose,
}: {
    object: SkyObject
    item: RepeatItem
    onClose: () => void
}) {
    const t = useText(text)
    const language = useLanguage()
    const facts: [string, string][] = [
        [t.constellation, object.constellation],
        ['α', object.rightAscension],
        ['δ', object.declination],
        ...(object.magnitude === null ? [] : [[
            t.magnitude,
            object.magnitude
                .toLocaleString(LOCALES[language], {
                    minimumFractionDigits: 1,
                })
                .replace('-', '−'),
        ] satisfies [string, string]]),
        [t.streak, t.streakValue(Math.min(item.streak, REQUIRED_STREAK))],
        [t.wrongAnswers, String(item.wrongAnswers)],
    ]

    return (
        <Dialog onClose={onClose} title={object.title}>
            <div className="sky-object">
                <div
                    className={object.photo
                        ? 'sky-object-pictures'
                        : 'sky-object-pictures sky-object-pictures--wide'}
                >
                    {object.photo ? (
                        <img alt={t.photo(object.name)} src={object.photo} />
                    ) : null}

                    <div className="sky-spot" data-scheme="dark">
                        <SkySpot
                            alt={t.map(object.name)}
                            decDeg={object.decDeg}
                            fallbackImage={object.mapImage}
                            fieldDeg={50}
                            hasNames
                            raDeg={object.raDeg}
                            size={480}
                        />
                    </div>
                </div>

                <dl>
                    {facts.map(([name, value]) => (
                        <div key={name}>
                            <dt>{name}</dt>
                            <dd>{value}</dd>
                        </div>
                    ))}
                </dl>
            </div>
        </Dialog>
    )
}


export default SkyObjectDialog
