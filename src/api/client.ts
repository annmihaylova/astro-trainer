import { getLanguage } from '../i18n/language'
import { currentText, defineText } from '../i18n/text'


const API_URL = import.meta.env.VITE_API_URL

if (!API_URL) {
    throw new Error(
        'Не указана переменная VITE_API_URL во frontend-файле .env',
    )
}


const text = defineText({
    ru: {
        backendError: 'Что-то пошло не так. Попробуйте позже.',
        invalidData: 'Проверьте введённые данные.',
        invalidEmail: 'Проверьте адрес почты.',
    },
    en: {
        backendError: 'Something went wrong. Please try later.',
        invalidData: 'Check what you entered.',
        invalidEmail: 'Check the email address.',
    },
})


type ApiRequestOptions = {
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
    body?: unknown
    token?: string
    // страницу закрывают, но запрос должен дойти
    isLeaving?: boolean
}


export class ApiError extends Error {
    status: number
    responseBody: unknown

    constructor(
        status: number,
        message: string,
        responseBody: unknown,
    ) {
        super(message)

        this.name = 'ApiError'
        this.status = status
        this.responseBody = responseBody
    }
}


function getErrorMessage(
    responseBody: unknown,
): string {
    if (
        typeof responseBody !== 'object'
        || responseBody === null
        || !('detail' in responseBody)
    ) {
        return currentText(text).backendError
    }

    const detail = responseBody.detail

    if (typeof detail === 'string') {
        return detail
    }

    if (Array.isArray(detail)) {
        const messages = detail.flatMap((item) => {
            if (
                typeof item !== 'object'
                || item === null
                || !('msg' in item)
                || typeof item.msg !== 'string'
            ) {
                return []
            }

            // Остальное пишет библиотека, всегда по-английски.
            if (!item.msg.startsWith('Value error, ')) {
                const isEmail = 'loc' in item
                    && Array.isArray(item.loc)
                    && item.loc.includes('email')

                return isEmail ? [currentText(text).invalidEmail] : []
            }

            return [item.msg.slice('Value error, '.length)]
        })

        if (messages.length > 0) {
            return messages.join('\n')
        }
    }

    return currentText(text).invalidData
}


export async function apiRequest<ResponseType>(
    path: string,
    options: ApiRequestOptions = {},
): Promise<ResponseType> {
    const headers = new Headers({
        Accept: 'application/json',
        // Backend отвечает на языке сайта.
        'Accept-Language': getLanguage(),
    })

    if (options.body !== undefined) {
        headers.set(
            'Content-Type',
            'application/json',
        )
    }

    if (options.token) {
        headers.set(
            'Authorization',
            `Bearer ${options.token}`,
        )
    }

    const body = options.body === undefined
        ? undefined
        : JSON.stringify(options.body)

    const response = await fetch(
        `${API_URL}${path}`,
        {
            method: options.method ?? 'GET',
            headers,
            // Больше 64 КБ браузер с keepalive не отправит.
            keepalive: options.isLeaving
                && new Blob([body ?? '']).size < 60_000,
            body,
        },
    )

    const responseBody: unknown = await response
        .json()
        .catch(() => null)

    if (!response.ok) {
        throw new ApiError(
            response.status,
            getErrorMessage(responseBody),
            responseBody,
        )
    }

    return responseBody as ResponseType
}