import { useEffect } from 'react'

import BlitzFormulaTrainer from '../../components/BlitzFormulaTrainer'
import { rememberTraining } from '../../progress/lastTraining'


function BlitzCardsPage() {
    useEffect(() => rememberTraining('blitz'), [])

    return <BlitzFormulaTrainer />
}


export default BlitzCardsPage
