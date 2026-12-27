import { vectorFromRaDec } from '../skycharts/math'
import type { Vector3 } from '../skycharts/math'
import { loadMilkyWay } from '../skycharts/pdf/loadMilkyWay'
import type { MilkyWayMap } from '../skycharts/pdf/milkyWay'


export type SkyStar = {
    place: Vector3
    magnitude: number
    // показатель цвета B−V: −0.3 голубая, 1.8 красная
    color: number
}

export type SkyData = {
    // от слабых к ярким
    stars: readonly SkyStar[]
    lines: readonly (readonly Vector3[])[]
    // латинские названия созвездий и место для подписи
    names: readonly { name: string, place: Vector3 }[]
    milkyWay: MilkyWayMap
}


// Файл готовит scripts/build-sky-map.py.
const SKY_MAP_URL = '/skycharts/sky-map.json'


async function loadAll(): Promise<SkyData> {
    const [response, milkyWay] = await Promise.all([
        fetch(SKY_MAP_URL),
        loadMilkyWay(),
    ])

    if (!response.ok) {
        throw new Error(`${SKY_MAP_URL}: ${response.status}`)
    }

    const file = await response.json() as {
        stars: number[]
        lines: number[][]
        names: [string, number, number][]
    }
    const stars: SkyStar[] = []

    for (let index = 0; index < file.stars.length; index += 4) {
        const [ra, dec, magnitude, color] =
            file.stars.slice(index, index + 4)

        stars.push({
            place: vectorFromRaDec(ra / 100, dec / 100),
            magnitude: magnitude / 100,
            color: color / 100,
        })
    }

    return {
        stars,
        lines: file.lines.map((line) => (
            Array.from({ length: line.length / 2 }, (_, index) => (
                vectorFromRaDec(
                    line[index * 2] / 100,
                    line[index * 2 + 1] / 100,
                )
            ))
        )),
        names: file.names.map(([name, ra, dec]) => ({
            name,
            place: vectorFromRaDec(ra / 100, dec / 100),
        })),
        milkyWay,
    }
}


let dataPromise: Promise<SkyData> | null = null

// Данные общие для всех карточек и загружаются один раз.
export function loadSkyData(): Promise<SkyData> {
    dataPromise ??= loadAll().catch((error: unknown) => {
        // Чтобы следующая карточка попробовала ещё раз.
        dataPromise = null
        throw error
    })

    return dataPromise
}
