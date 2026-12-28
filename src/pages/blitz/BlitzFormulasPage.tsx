import { ExternalLink } from 'lucide-react'

import BlitzFormulaList from '../../components/BlitzFormulaList'
import { defineText, useText } from '../../i18n/text'


const text = defineText({
    ru: {
        title: 'Все формулы',
        reference: 'Справочные данные',
    },
    en: {
        title: 'All formulas',
        reference: 'Reference data',
    },
})


function BlitzFormulasPage() {
    const t = useText(text)

    return (
        <>
            <header className="page-header page-header--row">
                <h1>{t.title}</h1>

                <a
                    className="btn"
                    href="https://astroedu.ru/assets/problems/hq/constants.pdf"
                    rel="noreferrer"
                    target="_blank"
                >
                    <ExternalLink aria-hidden="true" size={16} />
                    {t.reference}
                </a>
            </header>

            <BlitzFormulaList />
        </>
    )
}


export default BlitzFormulasPage
