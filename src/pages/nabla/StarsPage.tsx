import { useEffect } from 'react'

import StarsTrainer from '../../components/StarsTrainer'
import { rememberTraining } from '../../progress/lastTraining'


function StarsPage() {
    useEffect(() => rememberTraining('stars'), [])

    return <StarsTrainer />
}


export default StarsPage
