import type { CSSProperties } from 'react'
import { Link, useLocation } from 'react-router'

import { useText } from '../i18n/text'
import { usePageTransition } from '../pageTransition'
import { usePlaceProgress } from '../progress/placeProgress'
import { findPlace, sectionText, siteSections } from '../siteSections'
import type { SectionKey } from '../siteSections'
import './PlaceLinks.css'


/*
 * Занятия открытого раздела в верхней строке. Подложка каждого
 * заполнена настолько, насколько оно освоено.
 */
function PlaceLinks({ section }: { section: SectionKey }) {
    const t = useText(sectionText)
    const { pathname } = useLocation()
    const openPage = usePageTransition()
    const progress = usePlaceProgress()
    const places = siteSections.find(({ key }) => key === section)?.places
        ?? []
    const current = findPlace(places, pathname)

    if (places.length === 0) {
        return null
    }

    return (
        <nav
            aria-label={t.sections[section]}
            className="place-links"
            key={section}
        >
            {places.map((place) => {
                const mastered = progress[place.key]

                return (
                    <Link
                        aria-current={place === current ? 'page' : undefined}
                        className="place-link"
                        data-mastered={mastered ? '' : undefined}
                        key={place.key}
                        onClick={(event) => openPage(event, place.path)}
                        style={{
                            '--mastered': mastered?.share ?? 0,
                        } as CSSProperties}
                        title={mastered
                            ? `${t.places[place.key]}: ${mastered.label}`
                            : t.places[place.key]}
                        to={place.path}
                    >
                        {t.shortPlaces[place.key] ?? t.places[place.key]}

                        {mastered ? (
                            <span className="visually-hidden">
                                {mastered.label}
                            </span>
                        ) : null}
                    </Link>
                )
            })}
        </nav>
    )
}


export default PlaceLinks
