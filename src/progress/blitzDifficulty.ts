import { useSyncExternalStore } from 'react'

import type { BlitzLevel } from '../data/blitzFormulas'
import { loadBlitzLevels, saveBlitzLevels } from './blitzProgress'


/*
 * Сложность блица: видно ли «Дано» и какие формулы в колоде.
 * Хранится в браузере, общая для тренажёра и страницы раздела.
 */
export type BlitzDifficulty = {
    // сложный режим: до ответа «Дано» скрыто
    hidesGiven: boolean
    levels: readonly BlitzLevel[]
}

const STORAGE_KEY = 'astro-trainer:blitz-hides-given:v1'

let difficulty: BlitzDifficulty | null = null
const listeners = new Set<() => void>()

function loadHidesGiven(): boolean {
    try {
        return localStorage.getItem(STORAGE_KEY) === 'true'
    } catch {
        return false
    }
}

export function getBlitzDifficulty(): BlitzDifficulty {
    difficulty ??= {
        hidesGiven: loadHidesGiven(),
        levels: loadBlitzLevels(),
    }

    return difficulty
}

function subscribe(listener: () => void) {
    listeners.add(listener)

    return () => {
        listeners.delete(listener)
    }
}

function change(patch: Partial<BlitzDifficulty>) {
    difficulty = { ...getBlitzDifficulty(), ...patch }
    listeners.forEach((listener) => listener())
}

export function setBlitzHidesGiven(hidesGiven: boolean) {
    change({ hidesGiven })

    try {
        localStorage.setItem(STORAGE_KEY, String(hidesGiven))
    } catch {
        // Настройка просто не переживёт перезагрузку.
    }
}

export function setBlitzLevels(levels: BlitzLevel[]) {
    change({ levels })
    saveBlitzLevels(levels)
}

export function useBlitzDifficulty(): BlitzDifficulty {
    return useSyncExternalStore(subscribe, getBlitzDifficulty)
}
