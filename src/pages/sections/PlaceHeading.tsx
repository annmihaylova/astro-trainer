import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'

import { useText } from '../../i18n/text'
import { usePageTransition } from '../../pageTransition'
import type { PlaceProgress } from '../../progress/placeProgress'
import { sectionText, siteSections } from '../../siteSections'
import type { PlaceKey } from '../../siteSections'


const placePaths = new Map(
    siteSections.flatMap(({ places }) => (
        places.map(({ key, path }) => [key, path] as const)
    )),
)


/*
 * Заголовок занятия — ссылка на него. Черта под ним заполнена
 * настолько, насколько занятие освоено.
 */
function PlaceHeading({
    place,
    isTracked = false,
    progress,
}: {
    place: PlaceKey
    // освоение считается; пока оно не пришло, черта пустая
    isTracked?: boolean
    progress?: PlaceProgress
}) {
    const names = useText(sectionText)
    const openPage = usePageTransition()
    const path = placePaths.get(place) ?? '/'

    return (
        <h2
            className={isTracked
                ? 'place-heading place-heading--tracked'
                : 'place-heading'}
        >
            <Link
                onClick={(event) => openPage(event, path, 'forward')}
                to={path}
            >
                <span>{names.places[place]}</span>

                {progress ? <small>{progress.label}</small> : null}

                <ArrowRight aria-hidden="true" size={18} />
            </Link>

            {isTracked ? (
                <span
                    aria-hidden="true"
                    className={place === 'skycharts'
                        // средний результат, а не выученное
                        ? 'progress-rule progress-rule--average'
                        : 'progress-rule'}
                >
                    <span
                        style={{ width: `${(progress?.share ?? 0) * 100}%` }}
                    />
                </span>
            ) : null}
        </h2>
    )
}


export default PlaceHeading
