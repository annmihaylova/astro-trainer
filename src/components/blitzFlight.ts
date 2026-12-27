export type CardPlace = {
    // смещение центра от места карточки на столе
    x: number
    y: number
    angle: number
    scale: number
}


const FRAMES = 36
const PILE_MS = 480
const AWAY_MS = 340


function mix(from: number, to: number, share: number) {
    return from + (to - from) * share
}

// Пружина без отскока: плавно трогается и долго подъезжает.
function spring(time: number, stiffness: number) {
    const at = (moment: number) => (
        1 - (1 + stiffness * moment) * Math.exp(-stiffness * moment)
    )

    return at(time) / at(1)
}

// Поворот по инерции чуть проскакивает и возвращается.
function swing(time: number) {
    return 1 - Math.exp(-5.5 * time) * Math.cos(1.5 * Math.PI * time)
}

export function toTransform({ x, y, angle, scale }: CardPlace) {
    return `translate(${x}px, ${y}px) rotate(${angle}deg) scale(${scale})`
}


// Где карточка сейчас: под пальцем, на столе или в стопке.
export function readPlace(card: HTMLElement): CardPlace {
    const parent = card.offsetParent?.getBoundingClientRect()
    const { left, top, width, height } = card.getBoundingClientRect()
    const { a, b } = new DOMMatrix(getComputedStyle(card).transform)

    return {
        x: parent ? left + width / 2 - parent.left - parent.width / 2 : 0,
        y: parent ? top + height / 2 - parent.top - parent.height / 2 : 0,
        angle: Math.atan2(b, a) * 180 / Math.PI,
        scale: Math.hypot(a, b),
    }
}


/*
 * Бросок карточки. Она приподнимается, летит по дуге, уменьшается
 * и ложится под своим углом. Кадры считаются заранее, а кончается
 * всё ровно там, где карточку держат стили, поэтому в конце ничего
 * не подменяется и не дёргается.
 */
export function throwCard(
    card: HTMLElement,
    from: CardPlace,
    to: CardPlace,
    hasPile: boolean,
) {
    // пальцем карточка уже разогнана, кнопкой — трогается с места
    const isMoving = Math.abs(from.x) > 1
    const arc = hasPile ? Math.min(64, Math.abs(to.x - from.x) * 0.1) : 0

    const frames = Array.from({ length: FRAMES + 1 }, (_, index) => {
        const time = index / FRAMES
        const path = isMoving
            ? 1 - (1 - time) ** 3
            : spring(time, hasPile ? 6.5 : 4)
        const lift = 0.035 * Math.sin(Math.PI * Math.min(1, time * 2))
        const shrink = spring(time, 5.5)

        return {
            transform: toTransform(index === FRAMES ? to : {
                x: mix(from.x, to.x, path),
                y: mix(from.y, to.y, path) - arc * Math.sin(Math.PI * path),
                angle: mix(from.angle, to.angle, swing(time)),
                scale: mix(from.scale, to.scale, shrink) + lift,
            }),
            // без стопок карточка видна только в полёте
            visibility: 'visible',
        }
    })

    card.animate(frames, { duration: hasPile ? PILE_MS : AWAY_MS })
}


// Следующая карточка поднимается с колоды на место прежней.
export function raiseCard(card: HTMLElement) {
    card.animate([
        { transform: 'translateY(8px) scale(0.975, 1)' },
        { transform: 'none' },
    ], { duration: 260, easing: 'cubic-bezier(0.2, 0, 0, 1)' })
}
