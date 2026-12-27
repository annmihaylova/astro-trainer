import { Outlet } from 'react-router'

import SectionTabs from '../../components/SectionTabs'
import { defineText, useText } from '../../i18n/text'
import { sectionText } from '../../siteSections'
import './practice-page.css'


const text = defineText({
    ru: {
        label: 'Разделы практического тура',
    },
    en: {
        label: 'Practical round sections',
    },
})


function PracticeLayout() {
    const t = useText(text)
    const names = useText(sectionText)

    return (
        <main className="page">
            <SectionTabs
                label={t.label}
                tabs={[
                    {
                        title: names.places.tasks,
                        path: '/practice',
                        isIndex: true,
                    },
                    {
                        title: names.places.cheatsheet,
                        path: '/practice/cheatsheet',
                    },
                ]}
            />

            <Outlet />
        </main>
    )
}


export default PracticeLayout
