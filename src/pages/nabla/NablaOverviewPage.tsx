import {
    BookOpen,
    Map,
    Sparkles,
    Star,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Link } from 'react-router'

import { nablaSections } from '../../data/nablaSections'


const moduleIcons: Record<string, LucideIcon> = {
    '/nabla/messier': Sparkles,
    '/nabla/stars': Star,
    '/nabla/skycharts': Map,
    '/nabla/theory': BookOpen,
}


function NablaOverviewPage() {
    return (
        <section className="nabla-overview">
            <div className="nabla-intro">
                <h2>Выберите режим подготовки</h2>
            </div>

            <div className="nabla-grid">
                {nablaSections.map((section) => (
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
                            Открыть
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
