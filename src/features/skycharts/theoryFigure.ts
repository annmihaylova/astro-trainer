import type { ReferencePointId } from './exercise'
import type { BoundaryCrossingGroupId } from './exerciseLabels'


/*
 * Описание рисунка для теории Наблы. Рисует его
 * components/TheorySkyChart.tsx той же проекцией,
 * что и тренажёр скайчартов.
 */
export type TheoryFigureChart =
    | {
          // Всё небо над горизонтом.
          latitudeDeg: number
          siderealTimeHours: number
      }
    | {
          // Круглый участок неба.
          centerRaHours: number
          centerDecDeg: number
          angularDiameterDeg: number
      }


export type TheoryLabelSide = 'right' | 'left' | 'above' | 'below'


export type TheorySkyPoint = {
    raHours: number
    decDeg: number
}


export type TheoryStarLabel = TheorySkyPoint & {
    text: string
    side: TheoryLabelSide
}


export type TheoryFigure = {
    id: string
    caption: string
    // Описание для программ чтения с экрана.
    alt: string
    chart: TheoryFigureChart
    // Поворот карты по часовой стрелке.
    turnDeg?: number
    // Созвездия, у которых рисуем линии.
    constellations?: readonly string[]
    labels?: readonly TheoryStarLabel[]
    crosses?: readonly TheorySkyPoint[]
    pole?: 'north' | 'south'
    // Стороны света по краю.
    directions?: boolean
    // Астрономический азимут по краю.
    azimuths?: boolean
    meridian?: boolean
    // Круги высоты 30° и 60°.
    altitudeRings?: boolean
    circles?: readonly BoundaryCrossingGroupId[]
    points?: readonly ReferencePointId[]
    // Вспомогательные ломаные.
    guides?: readonly (readonly TheorySkyPoint[])[]
    // Лучи из центра через точку до края.
    rays?: readonly TheorySkyPoint[]
}
