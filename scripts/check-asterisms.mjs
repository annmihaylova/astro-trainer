/*
 * Проверяет правила зачёта созвездий на известных рисунках.
 * Запуск: npm run check:asterisms
 *
 * Звёзды заданы номерами HIP. Если меняете пороги в
 * asterismStructure.ts или evaluateSkyChart.ts, прогоните этот список.
 */
import fs from 'node:fs'
import { createServer } from 'vite'

const server = await createServer({
    appType: 'custom',
    configFile: false,
    logLevel: 'error',
    optimizeDeps: { noDiscovery: true },
    server: { middlewareMode: true, hmr: false, ws: false },
})
const load = (file) => server.ssrLoadModule('/src/features/skycharts/' + file)
const readJson = (file) => JSON.parse(
    fs.readFileSync('public/skycharts/' + file, 'utf-8'),
)

const { evaluateSkyChart, buildSkyChartLineId } = await load('evaluateSkyChart.ts')
const {
    bindStellariumReferenceToCatalog,
    parseStellariumWesternReference,
} = await load('stellariumReference.ts')
const { dotProduct, vectorFromRaDec } = await load('math.ts')

const reference = bindStellariumReferenceToCatalog(
    readJson('stars.json'),
    parseStellariumWesternReference(readJson('stellarium-modern.json')),
)
const stars = reference.catalog
    .filter((star) => star.magnitude <= 6.5 || star.isAsterismVertex)
    .map((star) => ({
        ...star,
        x: 0,
        y: 0,
        radius: 1,
        angularDistanceDeg: 0,
        altitudeDeg: null,
        azimuthDeg: null,
    }))
const starByHip = new Map(
    stars.filter((star) => star.hip).map((star) => [star.hip, star]),
)

function starId(hip) {
    const star = starByHip.get(hip)

    if (!star) {
        throw new Error(`Нет звезды HIP ${hip}`)
    }

    return star.id
}

function chainLines(chains) {
    const lines = new Map()

    for (const chain of chains) {
        for (let index = 1; index < chain.length; index += 1) {
            const startStarId = chain[index - 1]
            const endStarId = chain[index]
            const id = buildSkyChartLineId(startStarId, endStarId)
            lines.set(id, { id, startStarId, endStarId })
        }
    }

    return [...lines.values()]
}

const draw = (...chains) => chainLines(chains.map((chain) => chain.map(starId)))
const figure = (iau) => chainLines(
    reference.constellations.find((item) => item.iau === iau).lines,
)
const without = (lines, ...pairs) => lines.filter((line) => !pairs.some(
    (pair) => pair.map(starId).every(
        (id) => id === line.startStarId || id === line.endStarId,
    ),
))

let failures = 0

function check(name, expected, iau, lines, visibleStars = stars) {
    const accepted = evaluateSkyChart(
        visibleStars,
        reference.constellations,
        lines,
    ).correctConstellationIds.has(iau)

    failures += Number(accepted !== expected)
    console.log(
        accepted === expected ? 'ок    ' : 'ОШИБКА',
        accepted ? 'принято  ' : 'отклонено',
        name,
    )
}

const BETELGEUSE = 27989
const BELLATRIX = 25336
const hourglass = draw(
    [BETELGEUSE, 26727, 27366, 24436, 25930, BELLATRIX, BETELGEUSE],
    [26727, 26311, 25930],
)

check('Орион: только «песочные часы»', true, 'Ori', hourglass)
check('Орион: щит соединён в другом порядке', true, 'Ori', [
    ...hourglass,
    ...draw([BELLATRIX, 22549], [22845, 22449, 22797, 23123]),
])

// Щит из любых слабых звёзд рядом: каждая третья, три набора.
const shieldCenter = starByHip.get(22449)
const shieldVector = vectorFromRaDec(shieldCenter.raDeg, shieldCenter.decDeg)
const shieldStars = stars.filter((star) => (
    star.magnitude < 5.6
    && dotProduct(shieldVector, vectorFromRaDec(star.raDeg, star.decDeg))
        > Math.cos(6 * Math.PI / 180)
))

for (const offset of [0, 1, 2]) {
    const chain = shieldStars
        .filter((_, index) => index % 3 === offset)
        .sort((first, second) => second.decDeg - first.decDeg)
        .map((star) => star.id)

    check(`Орион: щит из соседних звёзд, набор ${offset + 1}`, true, 'Ori', [
        ...hourglass,
        ...chainLines([
            chain,
            [starId(BELLATRIX), chain[Math.floor(chain.length / 2)]],
        ]),
    ])
}

