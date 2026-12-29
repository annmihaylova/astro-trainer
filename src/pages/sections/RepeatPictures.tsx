import { useState } from 'react'

import { useLanguage } from '../../i18n/language'
import { defineText, useText } from '../../i18n/text'
import type { RepeatItem, RepeatList } from './repeat'
import { getSkyObject } from './skyObjects'
import type { SkyObject } from './skyObjects'
import SkyObjectDialog from './SkyObjectDialog'
import SkySpot from './SkySpot'


export const PICTURES_COUNT = 8

const text = defineText({
    ru: { repeat: 'Повторить', start: 'Начать с этих' },
    en: { repeat: 'Review', start: 'Start with these' },
})


/*
 * Что повторить из колоды — картинками. Пока прогресс не пришёл,
 * места под картинки уже заняты.
 */
function RepeatPictures({ list }: { list: RepeatList | null }) {
    const t = useText(text)
    const language = useLanguage()
    const [opened, setOpened] = useState<{
        object: SkyObject
        item: RepeatItem
    } | null>(null)

    return (
        <>
            <h3 className="section-label">
                {list ? list.isNew ? t.start : t.repeat : '\u00a0'}
            </h3>

            <ul aria-busy={!list} className="repeat-pictures">
                {list ? list.items.map((item) => {
                    const object = getSkyObject(item.id, language)

                    return object ? (
                        <li key={item.id}>
                            <button
                                onClick={() => setOpened({ object, item })}
                                type="button"
                            >
                                {object.photo ? (
                                    <img
                                        alt=""
                                        decoding="async"
                                        loading="lazy"
                                        src={object.photo}
                                    />
                                ) : (
                                    <span
                                        aria-hidden="true"
                                        className="sky-spot"
                                        data-scheme="dark"
                                    >
                                        <SkySpot
                                            alt=""
                                            decDeg={object.decDeg}
                                            fallbackImage={object.mapImage}
                                            fieldDeg={38}
                                            raDeg={object.raDeg}
                                            size={240}
                                        />
                                    </span>
                                )}

                                <span>{object.name}</span>
                            </button>
                        </li>
                    ) : null
                }) : Array.from({ length: PICTURES_COUNT }, (_, index) => (
                    <li aria-hidden="true" key={index}>
                        <span className="repeat-placeholder" />
                    </li>
                ))}
            </ul>

            {opened ? (
                <SkyObjectDialog
                    item={opened.item}
                    object={opened.object}
                    onClose={() => setOpened(null)}
                />
            ) : null}
        </>
    )
}


export default RepeatPictures
