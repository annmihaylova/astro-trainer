import { Shuffle } from 'lucide-react'
import { defineText, useText } from '../../../i18n/text'

const text = defineText({
    ru: {
        check: 'Проверить',
        checkAll: 'Проверить всё',
        next: 'Дальше',
        newChart: 'Случайная карта',
        total: 'Общий результат',
    },
    en: {
        check: 'Check',
        checkAll: 'Check all',
        next: 'Next',
        newChart: 'Random chart',
        total: 'Overall result',
    },
})

type CheckBarProps = {
    // проверены все задания
    isFinished: boolean
    isTaskChecked: boolean
    canCheckTask: boolean
    canCheckAll: boolean
    scorePercent: number | null
    onCheckTask: () => void
    onCheckAll: () => void
    onNextTask: () => void
    onNewChart: () => void
}

// Проверка одинаковая у всех заданий: это задание или сразу всё.
function CheckBar({
    isFinished,
    isTaskChecked,
    canCheckTask,
    canCheckAll,
    scorePercent,
    onCheckTask,
    onCheckAll,
    onNextTask,
    onNewChart,
}: CheckBarProps) {
    const t = useText(text)

    // Второе нажатие двойного щелчка пришлось бы уже на другую кнопку.
    const once = (action: () => void) => (event: { detail: number }) => {
        if (event.detail < 2) {
            action()
        }
    }

    return (
        <div className="skychart-global-check">
            {isFinished ? (
                <>
                    {scorePercent === null ? null : (
                        <div className="skychart-global-result">
                            <span>{t.total}</span>
                            <strong>{scorePercent}%</strong>
                        </div>
                    )}
                    <button
                        className="btn btn--primary"
                        disabled={!canCheckAll}
                        onClick={once(onNewChart)}
                        type="button"
                    >
                        <Shuffle aria-hidden="true" size={16} />
                        {t.newChart}
                    </button>
                </>
            ) : (
                <div className="skychart-check-buttons">
                    <button
                        className="btn btn--primary"
                        disabled={!isTaskChecked && !canCheckTask}
                        // другая кнопка, а не новая подпись: фокус не остаётся
                        key={isTaskChecked ? 'next' : 'check'}
                        onClick={once(isTaskChecked
                            ? onNextTask
                            : onCheckTask)}
                        type="button"
                    >
                        {isTaskChecked ? t.next : t.check}
                    </button>
                    <button
                        className="btn"
                        disabled={!canCheckAll}
                        onClick={once(onCheckAll)}
                        type="button"
                    >
                        {t.checkAll}
                    </button>
                </div>
            )}
        </div>
    )
}

export default CheckBar
