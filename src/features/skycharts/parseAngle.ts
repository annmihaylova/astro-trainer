// «05h 34m 31.9s» или «−26° 31′ 31.9″» → часы или градусы.
export function parseAngle(value: string): number {
    const [first, minutes, seconds] =
        (value.match(/\d+(?:\.\d+)?/g) ?? []).map(Number)
    const size =
        (first ?? 0) + (minutes ?? 0) / 60 + (seconds ?? 0) / 3600

    return /^\s*[-−]/.test(value) ? -size : size
}
