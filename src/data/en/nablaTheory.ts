import type { TheoryTopicText } from '../theoryTopic'


/*
 * English text for the theory topics, keyed by topic id.
 * Figures follow the order of the topic's figures;
 * figure labels follow the order of the figure's labels.
 * Sky chart settings stay in the Russian file.
 */
export const nablaTheoryEn: Readonly<Record<string, TheoryTopicText>> = {
    "round-chart": {
        "title": "How a round sky chart works",
        "summary": "A hemisphere chart shows the whole sky above the horizon as seen from below.",
        "rules": [
            "The zenith is at the center, and the edge of the chart is the true horizon.",
            "With north at the top, east is on the left and west on the right, because the sky is viewed from below and a map of the Earth from above.",
            "The distance from the center is proportional to the zenith distance: halfway to the edge the altitude is $45^\\circ$, and at two thirds of the radius it is $30^\\circ$.",
            "A chart of part of the sky is built the same way, except that the given point is at the center and the radius equals half the field of view. A $180^\\circ$ field centered on $(\\alpha_0, \\delta_0)$ is the hemisphere for $\\varphi = \\delta_0$ and $S = \\alpha_0$."
        ],
        "figures": [
            {
                "caption": "The sky at $\\varphi = 55^\\circ$, $S = 6$ h. The dashed circles mark altitudes of $30^\\circ$ and $60^\\circ$.",
                "alt": "Round sky chart with the zenith at the center, the cardinal points around the edge and altitude circles at 30° and 60°.",
                "labels": [
                    "Capella",
                    "Procyon",
                    "Sirius",
                    "Regulus"
                ]
            }
        ],
        "formulas": [
            {
                "label": "Altitude from the distance r to the center, where R is the radius of the chart",
                "tex": "z = 90^\\circ\\,\\frac{r}{R}, \\qquad h = 90^\\circ - z = 90^\\circ\\left(1 - \\frac{r}{R}\\right)"
            }
        ],
        "example": {
            "task": "The radius of a hemisphere chart is 9 cm, and a star is 6 cm from the center. What is its altitude?",
            "solution": [
                "$z = 90^\\circ \\cdot 6/9 = 60^\\circ$, so $h = 30^\\circ$."
            ]
        }
    },
    "directions": {
        "title": "Cardinal points on a rotated chart",
        "summary": "North is not always at the top of a chart, and the celestial pole helps to find it.",
        "rules": [
            "The line through the celestial pole and the center of the chart (the zenith) is the local meridian.",
            "If the north celestial pole is visible, the end of the meridian nearer to it is the north point N, and the far end is S.",
            "If the south celestial pole is visible, it is the other way round: the near end is S, and the far end is N.",
            "East and west are the ends of the line perpendicular to the meridian. Going counterclockwise around the edge, the order is always N, E, S, W.",
            "As a check, the celestial equator passes exactly through E and W."
        ],
        "figures": [
            {
                "caption": "Northern hemisphere, rotated chart. The line through the pole P and the zenith is the meridian.",
                "alt": "Rotated chart of the northern sky: the meridian passes through the north celestial pole and the zenith, and N is on the edge nearer the pole."
            },
            {
                "caption": "Southern hemisphere: now the point next to the pole is S.",
                "alt": "Rotated chart of the southern sky: S is on the edge nearer the south celestial pole."
            }
        ],
        "formulas": [],
        "example": {
            "task": "Polaris is to the right of the center of the chart. Where is east?",
            "solution": [
                "The pole is to the right of the center, so N is on the right and S is on the left.",
                "E follows N counterclockwise. Going counterclockwise from the right edge leads to the top, so east is at the top and west at the bottom."
            ]
        }
    },
    "latitude": {
        "title": "Latitude from a chart",
        "summary": "The altitude of the celestial pole above the horizon equals the latitude.",
        "rules": [
            "The north celestial pole is visible for $\\varphi > 0$, and the south pole for $\\varphi < 0$. At the equator both lie on the horizon.",
            "The north pole is next to Polaris, about five Merak–Dubhe lengths from Dubhe. If the Big Dipper is low, Cassiopeia helps, since it lies on the opposite side of the pole.",
            "There is no bright star at the south pole. It lies on the extension of the long axis of the Southern Cross from Gacrux through Acrux, another 4.5 axis lengths beyond Acrux, and roughly halfway between Hadar and Achernar.",
            "The declination of the zenith also equals the latitude. If a familiar star is right at the center of the chart, then $\\varphi \\approx \\delta$.",
            "If the pole is hard to find, the latitude can be found from a star on the meridian, using its declination and zenith distance."
        ],
        "figures": [
            {
                "caption": "$\\varphi = 40^\\circ$: the line from Merak to Dubhe leads to Polaris.",
                "alt": "The line from Merak through Dubhe leads to Polaris.",
                "labels": [
                    "Dubhe",
                    "Merak"
                ]
            },
            {
                "caption": "$\\varphi = -35^\\circ$: the axis of the Southern Cross and the pair Hadar–Achernar point to the south pole.",
                "alt": "The axis of the Southern Cross and the segment between Hadar and Achernar point to the south celestial pole.",
                "labels": [
                    "Hadar",
                    "Achernar",
                    "Gacrux"
                ]
            }
        ],
        "formulas": [
            {
                "label": "From the distance between the pole and the center of the chart",
                "tex": "|\\varphi| = h_P = 90^\\circ\\left(1 - \\frac{r_P}{R}\\right)"
            },
            {
                "label": "From a star at upper culmination, south of the zenith and north of the zenith",
                "tex": "\\varphi = \\delta + z_S, \\qquad \\varphi = \\delta - z_N"
            }
        ],
        "example": {
            "task": "On a chart of radius 9 cm the pole cannot be found, but Regulus ($\\delta = +12^\\circ$) is on the meridian south of the zenith, 4.3 cm from the center. What is the latitude?",
            "solution": [
                "$z = 90^\\circ \\cdot 4.3/9 = 43^\\circ$.",
                "Regulus is south of the zenith, so $\\varphi = 12^\\circ + 43^\\circ = 55^\\circ$."
            ]
        }
    },
    "sidereal-time": {
        "title": "Sidereal time from a chart",
        "summary": "The sidereal time equals the right ascension of the stars on the meridian.",
        "rules": [
            "Stars on the meridian between the pole and the far edge of the chart are at upper culmination and have $\\alpha = S$.",
            "Between the pole and the near edge they are at lower culmination, where $\\alpha = S \\pm 12$ h.",
            "If the meridian is empty, the sidereal time is estimated from two bright stars on either side of it by dividing the interval by eye. Stars close to the pole are no good for this, because the hour circles converge there.",
            "East of the meridian the right ascension is greater than $S$, and west of it smaller.",
            "The trainer accepts answers within $0.5$ h for time and $5^\\circ$ for latitude."
        ],
        "figures": [
            {
                "caption": "$S = 11$ h: the meridian passes through Dubhe and Merak, between Regulus (10.1 h) and Denebola (11.8 h).",
                "alt": "The meridian passes through Dubhe and Merak, between Regulus and Denebola.",
                "labels": [
                    "Dubhe",
                    "Merak",
                    "Regulus",
                    "Denebola"
                ]
            }
        ],
        "table": {
            "head": [
                "α, h",
                "On the meridian",
                "δ"
            ],
            "rows": [
                [
                    "0.1–0.2",
                    "Caph, Alpheratz, Algenib",
                    "+59°, +29°, +15°"
                ],
                [
                    "2.1",
                    "Hamal",
                    "+23°"
                ],
                [
                    "3.8",
                    "Pleiades",
                    "+24°"
                ],
                [
                    "4.6",
                    "Aldebaran",
                    "+17°"
                ],
                [
                    "5.2–5.3",
                    "Rigel, Capella",
                    "−8°, +46°"
                ],
                [
                    "5.6",
                    "Alnilam (middle of Orion's Belt)",
                    "−1°"
                ],
                [
                    "5.9",
                    "Betelgeuse",
                    "+7°"
                ],
                [
                    "6.8",
                    "Sirius",
                    "−17°"
                ],
                [
                    "7.7–7.8",
                    "Procyon, Pollux",
                    "+5°, +28°"
                ],
                [
                    "10.1",
                    "Regulus",
                    "+12°"
                ],
                [
                    "11.0–11.1",
                    "Merak, Dubhe",
                    "+56°, +62°"
                ],
                [
                    "11.8",
                    "Denebola",
                    "+15°"
                ],
                [
                    "12.4–12.5",
                    "Acrux, Gacrux",
                    "−63°, −57°"
                ],
                [
                    "13.4",
                    "Spica",
                    "−11°"
                ],
                [
                    "14.3",
                    "Arcturus",
                    "+19°"
                ],
                [
                    "16.5",
                    "Antares",
                    "−26°"
                ],
                [
                    "18.6",
                    "Vega",
                    "+39°"
                ],
                [
                    "19.8",
                    "Altair",
                    "+9°"
                ],
                [
                    "20.7",
                    "Deneb",
                    "+45°"
                ],
                [
                    "23.0–23.1",
                    "Fomalhaut, Scheat, Markab",
                    "−30°, +28°, +15°"
                ]
            ]
        },
        "formulas": [
            {
                "label": "The hour angle t is measured westward from upper culmination",
                "tex": "S = \\alpha + t"
            }
        ],
        "example": {
            "task": "There are no bright stars on the meridian south of the zenith. Arcturus is slightly west of the meridian, and Antares is east of it and twice as far away. Estimate the sidereal time.",
            "solution": [
                "Arcturus is at $14.3$ h and Antares at $16.5$ h, so they are $2.2$ h apart.",
                "The meridian is a third of the way from Arcturus: $S \\approx 14.3 + 0.7 = 15$ h."
            ]
        }
    },
    "horizontal-coordinates": {
        "title": "Azimuth and altitude of a star",
        "summary": "The altitude follows from the distance to the center, and the azimuth from the direction to the edge.",
        "rules": [
            "Tests ask for the astronomical azimuth, measured from the south point towards the west: S is $0^\\circ$, W is $90^\\circ$, N is $180^\\circ$, E is $270^\\circ$.",
            "The geographic azimuth is measured from north towards east and differs by $180^\\circ$, so check which of the two the problem asks for.",
            "The azimuth is measured counterclockwise from S to the ray drawn from the center through the star to the edge.",
            "A quick check: in the western half $A$ is between $0^\\circ$ and $180^\\circ$, in the eastern half between $180^\\circ$ and $360^\\circ$."
        ],
        "figures": [
            {
                "caption": "$\\varphi = 55^\\circ$, $S = 6$ h. The astronomical azimuth is marked around the edge. Regulus has $A \\approx 286^\\circ$, $h \\approx 26^\\circ$.",
                "alt": "Chart with the astronomical azimuth marked around the edge: south 0°, west 90°, north 180°, east 270°. Regulus is in the southeast.",
                "labels": [
                    "Regulus",
                    "Sirius"
                ]
            }
        ],
        "formulas": [
            {
                "label": "The two azimuths",
                "tex": "A_{\\text{geo}} = A_{\\text{astr}} \\pm 180^\\circ"
            },
            {
                "label": "Altitude from equatorial coordinates",
                "tex": "\\sin h = \\sin\\varphi\\sin\\delta + \\cos\\varphi\\cos\\delta\\cos t"
            }
        ],
        "example": {
            "task": "A star is $0.7$ of the radius from the center, and the ray to it passes $16^\\circ$ south of the east point. Find $h$ and the astronomical azimuth.",
            "solution": [
                "$h = 90^\\circ(1 - 0.7) = 27^\\circ$.",
                "At the east point $A = 270^\\circ$, and towards the south the azimuth grows to $360^\\circ$, so $A = 270^\\circ + 16^\\circ = 286^\\circ$."
            ]
        }
    },
    "equatorial-coordinates": {
        "title": "Equatorial coordinates of a point",
        "summary": "The coordinates of a point are measured from nearby stars whose coordinates are known.",
        "rules": [
            "First find the direction to the north celestial pole, towards which the declination increases. The right ascension increases to the east, that is, to the left when north is at the top.",
            "The Square of Pegasus makes a convenient ruler. Its right side (Scheat and Markab) is at $23.1$ h, and its left side (Alpheratz and Algenib) at $0.2$ h. The bottom is at $+15^\\circ$, and the top at $+28^\\circ$…$+29^\\circ$.",
            "Caph, Alpheratz and Algenib lie along $\\alpha = 0$ h. Mintaka (the northernmost star of Orion's Belt) and Sadalmelik lie almost on the equator.",
            "An hour of right ascension equals $15^\\circ$ only on the equator; at a declination of $60^\\circ$ it is half as long."
        ],
        "figures": [
            {
                "caption": "The Square of Pegasus as a ruler, north at the top. The cross marks the point from the example.",
                "alt": "The Square of Pegasus with labeled stars and a cross inside it.",
                "labels": [
                    "Alpheratz",
                    "Algenib",
                    "Markab",
                    "Scheat"
                ]
            }
        ],
        "formulas": [
            {
                "label": "Arc between two points at the same declination",
                "tex": "\\Delta\\theta \\approx 15^\\circ\\,\\Delta\\alpha[\\text{h}]\\,\\cos\\delta"
            }
        ],
        "example": {
            "task": "The cross in the figure is 0.4 of the Square's width from its right side and 0.4 of its height from its bottom side. Estimate its coordinates.",
            "solution": [
                "The width is $1.1$ h (from $23.1$ h to $0.2$ h), so $\\alpha \\approx 23.1 + 0.4 \\cdot 1.1 \\approx 23.5$ h.",
                "The height is about $13^\\circ$, so $\\delta \\approx 15^\\circ + 0.4 \\cdot 13^\\circ \\approx 20^\\circ$."
            ]
        }
    },
    "reference-points": {
        "title": "The points ♈︎, ♎︎, ♋︎, ♑︎, Γ and ε",
        "summary": "The six points from the first task of a sky chart, each with its own landmark.",
        "rules": [
            "♈︎ and ♎︎ are the equinoxes, where the ecliptic crosses the celestial equator. ♋︎ and ♑︎ are the solstices, the northernmost and southernmost points of the ecliptic.",
            "Because of precession the points have moved out of the constellations they are named after: ♈︎ is in Pisces, ♎︎ in Virgo, ♋︎ in Taurus near the border with Gemini, and ♑︎ in Sagittarius.",
            "Γ is the intersection of the galactic equator with the celestial equator, and ε is the intersection of the ecliptic with the galactic equator.",
            "Γ and ε each have a second point on the opposite side of the sky: in Monoceros (6ʰ51ᵐ, 0°) and near ♋︎. The selection papers and the trainer mark only the ones in Aquila and Sagittarius.",
            "ε almost coincides with ♑︎, so both marks go in the same place."
        ],
        "figures": [
            {
                "caption": "$S = 3$ h: ♈︎ and ♋︎ are visible. On the edge, E marks the equator and ε the ecliptic.",
                "alt": "Chart with the celestial equator and the ecliptic, marking the vernal equinox and the June solstice."
            },
            {
                "caption": "$S = 15.5$ h: ♎︎, Γ, and ♑︎ together with ε are visible. On the edge, Γ marks the galactic equator.",
                "alt": "Chart with the celestial equator, the ecliptic and the galactic equator, marking ♎︎, ♑︎, ε and Γ."
            }
        ],
        "table": {
            "head": [
                "Point",
                "α",
                "δ",
                "Constellation",
                "How to find it"
            ],
            "rows": [
                [
                    "♈︎",
                    "0ʰ",
                    "0°",
                    "Pisces",
                    "Extend the left side of the Square of Pegasus (Alpheratz–Algenib) downward by its own length"
                ],
                [
                    "♎︎",
                    "12ʰ",
                    "0°",
                    "Virgo",
                    "Between β and η Virginis, closer to β"
                ],
                [
                    "♋︎",
                    "6ʰ",
                    "+23.4°",
                    "Taurus",
                    "Near M35, at the feet of Gemini, west of η Geminorum"
                ],
                [
                    "♑︎",
                    "18ʰ",
                    "−23.4°",
                    "Sagittarius",
                    "Near M20, just north of M8, above the spout of the Teapot"
                ],
                [
                    "Γ",
                    "18ʰ51ᵐ",
                    "0°",
                    "Aquila",
                    "6° north of M11, not far from λ Aquilae"
                ],
                [
                    "ε",
                    "18ʰ00ᵐ",
                    "−23.4°",
                    "Sagittarius",
                    "In the same place as ♑︎"
                ]
            ]
        },
        "formulas": [],
        "example": {
            "task": "A hemisphere chart is drawn for $\\varphi = 23^\\circ$, $S = 6$ h. Which of the six points does it show?",
            "solution": [
                "The zenith has coordinates $(\\alpha, \\delta) = (S, \\varphi) = (6\\ \\text{h}, 23^\\circ)$, which is almost exactly ♋︎.",
                "♑︎ and ε are on the opposite side of the sky, and Γ is also below the horizon.",
                "♈︎ and ♎︎ differ from the zenith by $6$ h in right ascension and lie on the equator, so both fall exactly on the horizon: ♎︎ is rising at E, and ♈︎ is setting at W."
            ]
        }
    },
    "great-circles": {
        "title": "The equator, the ecliptic and the galactic equator",
        "summary": "The second task of a sky chart: where these three circles cross the edge of the chart.",
        "rules": [
            "All three are great circles, so each of them crosses the edge of the hemisphere at two diametrically opposite points.",
            "At any latitude except the poles, the celestial equator crosses the edge at E and W. It crosses the meridian at a distance $|\\varphi|$ from the zenith.",
            "The equator runs through Pisces, Cetus, Taurus, Eridanus, Orion's Belt, Monoceros, Canis Minor, Hydra, Sextans, Leo, Virgo, Serpens, Ophiuchus, Aquila and Aquarius.",
            "The ecliptic runs through the zodiac constellations and Ophiuchus. The Pleiades, Aldebaran, Pollux, Regulus, Spica, Antares and Nunki lie close to it.",
            "The galactic equator runs through Sagittarius, Scutum, Aquila, Vulpecula, Cygnus, Cassiopeia, Perseus, Auriga, the edge of Taurus and Gemini, Monoceros, Puppis, Vela, Carina, Crux, Centaurus, Norma and Scorpius. It passes close to Deneb, Capella and Acrux, and between Sirius and Procyon.",
            "On a chart smaller than a hemisphere the crossing points are not opposite each other, and a circle may miss the chart altogether."
        ],
        "figures": [
            {
                "caption": "$\\varphi = 45^\\circ$, $S = 20$ h. E marks the celestial equator, ε the ecliptic, and Γ the galactic equator.",
                "alt": "Chart with three great circles and the points where they cross the edge."
            }
        ],
        "formulas": [
            {
                "label": "Inclination to the celestial equator of the ecliptic and of the galactic equator",
                "tex": "\\varepsilon \\approx 23.4^\\circ, \\qquad i_{\\text{gal}} \\approx 62.9^\\circ"
            }
        ],
        "example": {
            "task": "A hemisphere chart has $S = 18$ h. Where does the ecliptic cross the edge?",
            "solution": [
                "At $S = 18$ h the point ♈︎ is rising at E ($t = 18$ h), and ♎︎ is setting at W ($t = 6$ h).",
                "Both lie on the ecliptic, so it crosses the edge at the same points as the equator. The same is true at $S = 6$ h."
            ]
        }
    },
    "season": {
        "title": "Season, date and time from a chart",
        "summary": "The sidereal time, the date and the clock time are related, so any two of them give the third.",
        "rules": [
            "At local midnight the sidereal time depends only on the date: it is $0$ h around September 22 and then grows by $2$ h each month, or by almost $4$ minutes a day.",
            "The season at midnight can be told from what is on the meridian south of the zenith (see the table).",
            "The local mean time equals the difference between $S$ and the sidereal time at midnight on that date.",
            "To get clock time, add the time zone number and subtract the longitude in hours: for Moscow ($37.6^\\circ$ E, UTC+3) this gives $+0.5$ h, and for Saint Petersburg ($30.3^\\circ$ E) $+1$ h.",
            "The full Moon is opposite the Sun, so the longitude of the Sun equals the Moon's ecliptic longitude minus $180^\\circ$, and the longitude of the Sun gives the date."
        ],
        "table": {
            "head": [
                "Date",
                "λ of the Sun",
                "S at midnight",
                "Due south at midnight"
            ],
            "rows": [
                [
                    "March 21",
                    "0°",
                    "12 h",
                    "Virgo, Corvus, Ursa Major high up"
                ],
                [
                    "June 22",
                    "90°",
                    "18 h",
                    "Ophiuchus, Sagittarius, Vega"
                ],
                [
                    "September 22",
                    "180°",
                    "0 h",
                    "Square of Pegasus, Pisces, Andromeda"
                ],
                [
                    "December 22",
                    "270°",
                    "6 h",
                    "Orion, Gemini, Capella"
                ]
            ]
        },
        "formulas": [
            {
                "label": "Local mean time T, where N is the number of days after September 22",
                "tex": "T \\approx S - S_0, \\qquad S_0 \\approx 3.94\\ \\text{min} \\cdot N"
            },
            {
                "label": "Clock time in the UTC+n zone at east longitude λ",
                "tex": "T_n = T + n - \\frac{\\lambda}{15^\\circ}"
            },
            {
                "label": "Longitude of the Sun, where M is the number of days after March 21",
                "tex": "\\lambda_\\odot \\approx 0.986^\\circ \\cdot M"
            }
        ],
        "example": {
            "task": "1) A chart of the Moscow sky on November 1 has $S = 22$ h. What time does the clock show? 2) When is the full Moon near the Pleiades ($\\lambda \\approx 60^\\circ$)?",
            "solution": [
                "From September 22 to November 1 there are $40$ days, so $S_0 \\approx 40 \\cdot 3.94 \\approx 158$ min $\\approx 2.6$ h.",
                "$T \\approx 22 - 2.6 = 19.4$ h, and the clock shows $19.4 + 0.5 = 19.9$ h, or about 19:50.",
                "With the Moon near the Pleiades, $\\lambda_\\odot = 60^\\circ - 180^\\circ + 360^\\circ = 240^\\circ$. This is $240/0.986 \\approx 243$ days after March 21, around November 20."
            ]
        }
    }
}
