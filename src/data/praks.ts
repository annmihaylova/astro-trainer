/*
 * Решения практических туров. Файлы собирает
 * praks/tools/build_site.py в public/praks:
 * index.json — список задач, в папке задачи —
 * solution.json, картинки и файлы для скачивания.
 */

export type PrakTask = {
    id: string
    series: string
    task: string
    title: string
    // HTML с формулами (span.nb-math)
    gist: string
    statementUrl: string
    // null, если у задачи нет своих файлов
    dataUrl: string | null
    extraLinks: {
        title: string
        url: string
    }[]
    files: string[]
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


export function prakFileUrl(
    taskId: string,
    file: string,
): string {
    return '/praks/' + taskId + '/' + file
}


export async function loadPrakIndex(): Promise<PrakTask[]> {
    const response = await fetch('/praks/index.json')

    if (!response.ok) {
        throw new Error('Не удалось загрузить список задач')
    }

    return response.json()
}


export async function loadPrakSolution(
    taskId: string,
): Promise<PrakSolution> {
    const response = await fetch(
        prakFileUrl(taskId, 'solution.json'),
    )

    if (!response.ok) {
        throw new Error('Не удалось загрузить решение')
    }

    return response.json()
}


export async function loadCheatsheet(): Promise<{
    sections: CheatSection[]
}> {
    const response = await fetch(
        prakFileUrl('cheatsheet', 'cheatsheet.json'),
    )

    if (!response.ok) {
        throw new Error('Не удалось загрузить шпаргалку')
    }

    return response.json()
}
