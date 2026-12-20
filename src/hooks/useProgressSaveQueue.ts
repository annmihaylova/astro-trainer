import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from 'react'

import { getAccessToken } from '../auth/tokenStorage'
import { currentText, defineText } from '../i18n/text'
import { getProgressErrorMessage } from '../progress/progressSync'


const text = defineText({
    ru: {
        sessionEnded:
            'Не удалось сохранить: '
            + 'сессия завершена.',
    },
    en: {
        sessionEnded:
            'Could not save: '
            + 'your session has ended.',
    },
})


/*
 * Очередь сохранений прогресса на сервер.
 *
 * Запросы выстраиваются в цепочку, поэтому
 * порядок PUT сохраняется. Когда и что
 * сохранять, решает сам тренажёр: Мессье
 * сохраняет из эффекта, звёзды и блиц —
 * из обработчиков ответов.
 */
export function useProgressSaveQueue() {
    const [
        saveError,
        setSaveError,
    ] = useState('')

    const saveChainRef =
        useRef<Promise<void>>(
            Promise.resolve(),
        )

    const isMountedRef =
        useRef(true)


    useEffect(() => {
        /*
         * StrictMode в dev монтирует эффект
         * дважды, поэтому флаг нужно
         * возвращать в true при каждом запуске.
         */
        isMountedRef.current = true

        return () => {
            isMountedRef.current = false
        }
    }, [])


    /*
     * save получает токен, взятый в момент
     * постановки в очередь. onSaved вызывается
     * после успешного запроса, даже если
     * компонент уже размонтирован.
     */
    const enqueueSave = useCallback((
        save: (token: string) => Promise<unknown>,
        onSaved?: () => void,
    ): void => {
        const token =
            getAccessToken()

        if (!token) {
            /*
             * Через microtask: enqueueSave
             * может вызываться из эффекта.
             */
            window.queueMicrotask(() => {
                if (isMountedRef.current) {
                    setSaveError(
                        currentText(text).sessionEnded,
                    )
                }
            })

            return
        }

        saveChainRef.current =
            saveChainRef.current
                .catch(() => undefined)
                .then(async () => {
                    await save(token)

                    onSaved?.()

                    if (isMountedRef.current) {
                        setSaveError('')
                    }
                })
                .catch((error) => {
                    if (isMountedRef.current) {
                        setSaveError(
                            getProgressErrorMessage(
                                error,
                            ),
                        )
                    }
                })
    }, [])


    /*
     * Ждёт завершения уже поставленных
     * сохранений, чтобы старый PUT
     * не восстановил данные после сброса.
     */
    const waitForPendingSaves = useCallback(
        (): Promise<void> =>
            saveChainRef.current
                .catch(() => undefined),
        [],
    )


    return {
        saveError,
        setSaveError,
        enqueueSave,
        waitForPendingSaves,
        isMountedRef,
    }
}
