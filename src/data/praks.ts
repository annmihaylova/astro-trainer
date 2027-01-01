/*
 * Решения практических туров. Файлы собирает
 * praks/tools/build_site.py в public/praks:
 * index.json — список задач, в папке задачи —
 * solution.json, картинки и файлы для скачивания.
 * Английская версия лежит так же в public/praks/en.
 */

import type { Language } from '../i18n/language'
import { currentText, defineText } from '../i18n/text'


const text = defineText({
    ru: {
        index: 'Задачи не загрузились.',
        solution: 'Решение не загрузилось.',
        cheatsheet: 'Шпаргалка не загрузилась.',
    },
    en: {
        index: 'The problems did not load.',
        solution: 'The solution did not load.',
        cheatsheet: 'The cheat sheet did not load.',
    },
})


export type PrakTask = {
    id: string
    series: string
    task: string
    title: string
    // Официальное русское название (только в английской версии)
    originalTitle?: string
    // HTML с формулами (span.nb-math)
    gist: string
    // Официальный PDF, сразу на странице задачи (#page=N)
    statementUrl: string
    // null, если у задачи нет своих файлов
    dataUrl: string | null
    // файлы самой задачи: архив общий на всю серию
    dataFiles: string[]
    // сколько весит архив, если он больше 5 МБ
    dataMegabytes: number
    extraLinks: {
        title: string
        url: string
    }[]
    files: string[]
}


// Что нужно, чтобы показать условие: задачи праков и теора.
export type StatementSource = Pick<
    PrakTask,
    'statementUrl' | 'task' | 'title'
>


/*
 * astroedu.ru не разрешает читать свои файлы с других сайтов,
 * поэтому они приходят через наш адрес /statements
 * (vercel.json и vite.config.ts). Копии на сайте не хранятся.
 */
function throughSite(url: string): string {
    return url.replace(
        'https://astroedu.ru/assets/problems/hq/',
        '/statements/',
    )
}


// PDF всей серии: свою задачу в нём находит statementPdf.ts.
export function statementFileUrl(task: StatementSource): string {
    return throughSite(task.statementUrl.split('#')[0])
}


// Архивы, которые нужны тетрадке задачи.
export function dataArchiveUrls(task: PrakTask): string[] {
    return [
        ...(task.dataUrl ? [throughSite(task.dataUrl)] : []),
        // полосы пропускания Gaia лежат отдельно, на сайте ESA
        ...(task.id === 'Q25S1_D3' ? ['/gaia-passbands.zip'] : []),
    ]
}


export type PrakOutput =
    | {
          kind: 'text'
          text: string
      }
    | {
          kind: 'html'
          html: string
      }
    | {
          kind: 'image'
          src: string
          width: number | null
      }


export type PrakCell =
    | {
          kind: 'markdown'
          html: string
      }
    | {
          kind: 'code'
          html: string
          outputs: PrakOutput[]
      }


export type PrakSolution = {
    cells: PrakCell[]
}


// Шпаргалка: разделы с карточками
export type CheatCard = {
    id: string
    title: string
    cells: PrakCell[]
}


export type CheatSection = {
    id: string
    title: string
    cards: CheatCard[]
}


function praksRoot(language: Language): string {
    return language === 'en'
        ? '/praks/en/'
        : '/praks/'
}


export function prakFileUrl(
    taskId: string,
    file: string,
    language: Language,
): string {
    return praksRoot(language) + taskId + '/' + file
}


// Причина ученику не поможет, поэтому говорим только, что не пришло.
async function loadJson<T>(url: string, errorMessage: string): Promise<T> {
    const response = await fetch(url).catch(() => null)

    if (!response?.ok) {
        throw new Error(errorMessage)
    }

    return response.json()
}


// Новые туры первыми: так они идут и в списке, и в «дальше».
async function fetchPrakIndex(language: Language): Promise<PrakTask[]> {
    const tasks = await loadJson<PrakTask[]>(
        praksRoot(language) + 'index.json',
        currentText(text).index,
    )
    const series = [...new Set(tasks.map((task) => task.series))].reverse()

    return series.flatMap(
        (name) => tasks.filter((task) => task.series === name),
    )
}


const indexes = new Map<Language, PrakTask[]>()
const indexRequests = new Map<Language, Promise<PrakTask[]>>()

// Уже загруженный список: с ним страница не мигает.
export function getLoadedPrakIndex(
    language: Language,
): PrakTask[] | undefined {
    return indexes.get(language)
}

// Список один на весь сайт и загружается один раз.
export function loadPrakIndex(language: Language): Promise<PrakTask[]> {
    let request = indexRequests.get(language)

    if (!request) {
        request = fetchPrakIndex(language).then(
            (tasks) => {
                indexes.set(language, tasks)

                return tasks
            },
            (error: unknown) => {
                indexRequests.delete(language)

                throw error
            },
        )
        indexRequests.set(language, request)
    }

    return request
}


export function loadPrakSolution(
    taskId: string,
    language: Language,
): Promise<PrakSolution> {
    return loadJson(
        prakFileUrl(taskId, 'solution.json', language),
        currentText(text).solution,
    )
}


export function loadCheatsheet(
    language: Language,
): Promise<{
    sections: CheatSection[]
}> {
    return loadJson(
        prakFileUrl('cheatsheet', 'cheatsheet.json', language),
        currentText(text).cheatsheet,
    )
}
