import { memo, useLayoutEffect, useRef } from 'react'
import type { CSSProperties, RefObject } from 'react'

import { useFlashcardControls } from '../hooks/useFlashcardControls'
import { defineText, useText } from '../i18n/text'
import type { BlitzStudyCard } from '../progress/blitzProgress'
import { raiseCard, readPlace, throwCard } from './blitzFlight'
import type { CardPlace } from './blitzFlight'
import { getPose } from './blitzPiles'
import type { BlitzDiscard, BlitzPiles } from './blitzPiles'
import MathFormula from './MathFormula'
import MathText from './MathText'
import AnswerButtons from './trainer/AnswerButtons'
import { answerText } from './trainer/answerText'
import StreakPips from './trainer/StreakPips'
import './BlitzCard.css'


const text = defineText({
    ru: { given: 'Дано' },
    en: { given: 'Given' },
})


type BlitzCardProps = {
    card: BlitzStudyCard
    // меняется с каждым ответом
    turn: number
    remaining: number
    piles: BlitzPiles
    streak: number
    isCheck: boolean
    hidesGiven: boolean
    isAnswerVisible: boolean
    onReveal: () => void
    onAnswer: (knowsAnswer: boolean) => void
}


/*
 * Стол с карточкой блица. Карточка лежит на колоде, по нажатию
 * переворачивается, а после ответа улетает в стопку: слева
 * «Не знаю», справа «Знаю». В стопке лежит она сама, тот же
 * элемент страницы, только уменьшенный. Стопки есть там, где
 * по бокам достаточно места, иначе карточка улетает за край.
 */
function BlitzCard({
    card,
    turn,
    remaining,
    piles,
    streak,
    isCheck,
    hidesGiven,
    isAnswerVisible,
    onReveal,
    onAnswer,
}: BlitzCardProps) {
    const t = useText(answerText)
    const tableRef = useRef<HTMLElement | null>(null)
    const cardRef = useRef<HTMLDivElement | null>(null)
    const unknownRef = useRef<HTMLSpanElement | null>(null)
    const knownRef = useRef<HTMLSpanElement | null>(null)
    // отвеченная карточка до броска: элемент и место на экране
    const thrownRef = useRef<{
        element: HTMLElement
        from: CardPlace
        isKnown: boolean
    } | null>(null)

    const controls = useFlashcardControls({
        cardRef: tableRef,
        cardClassName: 'blitz-table',
        classPrefix: 'study',
        canReveal: !isAnswerVisible,
        canAnswer: isAnswerVisible,
        onReveal,
        onAnswer: (isKnown) => {
            const element = cardRef.current

            thrownRef.current = element
                ? { element, from: readPlace(element), isKnown }
                : null
            onAnswer(isKnown)
        },
    })

    // Где лежат стопки и во сколько раз карточки в них меньше.
    useLayoutEffect(() => {
        const table = tableRef.current

        if (!table) {
            return
        }

        const observer = new ResizeObserver(() => {
            const place = table.querySelector('.blitz-place')
                ?.getBoundingClientRect()

            if (!place?.width) {
                return
            }

            const { style } = table

            style.setProperty(
                '--card-ratio',
                `${place.width} / ${place.height}`,
            )

            for (const [name, slotRef, side] of [
                ['unknown', unknownRef, -1],
                ['known', knownRef, 1],
            ] as const) {
                const slot = slotRef.current?.getBoundingClientRect()
                const hasPile = Boolean(slot?.width)

                style.setProperty(`--${name}-x`, `${slot && hasPile
                    ? slot.left + slot.width / 2
                        - place.left - place.width / 2
                    // за край экрана с запасом на поворот
                    : side * (table.clientWidth + place.width) * 0.6}px`)
                style.setProperty(`--${name}-y`, `${slot && hasPile
                    ? slot.top + slot.height / 2
                        - place.top - place.height / 2
                    : 0}px`)
                style.setProperty('--pile-scale', String(slot && hasPile
                    ? slot.width / place.width
                    : 1))
            }
        })

        observer.observe(table)

        return () => observer.disconnect()
    }, [])

    useLayoutEffect(() => {
        const thrown = thrownRef.current

        thrownRef.current = null

        if (
            !thrown?.element.dataset.pile
            || window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            return
        }

        // при быстром ответе карточка ещё поднимается с колоды:
        // пока движение не снято, места в стопке не измерить
        for (const animation of thrown.element.getAnimations()) {
            animation.cancel()
        }

        throwCard(
            thrown.element,
            thrown.from,
            readPlace(thrown.element),
            Boolean(unknownRef.current?.offsetWidth),
        )

        if (cardRef.current) {
            raiseCard(cardRef.current)
        }
    }, [turn])

    return (
        <article
            aria-live="polite"
            ref={tableRef}
            {...controls.cardProps}
        >
            <Pile
                count={piles.unknown}
                label={t.dontKnow}
                slotRef={unknownRef}
            />

            <div className="blitz-place">
                {[2, 1].map((depth) => remaining >= depth ? (
                    <span
                        aria-hidden="true"
                        className="blitz-under"
                        data-depth={depth}
                        key={depth}
                    />
                ) : null)}

                {/* Один список: карточка переходит в стопку, не создаваясь
                    заново. */}
                {piles.cards.map((discard) => (
                    <TableCard
                        card={discard.card}
                        discard={discard}
                        hidesGiven={hidesGiven}
                        isCheck={discard.isCheck}
                        isTurned
                        key={discard.turn}
                        streak={discard.streak}
                    />
                )).concat(
                    <TableCard
                        card={card}
                        elementRef={cardRef}
                        hidesGiven={hidesGiven}
                        isCheck={isCheck}
                        isTurned={isAnswerVisible}
                        key={turn}
                        streak={streak}
                    />,
                )}
            </div>

            <Pile
                count={piles.known}
                label={t.know}
                slotRef={knownRef}
            />

            <AnswerButtons
                isAnswerVisible={isAnswerVisible}
                onAnswer={controls.answer}
                onReveal={controls.reveal}
            />
        </article>
    )
}


