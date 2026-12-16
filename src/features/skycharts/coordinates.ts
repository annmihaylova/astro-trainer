import { messierObjects } from '../../data/messierObjects'

// Разбор координат из колоды Мессье: «05h 34m 31.94s», «+22° 00′ 52.2″».

export function parseRightAscensionDeg(value: string) {
    const match = value.match(
        /(\d+(?:\.\d+)?)\s*h\s*(\d+(?:\.\d+)?)\s*m\s*(\d+(?:\.\d+)?)\s*s/i,
    )

    if (!match) {
        return null
    }

    const [, hours, minutes, seconds] = match

    return 15 * (
        Number(hours)
        + Number(minutes) / 60
        + Number(seconds) / 3600
    )
}

export function parseDeclinationDeg(value: string) {
    const match = value.trim().match(
        /^([+-])\s*(\d+(?:\.\d+)?)\s*[°º]\s*(\d+(?:\.\d+)?)\s*[′']\s*(\d+(?:\.\d+)?)\s*[″"]?$/u,
    )

    if (!match) {
        return null
    }

    const [, sign, degrees, minutes, seconds] = match
    const absolute = (
        Number(degrees)
        + Number(minutes) / 60
        + Number(seconds) / 3600
    )

    return sign === '-' ? -absolute : absolute
}

export function messierCoordinates(number: number) {
    const object = messierObjects.find(
        (currentObject) => currentObject.number === number,
    )

    if (!object) {
        return null
    }

    const raDeg = parseRightAscensionDeg(object.rightAscension)
    const decDeg = parseDeclinationDeg(object.declination)

    if (raDeg === null || decDeg === null) {
        return null
    }

    return {
        raDeg,
        decDeg,
    }
}
