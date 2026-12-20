import {
    useState,
} from 'react'

import BlitzFormulaList from '../../components/BlitzFormulaList'
import BlitzFormulaTrainer from '../../components/BlitzFormulaTrainer'
import { defineText, useText } from '../../i18n/text'


const text = defineText({
    ru: {
        title: 'Формулы',
        reference: 'Справочные данные отбора',
        viewSwitch: 'Режим просмотра формул',
        cards: 'Карточки',
        list: 'Все формулы',
    },
    en: {
        title: 'Formulas',
        reference: 'Selection reference data',
        viewSwitch: 'Formula view',
        cards: 'Cards',
        list: 'All formulas',
    },
})


type FormulaView =
    | 'cards'
    | 'list'


const VIEW_STORAGE_KEY =
    'astro-trainer:blitz-formula-view:v1'


function loadView(): FormulaView {
    try {
        return localStorage.getItem(
            VIEW_STORAGE_KEY,
        ) === 'list'
            ? 'list'
            : 'cards'
    } catch {
        return 'cards'
    }
}


function BlitzFormulasPage() {
    const t = useText(text)
    const [view, setView] =
        useState<FormulaView>(
            loadView,
        )


    function changeView(
        nextView: FormulaView,
    ) {
        setView(nextView)

        try {
            localStorage.setItem(
                VIEW_STORAGE_KEY,
                nextView,
            )
        } catch {
            // Вид всё равно переключится.
        }
    }


    return (
        <section className="blitz-content-page">
            <div className="blitz-intro blitz-formulas-heading">
                <div>
                    <h2>{t.title}</h2>

                    <p className="blitz-reference-link">
                        <a
                            href="https://astroedu.ru/assets/problems/hq/constants.pdf"
                            rel="noreferrer"
                            target="_blank"
                        >
                            {t.reference}
                        </a>
                    </p>
                </div>

                <div
                    aria-label={t.viewSwitch}
                    className="blitz-formula-view-switch"
                    role="group"
                >
                    <button
                        aria-pressed={
                            view === 'cards'
                        }
                        className={
                            view === 'cards'
                                ? (
                                    'blitz-formula-view-button '
                                    + 'blitz-formula-view-button--active'
                                )
                                : 'blitz-formula-view-button'
                        }
                        onClick={() => {
                            changeView('cards')
                        }}
                        type="button"
                    >
                        {t.cards}
                    </button>

                    <button
                        aria-pressed={
                            view === 'list'
                        }
                        className={
                            view === 'list'
                                ? (
                                    'blitz-formula-view-button '
                                    + 'blitz-formula-view-button--active'
                                )
                                : 'blitz-formula-view-button'
                        }
                        onClick={() => {
                            changeView('list')
                        }}
                        type="button"
                    >
                        {t.list}
                    </button>
                </div>
            </div>

            {view === 'cards' ? (
                <BlitzFormulaTrainer />
            ) : (
                <BlitzFormulaList />
            )}
        </section>
    )
}


export default BlitzFormulasPage