type TableCardProps = {
    card: BlitzStudyCard
    streak: number
    isCheck: boolean
    hidesGiven: boolean
    isTurned: boolean
    // только у карточки, на которую отвечают
    elementRef?: RefObject<HTMLDivElement | null>
    // только у отложенной
    discard?: BlitzDiscard
}

// Карточка на столе: та, на которую отвечают, или уже отложенная.
const TableCard = memo(function TableCard({
    card,
    streak,
    isCheck,
    hidesGiven,
    isTurned,
    elementRef,
    discard,
}: TableCardProps) {
    const t = useText(answerText)
    const pose = discard ? getPose(discard) : null

    return (
        <div
            aria-hidden={discard ? true : undefined}
            className="blitz-card"
            data-know={discard ? undefined : t.know}
            data-pile={discard
                ? discard.isKnown ? 'known' : 'unknown'
                : undefined}
            data-unknown={discard ? undefined : t.dontKnow}
            inert={Boolean(discard)}
            ref={elementRef}
            style={pose ? {
                '--pose-angle': `${pose.angle}deg`,
                '--pose-x': `${pose.x}px`,
                '--pose-y': `${pose.y}px`,
            } as CSSProperties : undefined}
        >
            <CardFront
                card={card}
                hidesGiven={hidesGiven}
                isTurned={isTurned}
            />

            {isTurned ? (
                <CardBack
                    card={card}
                    hidesGiven={hidesGiven}
                    isCheck={isCheck}
                    streak={streak}
                />
            ) : null}
        </div>
    )
})


// Место стопки и подпись. Сами карточки лежат на столе, поверх него.
function Pile({ label, count, slotRef }: {
    label: string
    count: number
    slotRef: RefObject<HTMLSpanElement | null>
}) {
    return (
        <div aria-live="off" className="blitz-pile">
            <span aria-hidden="true" className="blitz-pile-slot" ref={slotRef} />

            <p>
                {label}
                {count > 0 ? <strong>{count}</strong> : null}
            </p>
        </div>
    )
}


function CardFront({ card, hidesGiven, isTurned }: {
    card: BlitzStudyCard
    hidesGiven: boolean
    isTurned: boolean
}) {
    return (
        <div
            className="blitz-face blitz-front"
            data-turned={isTurned || undefined}
            inert={isTurned}
        >
            <div className="blitz-content">
                <h2 className="blitz-question">
                    <MathText text={card.ask} />
                </h2>

                {card.given && !hidesGiven
                    ? <CardGiven items={card.given} />
                    : null}
            </div>
        </div>
    )
}


function CardBack({ card, hidesGiven, isCheck, streak }: {
    card: BlitzStudyCard
    hidesGiven: boolean
    isCheck: boolean
    streak: number
}) {
    return (
        <div className="blitz-face blitz-back">
            <p className="blitz-asked">
                <MathText text={card.ask} />
            </p>

            <div className="blitz-content">
                <MathFormula tex={card.tex} />

                {card.given && hidesGiven
                    ? <CardGiven items={card.given} />
                    : null}

                {card.note ? (
                    <p className="blitz-formula-note">
                        <MathText text={card.note} />
                    </p>
                ) : null}

                {card.details ? (
                    <ul className="blitz-formula-details">
                        {card.details.map((detail) => (
                            <li key={detail}><MathText text={detail} /></li>
                        ))}
                    </ul>
                ) : null}
            </div>

            <StreakPips isCheck={isCheck} streak={streak} />
        </div>
    )
}


function CardGiven({ items }: { items: readonly string[] }) {
    const t = useText(text)

    return (
        <div className="blitz-given">
            <p>{t.given}</p>

            <ul>
                {items.map((item) => (
                    <li key={item}><MathText text={item} /></li>
                ))}
            </ul>
        </div>
    )
}


export default BlitzCard
