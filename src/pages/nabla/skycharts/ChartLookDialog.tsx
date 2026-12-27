import Dialog from '../../../components/Dialog'
import SkyLookOptions from '../../../components/trainer/SkyLookOptions'
import {
    setChartLevel,
    useSkySettings,
} from '../../../features/skymap/skySettings'
import { defineText, useText } from '../../../i18n/text'


const text = defineText({
    ru: { title: 'Настройки' },
    en: { title: 'Settings' },
})


// Другой вид той же карты: ответы остаются.
function ChartLookDialog({ onClose }: { onClose: () => void }) {
    const t = useText(text)
    const { chartLevel } = useSkySettings()

    return (
        <Dialog onClose={onClose} size="small" title={t.title}>
            <SkyLookOptions
                isChart
                onChange={setChartLevel}
                value={chartLevel}
            />
        </Dialog>
    )
}


export default ChartLookDialog
