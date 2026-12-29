import { constellationLabel } from '../../data/constellationNames'
import { constellationName } from '../../data/constellations'
import homeSky from '../../data/homeSky.json'
import { messierObjects } from '../../data/messierObjects'
import type { MessierObject } from '../../data/messierObjects'
import { mainStars, stars } from '../../data/stars'
import type { Star } from '../../data/stars'
import { parseAngle } from '../../features/skycharts/parseAngle'
import type { Language } from '../../i18n/language'
import { starName } from '../../i18n/localizedData'
import { getMessierProgressKey } from '../../progress/messierProgress'
import { getAssetUrl } from '../../progress/progressSync'


// Объект Мессье или звезда — всё, что нужно картинке и окну.
export type SkyObject = {
    id: string
    // подпись под картинкой
    name: string
    // заголовок окна
    title: string
    // снимок; у звезды его нет, показываем место на небе
    photo: string | null
    raDeg: number
    decDeg: number
    rightAscension: string
    declination: string
    constellation: string
    magnitude: number | null
    mapImage: string
}

// α и δ в градусах, звёздная величина
const starPlaces =
    homeSky as unknown as Record<string, [number, number, number]>

const messierById = new Map(
    messierObjects.map((object) => [
        getMessierProgressKey(object.number),
        object,
    ]),
)
const starsById = new Map(stars.map((star) => [star.id, star]))

export const messierIds = [...messierById.keys()]
export const starIds = {
    main: mainStars.map(({ id }) => id),
    all: stars.map(({ id }) => id),
}


function twoDigits(value: number): string {
    return String(value).padStart(2, '0')
}

function formatHours(raDeg: number): string {
    const minutes = Math.round(raDeg / 15 * 60) % (24 * 60)

    return `${twoDigits(Math.floor(minutes / 60))}h `
        + `${twoDigits(minutes % 60)}m`
}

function formatDegrees(decDeg: number): string {
    const minutes = Math.round(Math.abs(decDeg) * 60)

    return `${decDeg < 0 ? '−' : '+'}${twoDigits(Math.floor(minutes / 60))}° `
        + `${twoDigits(minutes % 60)}′`
}


function describeMessier(
    id: string,
    object: MessierObject,
    language: Language,
): SkyObject {
    return {
        id,
        name: `M${object.number}`,
        title: object.title,
        photo: object.objectImage ? getAssetUrl(object.objectImage) : null,
        raDeg: parseAngle(object.rightAscension) * 15,
        decDeg: parseAngle(object.declination),
        rightAscension: object.rightAscension,
        declination: object.declination.replace('-', '−'),
        constellation: constellationLabel(object.constellation, language),
        magnitude: null,
        mapImage: getAssetUrl(object.positionImage ?? ''),
    }
}

function describeStar(star: Star, language: Language): SkyObject {
    const [raDeg, decDeg, magnitude] = starPlaces[star.id]
    const name = starName(star, language)

    return {
        id: star.id,
        name,
        title: `${name}, ${star.designation}`,
        photo: null,
        raDeg,
        decDeg,
        rightAscension: formatHours(raDeg),
        declination: formatDegrees(decDeg),
        constellation: constellationName(
            star.designation.split(' ').at(-1) ?? '',
            language,
        ),
        magnitude,
        mapImage: getAssetUrl(star.image),
    }
}


export function getSkyObject(id: string, language: Language): SkyObject | null {
    const object = messierById.get(id)
    const star = starsById.get(id)

    if (object) {
        return describeMessier(id, object, language)
    }

    return star && starPlaces[id] ? describeStar(star, language) : null
}
