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
        letter: 'Буква',
        constellation: 'Созвездие латиницей',
    },
    en: {
        designation: 'Bayer designation',
        greekLetter: 'Greek letter',
        letter: 'Letter',
        constellation: 'Constellation, 3 letters',
    },
})

// Включена русская раскладка: те же клавиши дают латинские буквы.
const RUSSIAN_KEYS = 'йцукенгшщзфывапролдячсмить'
const LATIN_KEYS = 'qwertyuiopasdfghjklzxcvbnm'

function toLatinKeys(value: string) {
    return [...value.toLowerCase()].map((letter) => (
        LATIN_KEYS[RUSSIAN_KEYS.indexOf(letter)] ?? letter
    )).join('')
}

// На маке стрелка сразу открывает список.
const IS_MAC = /Mac/u.test(navigator.userAgent)

// На телефоне фокус открывает клавиатуру, и она закрывает карту:
// поле там выбирают сами.
function focusWithMouse(field: HTMLElement | null) {
    if (window.matchMedia('(hover: hover)').matches) {
        field?.focus({ preventScroll: true })
    }
}

type BayerFieldsProps = {
    // меняется вместе со звездой
    starId: string | null
    designation: string
    disabled: boolean
    // звезда уже стоит на карте
    isPlaced: boolean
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
    isPlaced,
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

    useEffect(() => {
        if (autoFocus && !disabled) {
            focusWithMouse(letterRef.current)
        }
    }, [autoFocus, disabled, starId])

    return (
        <div
            aria-label={t.designation}
            className={isPlaced && !disabled
                ? 'skychart-bayer skychart-bayer--placed'
                : 'skychart-bayer'}
            role="group"
        >
            <label>
                <span aria-hidden="true">{t.letter}</span>

                <select
                    aria-label={t.greekLetter}
                    disabled={disabled}
                    onChange={(event) => {
                        onChange(buildSimpleBayerDesignation(
                            event.target.value,
                            constellation,
                        ), !isSteppingRef.current)

                        if (!constellation && !isSteppingRef.current) {
                            focusWithMouse(constellationRef.current)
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
            </label>

            <label>
                <span>{t.constellation}</span>

                <input
                    autoCapitalize="words"
                    autoComplete="off"
                    disabled={disabled}
                    maxLength={3}
                    onChange={(event) => {
                        const letters = toLatinKeys(event.target.value)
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
            </label>
        </div>
    )
}

export default BayerFields