check('Орион: лишняя линия через фигуру', false, 'Ori', [
    ...figure('Ori'),
    ...draw([BETELGEUSE, 24436]),
])
check('Орион: линия от щита к Ригелю', false, 'Ori', [
    ...figure('Ori'),
    ...draw([23123, 24436]),
])
check('Лев: лишняя ветка', false, 'Leo', [
    ...figure('Leo'),
    ...draw([57632, 49669]),
])
check('Орион без пояса и ног', false, 'Ori', draw([25930, BELLATRIX, BETELGEUSE, 26727]))
check('Орион без Ригеля', false, 'Ori', draw(
    [BETELGEUSE, 26727, 27366],
    [25930, BELLATRIX, BETELGEUSE],
    [26727, 26311, 25930],
))
check('Кассиопея', true, 'Cas', figure('Cas'))
check('Кассиопея мимо Шедара', false, 'Cas', draw([746, 4427, 6686, 8886]))
check('Кассиопея замкнутым четырёхугольником', false, 'Cas', draw(
    [746, 3179, 6686, 8886],
    [3179, 8886],
    [746, 6686],
))
check('Большая Медведица: один Ковш', true, 'UMa', draw(
    [54061, 53910, 58001, 59774, 54061],
    [59774, 62956, 65378, 67301],
))
check('Ковш: ручка мимо Мицара', false, 'UMa', draw(
    [54061, 53910, 58001, 59774, 54061],
    [59774, 62956, 67301],
))
check('Ковш не замкнут', false, 'UMa', draw([54061, 53910, 58001, 59774, 62956, 65378, 67301]))
check('Пегас без стороны квадрата', false, 'Peg', without(
    figure('Peg'),
    [677, 1067],
    [113963, 1067],
))
check('Лебедь', true, 'Cyg', figure('Cyg'))
check('Лебедь без крыла', false, 'Cyg', without(
    figure('Cyg'),
    [100453, 97165],
    [97165, 95853],
    [95853, 94779],
))
check('Лев', true, 'Leo', figure('Leo'))
check('Лев без Денеболы', false, 'Leo', figure('Leo').filter(
    (line) => ![line.startStarId, line.endStarId].includes(starId(57632)),
))
check('Скорпион без хвоста', false, 'Sco', figure('Sco').slice(
    0,
    Math.floor(figure('Sco').length / 2),
))
check('Орион — не Телец', false, 'Tau', figure('Ori'))

check('Волопас: ромб не замкнут', false, 'Boo', without(figure('Boo'), [72105, 74666]))
check('Дракон из отдельных кусков', false, 'Dra', without(
    figure('Dra'),
    [87585, 94376],
    [89937, 83895],
))
check('Большой Пёс без линии к хвосту', false, 'CMa', without(figure('CMa'), [30122, 33579]))
check('Персей без длинной линии', false, 'Per', without(figure('Per'), [18532, 17358]))

// Вся фигура, кроме одной-трёх важных линий.
for (const [name, iau, ...pairs] of [
    ['Большая Медведица: ручка Ковша оторвана', 'UMa', [62956, 59774]],
    ['Большая Медведица: Ковш не замкнут', 'UMa', [58001, 59774]],
    ['Скорпион разрезан у Антареса', 'Sco', [82396, 81266]],
    ['Дракон без линии в теле', 'Dra', [89937, 83895]],
    ['Пегас: шея оторвана', 'Peg', [113963, 112447]],
    ['Пегас без ноги', 'Peg', [112440, 109176]],
    ['Лебедь: шея оторвана', 'Cyg', [100453, 98110]],
    ['Стрелец: чайник без трёх линий', 'Sgr', [92041, 90496], [92041, 89931], [93506, 92041]],
]) {
    check(name, false, iau, without(figure(iau), ...pairs))
}

// Змея состоит из двух частей, головы и хвоста: нужны обе.
const serpensLines = figure('Ser')
const isHead = (line) => [line.startStarId, line.endStarId].every(
    (id) => stars.find((star) => star.id === id).raDeg < 250,
)
check('Змея', true, 'Ser', serpensLines)
check('Змея: только хвост', false, 'Ser', serpensLines.filter((line) => !isHead(line)))
check('Змея: только голова', false, 'Ser', serpensLines.filter(isHead))

