/*
 * English version of skyChartSteps from ../nablaTheory.ts,
 * in the same order.
 */
const tex = String.raw


export const skyChartStepsEn: readonly string[] = [
    'Find one figure you are sure of (the Big Dipper, Cassiopeia, Orion, Leo or the Southern Cross) and move from it to the neighboring ones.',
    'Find the pole, draw the meridian through it and the center, and label N, E, S, W.',
    tex`Write down the coordinates of the center of the hemisphere: the declination equals the latitude and the right ascension equals the sidereal time. They are handy for checking everything else.`,
    'Place E1 and E2 at the east and west points, where the edge crosses the celestial equator.',
    'Draw the ecliptic through the zodiac constellations and the galactic equator through Cygnus, Cassiopeia, Auriga or the Southern Cross, and mark where they cross the edge: on a hemisphere the two crossings lie opposite each other.',
    'Mark ♈︎, ♎︎, ♋︎, ♑︎, Γ and ε, and list the ones that are not on the chart as absent.',
    tex`Go through the list of stars and Messier objects. At a northern latitude nothing south of $\delta = \varphi - 90^\circ$ is ever visible, and nothing north of $\delta = 90^\circ - \varphi$ ever sets.`,
    'As a check, the equator should pass through Orion’s Belt, Virgo and Aquila, and the ecliptic should pass near Regulus, Spica and Antares.',
]
