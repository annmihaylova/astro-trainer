import { useEffect } from 'react'

import MessierTrainer from '../../components/MessierTrainer'
import { rememberTraining } from '../../progress/lastTraining'


function MessierPage() {
    useEffect(() => rememberTraining('messier'), [])

    return <MessierTrainer />
}


export default MessierPage
