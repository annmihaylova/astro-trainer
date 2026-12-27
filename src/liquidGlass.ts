/*
 * Преломление на кромке стекла: картинка под кнопкой у края
 * изгибается, как в толстой линзе. Делает это SVG-фильтр внутри
 * backdrop-filter, который понимает только Chromium. В остальных
 * браузерах остаётся размытие из glass.css.
 *
 * Для каждого размера кнопки нужна своя карта смещений: в красном
 * канале сдвиг по x, в зелёном по y, серый — без сдвига.
 */

const LENS_SELECTOR = [
    '.study-card--sky .btn',
    '.sky-map-button',
    '.site-glass',
    '.account-menu-trigger',
].join(', ')

// ширина изогнутой кромки и сила сдвига, в пикселях
const MAX_BEZEL = 16
const SHIFT = 18
// большим панелям линза не нужна, а карта смещений дорогая
const MAX_AREA = 1200 * 80

const SVG_NS = 'http://www.w3.org/2000/svg'


function drawLensMap(width: number, height: number, radius: number): string {
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('2d')

    canvas.width = width
    canvas.height = height

    if (!context) {
        return ''
    }

    const image = context.createImageData(width, height)
    const bezel = Math.min(MAX_BEZEL, radius)

    for (let y = 0; y < height; y += 1) {
        for (let x = 0; x < width; x += 1) {
            // вектор от скелета скруглённого прямоугольника
            const px = x + 0.5 - width / 2
            const py = y + 0.5 - height / 2
            const outX = Math.abs(px) - (width / 2 - radius)
            const outY = Math.abs(py) - (height / 2 - radius)
            const length = Math.hypot(Math.max(outX, 0), Math.max(outY, 0))
            const depth = radius - length - Math.min(Math.max(outX, outY), 0)
            const bend = Math.max(0, 1 - Math.max(depth, 0) / bezel) ** 2
            const normalX = length > 0
                ? Math.max(outX, 0) / length * Math.sign(px)
                : 0
            const normalY = length > 0
                ? Math.max(outY, 0) / length * Math.sign(py)
                : 0
            const index = (y * width + x) * 4

            image.data[index] = 128 - normalX * bend * 127
            image.data[index + 1] = 128 - normalY * bend * 127
            image.data[index + 2] = 128
            image.data[index + 3] = 255
        }
    }

    context.putImageData(image, 0, 0)

    return canvas.toDataURL()
}


function createSvg(name: string, attributes: Record<string, string | number>) {
    const element = document.createElementNS(SVG_NS, name)

    Object.entries(attributes).forEach(([key, value]) => {
        element.setAttribute(key, String(value))
    })

    return element
}


export function installLiquidGlass() {
    const isChromium = 'userAgentData' in navigator
    const wantsOpaque = window.matchMedia(
        '(prefers-reduced-transparency: reduce), (prefers-contrast: more)',
    ).matches

    if (!isChromium || wantsOpaque) {
        return
    }

    const storage = createSvg('svg', { width: 0, height: 0 })
    // линза общая для всех деталей одного размера
    const lenses = new Map<string, { filter: Element, users: Set<Element> }>()
    const seen = new WeakSet<Element>()

    storage.setAttribute('aria-hidden', 'true')
    storage.style.position = 'absolute'
    document.body.append(storage)

    // Снимает с детали прежнюю линзу; ничью линзу удаляет.
    function dropLens(element: Element, nextId = '') {
        lenses.forEach(({ filter, users }, id) => {
            if (id !== nextId && users.delete(element) && users.size === 0) {
                filter.remove()
                lenses.delete(id)
            }
        })
    }

    function getLens(
        element: Element,
        width: number,
        height: number,
        radius: number,
    ): string {
        const id = `lens-${width}-${height}-${radius}`
        const users = lenses.get(id)?.users ?? new Set<Element>()

        users.add(element)

        if (!lenses.has(id)) {
            const filter = createSvg('filter', {
                id,
                x: 0,
                y: 0,
                width,
                height,
                filterUnits: 'userSpaceOnUse',
                primitiveUnits: 'userSpaceOnUse',
                'color-interpolation-filters': 'sRGB',
            })

            filter.append(
                createSvg('feImage', {
                    href: drawLensMap(width, height, radius),
                    x: 0,
                    y: 0,
                    width,
                    height,
                    result: 'lens',
                }),
                createSvg('feDisplacementMap', {
                    in: 'SourceGraphic',
                    in2: 'lens',
                    scale: SHIFT * 2,
                    xChannelSelector: 'R',
                    yChannelSelector: 'G',
                }),
            )
            storage.append(filter)
            lenses.set(id, { filter, users })
        }

        dropLens(element, id)

        return id
    }

    const sizes = new ResizeObserver((entries) => {
        entries.forEach(({ target }) => {
            const element = target as HTMLElement
            const width = element.offsetWidth
            const height = element.offsetHeight

            if (!width || !height || width * height > MAX_AREA) {
                element.style.backdropFilter = ''
                dropLens(element)
                return
            }

            const radius = Math.round(Math.min(
                parseFloat(getComputedStyle(element).borderTopLeftRadius) || 0,
                width / 2,
                height / 2,
            ))

            // под шапкой едет текст страницы, под кнопками — только звёзды
            const isBar = element.matches('.site-glass, .account-menu-trigger')
            const blur = isBar ? 12 : 1.5
            const lens = getLens(element, width, height, radius)

            element.style.backdropFilter =
                `blur(${blur}px) url(#${lens}) saturate(160%)`
        })
    })

    let isScheduled = false

    function scan() {
        isScheduled = false
        document.querySelectorAll(LENS_SELECTOR).forEach((element) => {
            if (!seen.has(element)) {
                seen.add(element)
                sizes.observe(element, { box: 'border-box' })
            }
        })
    }

    new MutationObserver(() => {
        if (!isScheduled) {
            isScheduled = true
            requestAnimationFrame(scan)
        }
    }).observe(document.body, { childList: true, subtree: true })
    scan()
}
