import { useSyncExternalStore } from 'react'

import { SKY_LOOKS } from './skyLooks'
import type { SkyLook } from './skyLooks'


/*
 * Сложность карты: каким небо выглядит в вопросе. Ответ всегда
 * показан в планетарии. Общая для звёзд и Мессье, у скайчартов
 * своя. Хранится в браузере.
 */
export type SkyLevel = SkyLook | 'mixed'

// Подсказка с линиями помнится отдельно для каждого вида и ответа.
export type SkyLinesPlace = SkyLook | 'answer'

export type SkySettings = {
    level: SkyLevel
    chartLevel: SkyLevel
    lines: Record<SkyLinesPlace, boolean>
}

const STORAGE_KEY = 'astro-trainer:sky-map:v2'

const DEFAULT_SETTINGS: SkySettings = {
    level: 'planetarium',
    chartLevel: 'chart',
    lines: {
        chart: true,
        planetarium: true,
        sky: false,
        answer: true,
    },
}

const LEVELS: readonly SkyLevel[] = [...SKY_LOOKS, 'mixed']


function load(): SkySettings {
    try {
        const saved = JSON.parse(
            localStorage.getItem(STORAGE_KEY) ?? '{}',
        ) as Partial<SkySettings>

        return {
            level: LEVELS.find((level) => level === saved.level)
                ?? DEFAULT_SETTINGS.level,
            chartLevel: LEVELS.find((level) => level === saved.chartLevel)
                ?? DEFAULT_SETTINGS.chartLevel,
            lines: { ...DEFAULT_SETTINGS.lines, ...saved.lines },
        }
    } catch {
        return DEFAULT_SETTINGS
    }
}


let settings: SkySettings | null = null
const listeners = new Set<() => void>()

function getSettings(): SkySettings {
    settings ??= load()

    return settings
}

function subscribe(listener: () => void) {
    listeners.add(listener)

    return () => {
        listeners.delete(listener)
    }
}

function change(patch: Partial<SkySettings>) {
    settings = { ...getSettings(), ...patch }

    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
    } catch {
        // Настройка просто не переживёт перезагрузку.
    }

    listeners.forEach((listener) => listener())
}

export function setSkyLevel(level: SkyLevel) {
    change({ level })
}

export function setChartLevel(chartLevel: SkyLevel) {
    change({ chartLevel })
}

export function toggleSkyLines(place: SkyLinesPlace) {
    const { lines } = getSettings()

    change({ lines: { ...lines, [place]: !lines[place] } })
}

export function useSkySettings(): SkySettings {
    return useSyncExternalStore(subscribe, getSettings)
}
