import { useEffect, useState } from 'react'

import { constellationIau } from '../../data/constellations'
import {
    interpolateBoundaryRing,
    loadConstellationBoundaries,
    normalizeConstellationId,
} from '../skycharts/constellationBoundaries'
import type { ConstellationBoundary } from '../skycharts/constellationBoundaries'
import {
    addVectors,
    crossProduct,
    normalizeVector,
    vectorFromRaDec,
} from '../skycharts/math'
import type { Point2, Vector3 } from '../skycharts/math'
import { createProjection } from './camera'
import { loadSkyData } from './skyData'
import type { SkyData } from './skyData'


/*
 * Область одного созвездия на небе. Точки границ и места для
 * названия считаются один раз, при движении карты они только
 * проецируются.
 */
export type RegionPart = {
    rings: readonly (readonly Vector3[])[]
    contains: (place: Vector3) => boolean
    // места для названия, от просторных к тесным
    spots: readonly Vector3[]
}

export type ConstellationRegion = {
    latinName: string
    // у Змеи две части
    parts: readonly RegionPart[]
    lines: ReadonlySet<readonly Vector3[]>
}


const SPOT_GRID = 18


function distanceToSegment(point: Point2, start: Point2, end: Point2) {
    const dx = end.x - start.x
    const dy = end.y - start.y
    const share = Math.max(0, Math.min(1, (
        (point.x - start.x) * dx + (point.y - start.y) * dy
    ) / (dx * dx + dy * dy || 1)))

    return Math.hypot(
        point.x - start.x - share * dx,
        point.y - start.y - share * dy,
    )
}

function distanceToPath(point: Point2, path: readonly Point2[]) {
    let distance = Infinity

    for (let index = 1; index < path.length; index += 1) {
        distance = Math.min(
            distance,
            distanceToSegment(point, path[index - 1], path[index]),
        )
    }

    return distance
}

function isInsideRings(point: Point2, rings: readonly (readonly Point2[])[]) {
    let isInside = false

    for (const ring of rings) {
        for (let index = 0; index < ring.length; index += 1) {
            const start = ring[index]
            const end = ring[(index + 1) % ring.length]

            if (
                (start.y > point.y) !== (end.y > point.y)
                && point.x < start.x + (point.y - start.y)
                    * (end.x - start.x) / (end.y - start.y)
            ) {
                isInside = !isInside
            }
        }
    }

    return isInside
}

/*
 * Плоская карта вокруг середины области: на ней обычная геометрия
 * работает и у полюса, и на стыке 24ʰ и 0ʰ.
 */
function createPlane(places: readonly Vector3[]) {
    const center = normalizeVector(places.reduce(addVectors))
    const side = Math.abs(center.z) > 0.9
        ? { x: 1, y: 0, z: 0 }
        : { x: 0, y: 0, z: 1 }

    return createProjection({
        center,
        up: normalizeVector(crossProduct(crossProduct(center, side), center)),
        fieldDeg: 90,
    }, { width: 1, height: 1 })
}

function createPart(
    rings: readonly (readonly Vector3[])[],
    lines: SkyData['lines'],
): RegionPart {
    const plane = createPlane(rings[0])
    const flatRings = rings.map((ring) => ring.map(plane.projectAnywhere))
    const borders = flatRings.map((ring) => [...ring, ring[0]])
    const figure = lines.flatMap((line) => (
        line.every((place) => plane.project(place) !== null)
            ? [line.map(plane.projectAnywhere)]
            : []
    ))
    const xs = flatRings[0].map(({ x }) => x)
    const ys = flatRings[0].map(({ y }) => y)
    const left = Math.min(...xs)
    const top = Math.min(...ys)
    const width = Math.max(...xs) - left
    const height = Math.max(...ys) - top
    const step = Math.max(width, height) / SPOT_GRID
    const spots: { place: Vector3, room: number }[] = []

    for (let x = left + step / 2; x < left + width; x += step) {
        for (let y = top + step / 2; y < top + height; y += step) {
            const point = { x, y }

            if (!isInsideRings(point, flatRings)) {
                continue
            }

            const toBorder = Math.min(
                ...borders.map((ring) => distanceToPath(point, ring)),
            )
            const toFigure = Math.min(
                ...figure.map((line) => distanceToPath(point, line)),
            )

            spots.push({
                place: plane.unproject(x, y),
                // название не ложится на линии, если есть другое место
                room: toBorder + 1.5 * Math.min(toFigure, 2.5 * step),
            })
        }
    }

    return {
        rings,
        contains: (place) => isInsideRings(
            plane.projectAnywhere(place),
            flatRings,
        ),
        spots: spots
            .sort((first, second) => second.room - first.room)
            .map(({ place }) => place),
    }
}


// Линия принадлежит созвездию, если лежит в нём большей частью.
function belongsTo(line: readonly Vector3[], parts: readonly RegionPart[]) {
    const middles = line.slice(1).map((place, index) => (
        normalizeVector(addVectors(line[index], place))
    ))
    const places = [...line, ...middles]
    const inside = places.filter((place) => (
        parts.some(({ contains }) => contains(place))
    ))

    return inside.length * 2 > places.length
}

function createRegion(
    latinName: string,
    boundaries: readonly ConstellationBoundary[],
    data: SkyData,
): ConstellationRegion {
    const id = normalizeConstellationId(constellationIau(latinName) ?? '')
    const parts = boundaries
        .filter(({ iau }) => iau === id)
        .flatMap(({ polygons }) => polygons)
        .map((polygon) => createPart(
            polygon.map((ring) => (
                interpolateBoundaryRing(ring).map(
                    ({ raDeg, decDeg }) => vectorFromRaDec(raDeg, decDeg),
                )
            )),
            data.lines,
        ))

    if (parts.length === 0) {
        throw new Error(`Нет границ созвездия ${latinName}`)
    }

    return {
        latinName,
        parts,
        lines: new Set(data.lines.filter((line) => belongsTo(line, parts))),
    }
}


let boundariesPromise:
    Promise<readonly ConstellationBoundary[]> | null = null

function loadBoundaries() {
    boundariesPromise ??= loadConstellationBoundaries(
        new AbortController().signal,
    ).catch((error: unknown) => {
        // Чтобы следующая карточка попробовала ещё раз.
        boundariesPromise = null
        throw error
    })

    return boundariesPromise
}

const regions = new Map<string, ConstellationRegion>()

async function loadRegion(latinName: string) {
    const [boundaries, data] = await Promise.all([
        loadBoundaries(),
        loadSkyData(),
    ])
    const region = regions.get(latinName)
        ?? createRegion(latinName, boundaries, data)

    regions.set(latinName, region)

    return region
}


// undefined — ещё загружается, null — границ нет.
export function useConstellationRegion(
    latinName: string,
): ConstellationRegion | null | undefined {
    const [loaded, setLoaded] = useState<{
        latinName: string
        region: ConstellationRegion | null
    } | null>(null)

    useEffect(() => {
        let isActive = true

        function finish(region: ConstellationRegion | null) {
            if (isActive) {
                setLoaded({ latinName, region })
            }
        }

        loadRegion(latinName).then(finish).catch(() => finish(null))

        return () => {
            isActive = false
        }
    }, [latinName])

    return regions.get(latinName)
        ?? (loaded?.latinName === latinName ? loaded.region : undefined)
}