// Край карты режет фигуру. Другие рисунки созвездия, от которых осталась
// меньшая часть, не должны засчитываться вместо привычного.
// Режем каждую фигуру по каждой из её звёзд с четырёх сторон.
let clippedCount = 0
let clippedMistakes = 0
let completeCount = 0
let completeMistakes = 0

for (const constellation of reference.constellations) {
    const ids = new Set(constellation.lines.flat())
    const own = stars.filter((star) => ids.has(star.id))

    for (const edge of own) {
        for (const isInside of [
            (star) => star.decDeg >= edge.decDeg,
            (star) => star.decDeg <= edge.decDeg,
            (star) => (star.raDeg - edge.raDeg + 540) % 360 >= 180,
            (star) => (star.raDeg - edge.raDeg + 540) % 360 <= 180,
        ]) {
            const visible = stars.filter(isInside)
            const visibleIds = new Set(visible.map((star) => star.id))
            const lines = figure(constellation.iau).filter((line) => (
                visibleIds.has(line.startStarId)
                && visibleIds.has(line.endStarId)
            ))

            for (const alternative of constellation.alternatives) {
                const partial = chainLines(alternative).filter((line) => (
                    visibleIds.has(line.startStarId)
                    && visibleIds.has(line.endStarId)
                ))

                // Привычная фигура целиком и вдобавок линии другого рисунка.
                if (lines.length >= 4) {
                    const result = evaluateSkyChart(visible, [constellation], [
                        ...new Map([...lines, ...partial].map(
                            (line) => [line.id, line],
                        )).values(),
                    ])

                    // Если от Ориона виден только щит, он в баллы не входит.
                    completeCount += result.checkedConstellationCount
                    completeMistakes += result.checkedConstellationCount * Number(
                        !result.correctConstellationIds.has(constellation.iau)
                        || result.extraLineIds.size > 0,
                    )
                }

                // Меньше половины видимой фигуры — заведомо мало.
                if (lines.length < 4 || partial.length * 2 >= lines.length) {
                    continue
                }

                clippedCount += 1
                clippedMistakes += Number(evaluateSkyChart(
                    visible,
                    [constellation],
                    partial,
                ).correctConstellationIds.has(constellation.iau))
            }
        }
    }
}

failures += Number(clippedMistakes > 0)
console.log(
    clippedMistakes === 0 ? 'ок    ' : 'ОШИБКА',
    `остатки других рисунков у края карты: принято ${clippedMistakes} из ${clippedCount}`,
)
failures += Number(completeMistakes > 0)
console.log(
    completeMistakes === 0 ? 'ок    ' : 'ОШИБКА',
    `полная фигура с линиями другого рисунка: отклонено ${completeMistakes} из ${completeCount}`,
)

// Весы на обычной карте полушария: у другого рисунка две линии под горизонтом.
const libra = reference.constellations.find((item) => item.iau === 'Lib')
const hiddenLibraStar = starId(76470)
const libraStars = stars.filter((star) => star.id !== hiddenLibraStar)

for (const alternative of libra.alternatives) {
    const lines = chainLines(alternative).filter((line) => (
        ![line.startStarId, line.endStarId].includes(hiddenLibraStar)
        && ![line.startStarId, line.endStarId].includes(starId(76600))
    ))

    if (chainLines(alternative).length === 6) {
        check('Весы: рисунок атласа, обрезанный горизонтом', true, 'Lib', lines, libraStars)
    }
}

// Телец у горизонта: у рисунка атласа скрыты два коротких отростка.
const taurus = reference.constellations.find((item) => item.iau === 'Tau')
const hiddenTaurusStars = new Set([18907, 16852].map(starId))
const taurusLines = taurus.alternatives.map((alternative) => (
    chainLines(alternative).filter((line) => (
        !hiddenTaurusStars.has(line.startStarId)
        && !hiddenTaurusStars.has(line.endStarId)
    ))
))

taurusLines.filter((lines, index) => (
    lines.length < chainLines(taurus.alternatives[index]).length
)).forEach((lines) => {
    check('Телец: рисунок атласа, обрезанный горизонтом', true, 'Tau', lines, stars.filter(
        (star) => !hiddenTaurusStars.has(star.id),
    ))
})

await server.close()
console.log(failures === 0 ? '\nВсе случаи сходятся.' : `\nНе сошлось: ${failures}`)
process.exit(failures === 0 ? 0 : 1)
