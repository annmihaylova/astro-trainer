import type { TheoryTopicText } from '../theoryTopic'


/*
 * English text for the theory topics, keyed by topic id.
 * Figures follow the order of the topic's figures;
 * figure labels follow the order of the figure's labels.
 * Sky chart settings stay in the Russian file.
 */
export const blitzMethodsEn: Readonly<Record<string, TheoryTopicText>> = {
    "units": {
        "title": "Units and small angles",
        "summary": "Half of a blitz test comes down to converting units and the small-angle rule.",
        "rules": [
            "For $d \\ll D$ the angle in radians is $\\theta \\approx d/D$; $1\\ \\text{rad} = 206\\,265''$.",
            "A convenient form: 1 AU seen from a distance of 1 pc subtends $1''$, so $\\theta[''] = d[\\text{AU}]\\,/\\,D[\\text{pc}]$.",
            "$1\\ \\text{AU/yr} \\approx 4.74\\ \\text{km/s}$, which is where the factor 4.74 in the tangential velocity comes from.",
            "Check the dimensions of the answer: extra units in an estimate mean that a factor has been lost somewhere."
        ],
        "formulas": [
            {
                "label": "Small angle",
                "tex": "\\theta[''] = 206\\,265\\,\\frac{d}{D} = \\frac{d[\\text{AU}]}{D[\\text{pc}]}"
            },
            {
                "label": "Tangential velocity",
                "tex": "v_t[\\text{km/s}] = 4.74\\,\\mu[''/\\text{yr}]\\;D[\\text{pc}]"
            }
        ],
        "example": {
            "task": "A star at a distance of 50 pc has a proper motion of $0.2''$/yr. What is its tangential velocity?",
            "solution": [
                "$v_t = 4.74 \\cdot 0.2 \\cdot 50 \\approx 47$ km/s."
            ]
        }
    },
    "logarithms": {
        "title": "Logarithms and magnitudes",
        "summary": "Magnitudes form a logarithmic scale, so only fluxes can be added.",
        "rules": [
            "A difference in magnitudes is a ratio of fluxes: $5^m$ means a factor of 100, and $1^m$ a factor of about 2.512.",
            "Useful values: $\\lg 2 \\approx 0.301$, $\\lg 3 \\approx 0.477$, $\\ln 10 \\approx 2.303$.",
            "The brightness of several sources adds up in fluxes: convert each magnitude to $10^{-0.4m}$, add them, and convert the sum back to a magnitude.",
            "Two identical stars are brighter than one by $2.5\\lg 2 \\approx 0.75^m$."
        ],
        "formulas": [
            {
                "label": "Pogson's formula",
                "tex": "m_1 - m_2 = -2.5\\lg\\frac{F_1}{F_2}"
            },
            {
                "label": "Combined magnitude",
                "tex": "m = -2.5\\lg\\sum_i 10^{-0.4 m_i}"
            },
            {
                "label": "Distance modulus",
                "tex": "m - M = 5\\lg d[\\text{pc}] - 5"
            }
        ],
        "example": {
            "task": "A double star has components of $3.0^m$ and $4.0^m$. What is its combined magnitude?",
            "solution": [
                "Factor out the flux of the brighter component: $m = 3.0 - 2.5\\lg\\left(1 + 10^{-0.4}\\right) = 3.0 - 2.5\\lg 1.398$.",
                "$\\lg 1.398 \\approx 0.146$, so $m \\approx 3.0 - 0.36 = 2.64^m$."
            ]
        }
    },
    "small-quantities": {
        "title": "Small quantities and differentials",
        "summary": "When a quantity changes by a few percent, it is easier to calculate the change itself.",
        "rules": [
            "For $|x| \\ll 1$: $(1+x)^n \\approx 1 + nx$, $\\sqrt{1+x} \\approx 1 + x/2$, $\\frac{1}{1+x} \\approx 1 - x$.",
            "For angles in radians, $\\sin x \\approx \\tan x \\approx x$ and $\\cos x \\approx 1 - x^2/2$; also $e^x \\approx 1 + x$ and $\\ln(1+x) \\approx x$.",
            "A small change in a function: $\\Delta f \\approx f'(x)\\,\\Delta x$.",
            "For $f \\propto x^a y^b$ the relative changes add up, weighted by the exponents."
        ],
        "formulas": [
            {
                "label": "Power-law dependence",
                "tex": "f \\propto x^a y^b \\;\\Rightarrow\\; \\frac{\\Delta f}{f} \\approx a\\,\\frac{\\Delta x}{x} + b\\,\\frac{\\Delta y}{y}"
            }
        ],
        "example": {
            "task": "The radius of a star has grown by 2 %, and its temperature has dropped by 1 %. How has its luminosity changed?",
            "solution": [
                "$L \\propto R^2 T^4$, so $\\frac{\\Delta L}{L} \\approx 2 \\cdot 2\\% + 4 \\cdot (-1\\%) = 0$.",
                "The luminosity has hardly changed."
            ]
        }
    },
    "scaling": {
        "title": "Ratios instead of substitution",
        "summary": "When a problem asks “by what factor”, the constants cancel and there is no need to substitute them.",
        "rules": [
            "Divide the formula for one case by the same formula for the other, and everything that does not change cancels out.",
            "First find how the answer depends on the data ($\\propto$), and then substitute one known value (the “calibration”).",
            "In units of AU, years and $M_\\odot$, Kepler's third law contains no $G$.",
            "In solar units, $L/L_\\odot = (R/R_\\odot)^2\\,(T/T_\\odot)^4$."
        ],
        "formulas": [
            {
                "label": "Kepler's third law in convenient units",
                "tex": "T^2[\\text{yr}] = \\frac{a^3[\\text{AU}]}{M_1 + M_2\\,[M_\\odot]}"
            },
            {
                "label": "Luminosity in solar units",
                "tex": "\\frac{L}{L_\\odot} = \\left(\\frac{R}{R_\\odot}\\right)^2 \\left(\\frac{T}{T_\\odot}\\right)^4"
            }
        ],
        "example": {
            "task": "Satellite A moves in a circular orbit with a radius of 4 planetary radii, and satellite B orbits just above the surface. By what factor is the period of A longer?",
            "solution": [
                "$T \\propto r^{3/2}$, so $T_A/T_B = 4^{3/2} = 8$."
            ]
        }
    },
    "vectors": {
        "title": "Vectors",
        "summary": "Angles between directions, the normal to the orbital plane, and projections.",
        "rules": [
            "The dot product gives the angle and the projection: $\\vec a \\cdot \\vec b = a_x b_x + a_y b_y + a_z b_z = ab\\cos\\theta$.",
            "The cross product is perpendicular to both vectors, and its magnitude $ab\\sin\\theta$ is the area of the parallelogram they span.",
            "The angular momentum $\\vec h = \\vec r \\times \\vec v$ is perpendicular to the orbital plane, so the inclination is given by $\\cos i = h_z / h$.",
            "The direction to a celestial object is the unit vector $(\\cos\\delta\\cos\\alpha,\\ \\cos\\delta\\sin\\alpha,\\ \\sin\\delta)$."
        ],
        "formulas": [
            {
                "label": "Dot product",
                "tex": "\\cos\\theta = \\frac{\\vec a \\cdot \\vec b}{ab}"
            },
            {
                "label": "Cross product",
                "tex": "\\vec a \\times \\vec b = \\begin{pmatrix} a_y b_z - a_z b_y \\\\ a_z b_x - a_x b_z \\\\ a_x b_y - a_y b_x \\end{pmatrix}"
            },
            {
                "label": "Angular distance between two objects",
                "tex": "\\cos\\theta = \\sin\\delta_1\\sin\\delta_2 + \\cos\\delta_1\\cos\\delta_2\\cos(\\alpha_1 - \\alpha_2)"
            }
        ],
        "example": {
            "task": "Find the angular distance between the points $(\\alpha = 0^\\circ, \\delta = 0^\\circ)$ and $(\\alpha = 60^\\circ, \\delta = 30^\\circ)$.",
            "solution": [
                "The vectors are $(1, 0, 0)$ and $(\\cos 30^\\circ\\cos 60^\\circ,\\ \\cos 30^\\circ\\sin 60^\\circ,\\ \\sin 30^\\circ) = (0.433,\\ 0.750,\\ 0.500)$.",
                "Their dot product is $0.433$, so $\\theta = \\arccos 0.433 \\approx 64.3^\\circ$."
            ]
        }
    },
    "rotation-matrices": {
        "title": "Rotation matrices",
        "summary": "Transformations between the equatorial, ecliptic and orbital coordinate systems.",
        "rules": [
            "The matrix $R_x(\\theta)$ rotates a vector by an angle $\\theta$ about the $x$ axis, counterclockwise as seen from the tip of the axis.",
            "The coordinates of the same vector in axes rotated by $\\theta$ are given by the inverse matrix $R(-\\theta) = R(\\theta)^{\\mathsf T}$.",
            "The ecliptic system is the equatorial system rotated about the $x$ axis (the direction to the vernal equinox) by $\\varepsilon \\approx 23.44^\\circ$.",
            "The order of rotations matters, because matrices do not commute. To go from the orbital plane to the ecliptic, rotate by $\\omega$ first, then by $i$, then by $\\Omega$."
        ],
        "formulas": [
            {
                "label": "Rotation about the x axis",
                "tex": "R_x(\\theta) = \\begin{pmatrix} 1 & 0 & 0 \\\\ 0 & \\cos\\theta & -\\sin\\theta \\\\ 0 & \\sin\\theta & \\cos\\theta \\end{pmatrix}"
            },
            {
                "label": "Rotation about the z axis",
                "tex": "R_z(\\theta) = \\begin{pmatrix} \\cos\\theta & -\\sin\\theta & 0 \\\\ \\sin\\theta & \\cos\\theta & 0 \\\\ 0 & 0 & 1 \\end{pmatrix}"
            },
            {
                "label": "Equatorial → ecliptic",
                "tex": "\\vec r_{\\rm ecl} = R_x(-\\varepsilon)\\,\\vec r_{\\rm eq}"
            },
            {
                "label": "The same in components (x does not change)",
                "tex": "y' = y\\cos\\varepsilon + z\\sin\\varepsilon,\\qquad z' = -y\\sin\\varepsilon + z\\cos\\varepsilon"
            },
            {
                "label": "From the orbital plane to the ecliptic",
                "tex": "\\vec r = R_z(\\Omega)\\,R_x(i)\\,R_z(\\omega) \\begin{pmatrix} r\\cos\\nu \\\\ r\\sin\\nu \\\\ 0 \\end{pmatrix}"
            }
        ],
        "example": {
            "task": "Find the ecliptic latitude of a star with $\\alpha = 6^{\\rm h}$, $\\delta = +30^\\circ$.",
            "solution": [
                "$\\alpha = 90^\\circ$, so $\\vec r_{\\rm eq} = (0,\\ \\cos 30^\\circ,\\ \\sin 30^\\circ) = (0,\\ 0.866,\\ 0.500)$.",
                "$z' = -0.866 \\cdot \\sin 23.44^\\circ + 0.500 \\cdot \\cos 23.44^\\circ = -0.344 + 0.459 = 0.114$, $\\beta = \\arcsin 0.114 \\approx 6.6^\\circ$.",
                "Check: at $\\alpha = 6^{\\rm h}$ the star lies on the solstitial colure, and $\\beta = \\delta - \\varepsilon = 6.56^\\circ$."
            ]
        }
    },
    "spherical-trigonometry": {
        "title": "Spherical trigonometry",
        "summary": "Triangles on the celestial sphere and on the surfaces of planets.",
        "rules": [
            "The sides of a spherical triangle are arcs of great circles and are measured in angles.",
            "The parallactic triangle pole–zenith–object has sides $90^\\circ - \\varphi$, $90^\\circ - \\delta$ and $z$; its angle at the pole is the hour angle $t$.",
            "The shortest path on the surface of a sphere is a great-circle arc of length $R\\theta$; the path along a parallel is longer.",
            "The area of a spherical triangle is expressed through the spherical excess $A + B + C - \\pi$."
        ],
        "formulas": [
            {
                "label": "Law of cosines",
                "tex": "\\cos a = \\cos b\\cos c + \\sin b\\sin c\\cos A"
            },
            {
                "label": "Law of sines",
                "tex": "\\frac{\\sin a}{\\sin A} = \\frac{\\sin b}{\\sin B} = \\frac{\\sin c}{\\sin C}"
            },
            {
                "label": "Altitude of an object",
                "tex": "\\cos z = \\sin\\varphi\\sin\\delta + \\cos\\varphi\\cos\\delta\\cos t"
            },
            {
                "label": "Area of a triangle",
                "tex": "S = R^2\\,(A + B + C - \\pi)"
            }
        ],
        "example": {
            "task": "What is the shortest distance over the Earth's surface between the points $(\\varphi = 60^\\circ, \\lambda = 30^\\circ)$ and $(\\varphi = 60^\\circ, \\lambda = 90^\\circ)$?",
            "solution": [
                "$\\cos\\theta = \\sin^2 60^\\circ + \\cos^2 60^\\circ \\cos 60^\\circ = 0.75 + 0.125 = 0.875$, $\\theta \\approx 29.0^\\circ = 0.505$ rad.",
                "$L = R\\theta \\approx 6371 \\cdot 0.505 \\approx 3220$ km. The path along the parallel is longer: $R \\cdot 60^\\circ \\cdot \\cos 60^\\circ \\approx 3340$ km."
            ]
        }
    },
    "plane-geometry": {
        "title": "Plane geometry",
        "summary": "Sun–Earth–planet triangles, the horizon, shadows and tangents.",
        "rules": [
            "The laws of cosines and sines solve almost any problem about planetary configurations.",
            "An inferior planet appears farthest from the Sun when the line of sight is tangent to its orbit: $\\sin\\varepsilon_{\\max} = a/a_\\oplus$.",
            "The distance to the horizon from a height $h \\ll R$ is $d \\approx \\sqrt{2Rh}$; the angular radius of a planet seen from a height $h$ is given by $\\sin\\rho = R/(R+h)$.",
            "Similar triangles and tangents to spheres help in problems about shadows and eclipses."
        ],
        "formulas": [
            {
                "label": "Law of cosines",
                "tex": "c^2 = a^2 + b^2 - 2ab\\cos C"
            },
            {
                "label": "Distance to the horizon",
                "tex": "d = \\sqrt{(R+h)^2 - R^2} \\approx \\sqrt{2Rh}"
            }
        ],
        "example": {
            "task": "What is the greatest elongation of Venus ($a = 0.723$ AU) if the orbits are circular?",
            "solution": [
                "$\\sin\\varepsilon_{\\max} = 0.723$, $\\varepsilon_{\\max} \\approx 46.3^\\circ$."
            ]
        }
    },
    "graphs": {
        "title": "Graphs and linearization",
        "summary": "To read a law off a graph, turn the graph into a straight line.",
        "rules": [
            "A power law $y = Ax^n$ is a straight line in the coordinates $\\lg y$ versus $\\lg x$, with slope $n$.",
            "An exponential $y = Ae^{-x/x_0}$ is a straight line in the coordinates $\\ln y$ versus $x$, with slope $-1/x_0$ (in $\\lg y$ the slope is $-0.434/x_0$).",
            "The slope is best measured from two points on the line that are far apart.",
            "The magnitude axis is already logarithmic: a straight line $m(\\lg t)$ means a power law for the flux."
        ],
        "formulas": [
            {
                "label": "Exponent from two points",
                "tex": "n = \\frac{\\lg y_2 - \\lg y_1}{\\lg x_2 - \\lg x_1}"
            },
            {
                "label": "Time for a decrease by a factor of e",
                "tex": "x_0 = \\frac{x_2 - x_1}{\\ln(y_1/y_2)}"
            }
        ],
        "example": {
            "task": "The flux from a source decays exponentially and halves in 3 days. How long does it take to fall by a factor of e?",
            "solution": [
                "$x_0 = 3 / \\ln 2 \\approx 4.3$ days."
            ]
        }
    },
    "errors": {
        "title": "Uncertainties and statistics",
        "summary": "How uncertainties in the data propagate into the answer, and how long an observation has to be.",
        "rules": [
            "For sums and differences the squares of the absolute uncertainties add up; for products of powers the squares of the relative uncertainties add up, weighted by the exponents.",
            "Photon counts follow Poisson statistics: $\\sigma_N = \\sqrt N$, and the signal-to-noise ratio is $\\sqrt N$.",
            "To double the signal-to-noise ratio, the exposure has to be 4 times longer.",
            "The mean of $n$ independent measurements is $\\sqrt n$ times more precise than a single measurement."
        ],
        "formulas": [
            {
                "label": "General case",
                "tex": "\\sigma_f^2 = \\sum_i \\left(\\frac{\\partial f}{\\partial x_i}\\right)^2 \\sigma_i^2"
            },
            {
                "label": "Product of powers",
                "tex": "f = x^a y^b:\\quad \\left(\\frac{\\sigma_f}{f}\\right)^2 = a^2\\left(\\frac{\\sigma_x}{x}\\right)^2 + b^2\\left(\\frac{\\sigma_y}{y}\\right)^2"
            },
            {
                "label": "Distance from the distance modulus",
                "tex": "\\frac{\\sigma_d}{d} = \\frac{\\ln 10}{5}\\,\\sigma_{m-M} \\approx 0.46\\,\\sigma_{m-M}"
            }
        ],
        "example": {
            "task": "The parallax of a star is $10 \\pm 1$ mas. What is its distance, and what is the uncertainty?",
            "solution": [
                "$d = 1/\\varpi = 100$ pc. Since $d \\propto \\varpi^{-1}$, $\\sigma_d/d = \\sigma_\\varpi/\\varpi = 10\\%$.",
                "$d = 100 \\pm 10$ pc."
            ]
        }
    },
    "integrals": {
        "title": "Integrals and averages",
        "summary": "Mass from a density profile, power laws and random orientation.",
        "rules": [
            "The mass of a sphere from its density is $M(r) = \\int_0^r 4\\pi r'^2 \\rho(r')\\,dr'$; for $\\rho \\propto r^{-k}$ ($k < 3$), $M(r) \\propto r^{3-k}$.",
            "$\\int x^n\\,dx = \\frac{x^{n+1}}{n+1}$: if $n + 1 < 0$, the integral to infinity is determined by the lower limit.",
            "For a randomly oriented orbit $\\langle\\sin i\\rangle = \\pi/4$ and $\\langle\\sin^3 i\\rangle = 3\\pi/16$, and for a random direction $\\langle\\cos^2\\theta\\rangle = 1/3$.",
            "The equation $\\dot y = -y/\\tau$ gives $y = y_0 e^{-t/\\tau}$."
        ],
        "formulas": [
            {
                "label": "Mass from density",
                "tex": "M(r) = \\int_0^r 4\\pi r'^2 \\rho(r')\\,dr'"
            },
            {
                "label": "Volume element in spherical coordinates",
                "tex": "dV = r^2 \\sin\\theta\\,dr\\,d\\theta\\,d\\varphi"
            }
        ],
        "example": {
            "task": "The density of a cloud is $\\rho = \\rho_0\\,(r_0/r)^2$ out to a radius $R$. Find its mass.",
            "solution": [
                "$M = \\int_0^R 4\\pi r^2 \\rho_0 \\frac{r_0^2}{r^2}\\,dr = 4\\pi\\rho_0 r_0^2 R$."
            ]
        }
    }
}
