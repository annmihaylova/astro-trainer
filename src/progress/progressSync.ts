import { ApiError } from '../api/client'
import { currentText, defineText } from '../i18n/text'


const text = defineText({
    ru: {
        serverUnavailable:
            'Нет связи. Проверьте интернет.',
    },
    en: {
        serverUnavailable:
            'No connection. Check your internet.',
    },
})


export function getProgressErrorMessage(
    error: unknown,
): string {
    if (error instanceof ApiError) {
        return error.message
    }

    return currentText(text).serverUnavailable
}


/*
 * В React StrictMode компонент может
 * инициализироваться дважды.
 *
 * Пока запрос с тем же ключом не завершён,
 * повторный вызов получает тот же Promise,
 * поэтому два одинаковых запроса не переносят
 * localStorage одновременно и не перезаписывают
 * друг друга.
 */
export function createRequestDeduper<T>():
    (
        key: string,
        startRequest: () => Promise<T>,
    ) => Promise<T> {
    const pendingRequests =
        new Map<string, Promise<T>>()

    return (key, startRequest) => {
        const existingRequest =
            pendingRequests.get(key)

        if (existingRequest) {
            return existingRequest
        }

        const request = startRequest()

        pendingRequests.set(
            key,
            request,
        )

        void request
            .finally(() => {
                if (
                    pendingRequests.get(key)
                    === request
                ) {
                    pendingRequests.delete(key)
                }
            })
            .catch(() => undefined)

        return request
    }
}


export function getAssetUrl(
    path: string,
): string {
    return `${import.meta.env.BASE_URL}${path}`
}


/*
 * Заранее загружает картинки, чтобы следующая
 * сторона карточки появилась без задержки.
 */
export function preloadImages(
    urls: readonly string[],
): void {
    for (const url of urls) {
        const image = new Image()

        image.decoding = 'async'
        image.src = url
    }
}
