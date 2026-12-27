import { useEffect, useRef } from 'react'
import {
    BAYER_GREEK_LETTERS,
    buildSimpleBayerDesignation,
    parseSimpleBayerDesignation,
} from '../../../features/skycharts/bayer'
import { defineText, useText } from '../../../i18n/text'

const text = defineText({
    ru: {
        designation: 'Обозначение Байера',
        greekLetter: 'Греческая буква',
        constellation: 'Созвездие',
    },
    en: {
        designation: 'Bayer designation',
        greekLetter: 'Greek letter',
        constellation: 'Constellation',
    },
})

// На маке стрелка сразу открывает список.
const IS_MAC = /Mac/u.test(navigator.userAgent)

type BayerFieldsProps = {
    // меняется вместе со звездой
    starId: string | null
    designation: string
    disabled: boolean
    // сразу набирать обозначение: звезду только что поставили
    autoFocus: boolean
    // isFinal: false — букву ещё листают стрелками
    onChange: (designation: string, isFinal: boolean) => void
    onSubmit: () => void
}

// Греческая буква и три буквы созвездия: α Ori.
function BayerFields({
    starId,
    designation,
    disabled,
    autoFocus,
    onChange,
    onSubmit,
}: BayerFieldsProps) {
    const t = useText(text)
    const letterRef = useRef<HTMLSelectElement | null>(null)
    const constellationRef = useRef<HTMLInputElement | null>(null)
    // В Windows стрелки меняют букву, не открывая список.
    const isSteppingRef = useRef(false)
    const { greekLetter, constellation } = parseSimpleBayerDesignation(
        designation,
    )

    // На телефоне клавиатура закрыла бы карту, поэтому только с мышью.
    useEffect(() => {
        if (
            autoFocus
            && !disabled
            && window.matchMedia('(hover: hover)').matches
        ) {
            letterRef.current?.focus({ preventScroll: true })
        }
    }, [autoFocus, disabled, starId])

    return (
        <div
            aria-label={t.designation}
            className="skychart-bayer"
            role="group"
        >
            <select
                aria-label={t.greekLetter}
                disabled={disabled}
                onChange={(event) => {
                    onChange(buildSimpleBayerDesignation(
                        event.target.value,
                        constellation,
                    ), !isSteppingRef.current)

                    if (!constellation && !isSteppingRef.current) {
                        constellationRef.current?.focus()
                    }
                }}
                onKeyDown={(event) => {
                    isSteppingRef.current = !IS_MAC
                        && event.key !== 'Enter'
                        && event.key !== ' '

                    if (event.key === 'Enter' && greekLetter && !IS_MAC) {
                        event.preventDefault()

                        if (constellation.length === 3) {
                            onSubmit()
                        } else {
                            constellationRef.current?.focus()
                        }
                    }
                }}
                onPointerDown={() => {
                    isSteppingRef.current = false
                }}
                ref={letterRef}
                value={greekLetter}
            >
                <option value="">α…ω</option>
                {BAYER_GREEK_LETTERS.map((letter) => (
                    <option key={letter} value={letter}>{letter}</option>
                ))}
            </select>

            <input
                aria-label={t.constellation}
                autoCapitalize="words"
                autoComplete="off"
                disabled={disabled}
                maxLength={3}
                onChange={(event) => {
                    const letters = event.target.value
                        .replace(/[^A-Za-z]/gu, '')
                        .slice(0, 3)

                    onChange(buildSimpleBayerDesignation(
                        greekLetter,
                        letters.slice(0, 1).toUpperCase() + letters.slice(1),
                    ), true)
                }}
                onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                        event.currentTarget.blur()
                        onSubmit()
                    }
                }}
                placeholder="Ori"
                ref={constellationRef}
                spellCheck={false}
                type="text"
                value={constellation}
            />
        </div>
    )
}

export default BayerFields
