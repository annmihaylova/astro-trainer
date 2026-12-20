import {
    BookOpen,
    Map,
    Sparkles,
    Star,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Link } from 'react-router'

import { nablaSections } from '../../data/nablaSections'
import { defineText, useText } from '../../i18n/text'


const text = defineText({
    ru: {
        title: 'Выберите режим подготовки',
        open: 'Открыть',
    },
    en: {
        title: 'Choose what to practice',
        open: 'Open',
    },
})


const moduleIcons: Record<string, LucideIcon> = {
    '/nabla/messier': Sparkles,
    '/nabla/stars': Star,
    '/nabla/skycharts': Map,
    '/nabla/theory': BookOpen,
}


function NablaOverviewPage() {
    const t = useText(text)
    const sections = useText(nablaSections)

    return (
        <section className="nabla-overview">
            <div className="nabla-intro">
                <h2>{t.title}</h2>
            </div>

            <div className="nabla-grid">
                {sections.map((section) => (
                    <Link
                        className="nabla-module-card"
                        key={section.path}
                        to={section.path}
                    >
                        <div className="nabla-module-top">
                            <ModuleIcon path={section.path} />

                            <span className="nabla-module-type">
                                {section.type}
                            </span>
                        </div>

                        <h3>{section.title}</h3>
                        <p>{section.description}</p>

                        <span className="nabla-module-arrow">
                            {t.open}
                        </span>
                    </Link>
                ))}
            </div>
        </section>
    )
}


function ModuleIcon({
    path,
}: {
    path: string
}) {
    const Icon = moduleIcons[path] ?? BookOpen

    return (
        <span
            aria-hidden="true"
            className="section-icon section-icon--nabla"
        >
            <Icon
                size={20}
                strokeWidth={1.75}
            />
        </span>
    )
}


export default NablaOverviewPage
