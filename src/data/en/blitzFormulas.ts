import type { BlitzFormulaText } from '../blitzFormulas'


/*
 * English text for the blitz cards, keyed by card id.
 * Formulas (tex) are shared with the Russian version;
 * card fronts follow the order of the card's formulas.
 */
export const blitzCategoriesEn: Readonly<Record<string, string>> = {
    "Небесная механика": "Celestial mechanics",
    "Базовая геометрия": "Basic geometry",
    "Небесная сфера и время": "Celestial sphere and time",
    "Фотометрия и звёзды": "Photometry and stars",
    "Оптика и наблюдения": "Optics and observations",
    "Газ, излучение и плазма": "Gas, radiation and plasma",
    "Атомная, квантовая и ядерная физика": "Atomic, quantum and nuclear physics",
    "Электричество и магнетизм": "Electricity and magnetism",
    "СТО и ОТО": "Special and general relativity",
    "Галактики и космология": "Galaxies and cosmology",
    "Математика и статистика": "Mathematics and statistics",
    "Константы": "Constants"
}


export const blitzFormulasEn: Readonly<Record<string, BlitzFormulaText>> = {
    "gravitation": {
        "title": "Law of universal gravitation",
        "fronts": [
            {
                "name": "Newton's law of gravitation",
                "ask": "What is the gravitational force $F$ between two bodies?",
                "given": [
                    "$M$, $m$ — masses of the bodies",
                    "$r$ — distance between them"
                ]
            }
        ]
    },
    "sphere-volume": {
        "title": "Sphere volume, density and number density",
        "fronts": [
            {
                "name": "Volume of a sphere",
                "ask": "What is the volume $V$ of a sphere?",
                "given": [
                    "$R$ — radius"
                ]
            },
            {
                "name": "Mean density of a sphere",
                "ask": "What is the mean density $\\bar\\rho$ of a sphere?",
                "given": [
                    "$M$ — mass",
                    "$R$ — radius"
                ]
            },
            {
                "name": "Number density of particles",
                "ask": "What is the number density $n$ of identical particles of known mass?",
                "given": [
                    "$\\rho$ — density of the matter",
                    "$m$ — mass of one particle",
                    "$M$ — total mass",
                    "$V$ — total volume"
                ]
            }
        ]
    },
    "ellipse-geometry": {
        "title": "Ellipse geometry",
        "fronts": [
            {
                "name": "Focal distance of an ellipse",
                "ask": "How far $c$ from the center of an ellipse are its foci?",
                "given": [
                    "$a$ — semi-major axis",
                    "$e$ — eccentricity",
                    "$b$ — semi-minor axis"
                ]
            },
            {
                "name": "Semi-minor axis of an ellipse",
                "ask": "What is the semi-minor axis $b$ of an ellipse?",
                "given": [
                    "$a$ — semi-major axis",
                    "$e$ — eccentricity",
                    "$r_{\\rm p}$ — distance from focus to near vertex",
                    "$r_{\\rm a}$ — distance from focus to far vertex"
                ]
            },
            {
                "name": "Semi-latus rectum of an ellipse",
                "ask": "What is the semi-latus rectum $p$ of an ellipse?",
                "given": [
                    "$a$ — semi-major axis",
                    "$b$ — semi-minor axis",
                    "$e$ — eccentricity"
                ]
            },
            {
                "name": "Defining property of an ellipse",
                "ask": "How are the distances $r_1$ and $r_2$ from a point on an ellipse to its foci related?",
                "given": [
                    "$a$ — semi-major axis"
                ]
            },
            {
                "name": "Area of an ellipse",
                "ask": "What is the area $S$ of an ellipse?",
                "given": [
                    "$a$ — semi-major axis",
                    "$b$ — semi-minor axis"
                ]
            }
        ],
        "note": "At $e=0$ the ellipse becomes a circle: $c=0$, $a=b=p$. The defining property lets you draw an ellipse with a pencil sliding along a string pinned at the two foci."
    },
    "surface-gravity": {
        "title": "Surface gravity",
        "fronts": [
            {
                "name": "Surface gravity of a planet",
                "ask": "What is the gravitational acceleration $g$ at a planet's surface?",
                "given": [
                    "$M$ — mass of the planet",
                    "$R$ — its radius"
                ]
            }
        ],
        "note": "In terms of mean density: $g=\\frac{4\\pi}{3}G\\rho R$."
    },
    "gravity-potential": {
        "title": "Gravitational potential and energy",
        "fronts": [
            {
                "name": "Gravitational potential of a point mass",
                "ask": "What is the gravitational potential $\\Phi(r)$ of a point mass, taken as zero at infinity?",
                "given": [
                    "$M$ — mass of the body",
                    "$r$ — distance from it"
                ]
            },
            {
                "name": "Potential energy of two bodies",
                "ask": "What is the gravitational potential energy $U(r)$ of two bodies, taken as zero at infinity?",
                "given": [
                    "$M$, $m$ — masses of the bodies",
                    "$r$ — distance between them"
                ]
            }
        ]
    },
    "circular-orbit": {
        "title": "Circular orbit",
        "fronts": [
            {
                "name": "Circular orbit speed",
                "ask": "What is the speed $v_{\\rm circ}$ on a circular orbit of radius $r$?",
                "given": [
                    "$M$ — mass of the central body",
                    "$r$ — orbital radius"
                ]
            },
            {
                "name": "Angular speed on a circular orbit",
                "ask": "What is the angular speed $\\omega$ of a satellite on a circular orbit of radius $r$?",
                "given": [
                    "$M$ — mass of the central body",
                    "$r$ — orbital radius"
                ]
            },
            {
                "name": "Period of a circular orbit",
                "ask": "What is the period $T$ of a circular orbit of radius $r$?",
                "given": [
                    "$M$ — mass of the central body",
                    "$r$ — orbital radius"
                ]
            }
        ],
        "note": "At the surface ($r=R$) this speed is sometimes called the first cosmic velocity: the least launch speed that gives an orbit."
    },
    "kepler-third": {
        "title": "Kepler's third law",
        "fronts": [
            {
                "name": "Exact form of Kepler's third law",
                "ask": "Write Kepler's third law for the period $T$ and semi-major axis $a$, taking both masses into account.",
                "given": [
                    "$M_1$, $M_2$ — masses of the bodies"
                ]
            },
            {
                "name": "Kepler's third law in years and AU",
                "ask": "Write Kepler's third law in years, AU, and solar masses.",
                "given": [
                    "$a$ — semi-major axis in AU",
                    "$M_1$, $M_2$ — masses of the bodies in solar masses"
                ]
            }
        ],
        "note": "$a$ is the semi-major axis of the relative orbit. If the second body is light, its mass can be dropped."
    },
    "vis-viva": {
        "title": "Vis-viva equation",
        "fronts": [
            {
                "name": "Speed anywhere on an orbit (vis-viva)",
                "ask": "What is the speed $v$ at any point of an elliptical orbit?",
                "given": [
                    "$M$ — mass of the central body",
                    "$r$ — current distance from it",
                    "$a$ — semi-major axis"
                ]
            },
            {
                "name": "Semi-major axis change after a small burn",
                "ask": "By what fraction $\\Delta a/a$ does the semi-major axis grow after a short burn along the direction of motion?",
                "given": [
                    "$a$ — semi-major axis",
                    "$v$ — speed just before the burn",
                    "$\\Delta v$ — small gain in speed",
                    "$M$ — mass of the central body"
                ]
            }
        ],
        "note": "For a parabola $1/a=0$; for a hyperbola $a<0$."
    },
    "orbital-energy": {
        "title": "Total orbital energy",
        "fronts": [
            {
                "name": "Total energy on an elliptical orbit",
                "ask": "What is the total mechanical energy $E$ of a satellite on an elliptical orbit?",
                "given": [
                    "$M$ — mass of the central body",
                    "$m$ — mass of the satellite",
                    "$a$ — semi-major axis"
                ]
            }
        ],
        "note": "For a hyperbola $a<0$ and the energy is positive; for a parabola it is zero."
    },
    "periapo": {
        "title": "Periapsis and apoapsis",
        "fronts": [
            {
                "name": "Periapsis and apoapsis distances",
                "ask": "How far from the central body are the periapsis, $r_{\\rm p}$, and the apoapsis, $r_{\\rm a}$, of an orbit?",
                "given": [
                    "$a$ — semi-major axis",
                    "$e$ — eccentricity"
                ]
            },
            {
                "name": "Ratio of periapsis to apoapsis speed",
                "ask": "What is the ratio $v_{\\rm p}/v_{\\rm a}$ of the periapsis and apoapsis speeds at eccentricity $e$?",
                "given": [
                    "$e$ — eccentricity"
                ]
            },
            {
                "name": "Speed at periapsis",
                "ask": "What is the periapsis speed $v_{\\rm p}$ on an orbit of known semi-major axis and eccentricity?",
                "given": [
                    "$M$ — mass of the central body",
                    "$a$ — semi-major axis",
                    "$e$ — eccentricity"
                ]
            },
            {
                "name": "Eccentricity from the extreme distances",
                "ask": "How do you find the eccentricity $e$ from the periapsis and apoapsis distances?",
                "given": [
                    "$r_{\\rm p}$ — periapsis distance",
                    "$r_{\\rm a}$ — apoapsis distance"
                ]
            }
        ]
    },
    "conic-polar": {
        "title": "Orbit in polar coordinates",
        "fronts": [
            {
                "name": "Orbit equation in polar coordinates",
                "ask": "Write the polar equation $r(\\nu)$ of an orbit in terms of the semi-latus rectum.",
                "given": [
                    "$p$ — semi-latus rectum",
                    "$e$ — eccentricity",
                    "$\\nu$ — true anomaly (angle from periapsis)"
                ]
            },
            {
                "name": "Semi-latus rectum of a hyperbola",
                "ask": "What is the semi-latus rectum $p$ of a hyperbola?",
                "given": [
                    "$|a|$ — absolute value of the semi-major axis",
                    "$e$ — eccentricity"
                ]
            }
        ],
        "note": "For an ellipse $p=a(1-e^2)$; for a parabola $p=2r_{\\rm p}$, where $r_{\\rm p}$ is the periapsis distance."
    },
    "orbital-elements": {
        "title": "Orbital angles and inclination",
        "fronts": [
            {
                "name": "Argument of latitude",
                "ask": "What is the argument of latitude $u$, the angle along the orbit from the ascending node to the body?",
                "given": [
                    "$\\omega$ — argument of periapsis",
                    "$\\nu$ — true anomaly"
                ]
            },
            {
                "name": "Longitude of periapsis",
                "ask": "What is the longitude of periapsis $\\varpi$?",
                "given": [
                    "$\\Omega$ — longitude of the ascending node",
                    "$\\omega$ — argument of periapsis"
                ]
            },
            {
                "name": "True anomaly at the orbital nodes",
                "ask": "What is a body's true anomaly at the ascending node ($\\nu_{\\rm asc}$) and at the descending node ($\\nu_{\\rm desc}$)?",
                "given": [
                    "$\\omega$ — argument of periapsis"
                ]
            },
            {
                "name": "Inclination from position and velocity",
                "ask": "How do you find the specific angular momentum $\\vec h$ and inclination $i$ from a body's position and velocity vectors?",
                "given": [
                    "$\\vec r$ — position vector of the body",
                    "$\\vec v$ — its velocity",
                    "$h_z$ — component of $\\vec h$ along the normal to the reference plane"
                ]
            }
        ]
    },
    "angular-momentum": {
        "title": "Orbital angular momentum",
        "fronts": [
            {
                "name": "Angular momentum at a given orbital point",
                "ask": "How do you find the specific angular momentum $h$ from a body's distance and its transverse or angular speed?",
                "given": [
                    "$r$ — distance from the central body",
                    "$v_\\perp$ — velocity component perpendicular to the radius vector",
                    "$\\dot\\nu$ — angular speed of the body"
                ]
            },
            {
                "name": "Angular momentum from orbit size and shape",
                "ask": "What is the specific angular momentum $h$ of an orbit with known semi-major axis and eccentricity?",
                "given": [
                    "$M$ — mass of the central body",
                    "$a$ — semi-major axis",
                    "$e$ — eccentricity"
                ]
            }
        ],
        "note": "In terms of the semi-latus rectum: $h=\\sqrt{GMp}$, which also holds for a parabola and a hyperbola."
    },
    "areal-velocity": {
        "title": "Areal velocity",
        "fronts": [
            {
                "name": "Areal velocity",
                "ask": "How is the areal velocity $dS/dt$ related to the body's specific angular momentum and angular speed?",
                "given": [
                    "$h$ — angular momentum per unit mass",
                    "$r$ — distance from the central body",
                    "$\\dot\\nu$ — angular speed of the body"
                ]
            }
        ],
        "note": "It is constant: this is Kepler's second law."
    },
    "orbital-components": {
        "title": "Velocity components on an orbit",
        "fronts": [
            {
                "name": "Radial velocity along an orbit",
                "ask": "What is the radial velocity $v_r$ at true anomaly $\\nu$ on an orbit with specific angular momentum $h$?",
                "given": [
                    "$M$ — mass of the central body",
                    "$h$ — angular momentum per unit mass",
                    "$e$ — eccentricity",
                    "$\\nu$ — true anomaly"
                ]
            },
            {
                "name": "Transverse velocity along an orbit",
                "ask": "What is the transverse velocity $v_\\nu$ at true anomaly $\\nu$ on an orbit with specific angular momentum $h$?",
                "given": [
                    "$M$ — mass of the central body",
                    "$h$ — angular momentum per unit mass",
                    "$e$ — eccentricity",
                    "$\\nu$ — true anomaly"
                ]
            },
            {
                "name": "Flight path angle",
                "ask": "What is the flight path angle $\\gamma$, measured from the perpendicular to the radius vector, at true anomaly $\\nu$?",
                "given": [
                    "$v_r$ — radial velocity",
                    "$v_\\nu$ — transverse velocity",
                    "$e$ — eccentricity",
                    "$\\nu$ — true anomaly"
                ]
            },
            {
                "name": "Velocity hodograph of an orbit",
                "ask": "Write the equation of an orbit's velocity hodograph $(\\dot x,\\,\\dot y)$ with the $x$ axis pointing to periapsis.",
                "given": [
                    "$\\dot x$, $\\dot y$ — velocity components along the axes",
                    "$M$ — mass of the central body",
                    "$h$ — angular momentum per unit mass",
                    "$e$ — eccentricity"
                ]
            }
        ],
        "note": "From periapsis to apoapsis $v_r>0$; on the way back $v_r<0$."
    },
    "escape-speed": {
        "title": "Escape velocity",
        "fronts": [
            {
                "name": "Escape velocity",
                "ask": "What is the escape velocity $v_{\\rm esc}$ at distance $r$ from a planet's center?",
                "given": [
                    "$M$ — mass of the planet",
                    "$r$ — distance from its center"
                ]
            },
            {
                "name": "Speed during a planetary flyby",
                "ask": "How is a spacecraft's speed $v$ near a planet related to its speed far away $v_\\infty$ and the escape velocity $v_{\\rm esc}$?",
                "given": [
                    "$v_\\infty$ — speed far from the planet",
                    "$v_{\\rm esc}$ — escape velocity at that point"
                ]
            }
        ],
        "note": "Escape velocity is $\\sqrt2$ times the circular speed at the same distance."
    },
    "radial-fall": {
        "title": "Fall from rest onto a point mass",
        "fronts": [
            {
                "name": "Time to fall onto a point mass",
                "ask": "What is the fall time $t_{\\rm fall}$ onto a point mass for a body released from rest at distance $r_0$?",
                "given": [
                    "$r_0$ — initial distance",
                    "$M$ — the attracting mass"
                ]
            }
        ],
        "note": "This is half the period of a degenerate ellipse with semi-major axis $a=r_0/2$."
    },
    "freefall-time": {
        "title": "Free-fall time of a cloud",
        "fronts": [
            {
                "name": "Free-fall time of a cloud",
                "ask": "What is the free-fall time $t_{\\rm ff}$ of a uniform pressureless cloud collapsing under its own gravity?",
                "given": [
                    "$\\rho$ — initial density of the cloud"
                ]
            }
        ],
        "note": "It does not depend on the cloud's size: all layers reach the center together."
    },
    "uniform-sphere-field": {
        "title": "Field inside a uniform sphere",
        "fronts": [
            {
                "name": "Gravity inside a uniform sphere",
                "ask": "What is the gravitational acceleration $g(r)$ inside a uniform sphere of density $\\rho$?",
                "given": [
                    "$\\rho$ — density of the sphere",
                    "$r$ — distance from the center"
                ]
            },
            {
                "name": "Circular speed inside a uniform sphere",
                "ask": "What is the circular speed $v_c(r)$ inside a uniform sphere of density $\\rho$?",
                "given": [
                    "$\\rho$ — density of the sphere",
                    "$r$ — orbital radius"
                ]
            }
        ],
        "note": "Only the matter closer to the center than $r$ attracts; the outer layers cancel out."
    },
    "shell-theorem": {
        "title": "Shell theorem",
        "fronts": [
            {
                "name": "Field inside a hollow sphere",
                "ask": "What is the gravitational acceleration $g$ inside a thin uniform shell, and how does the potential $\\Phi$ behave there?"
            }
        ],
        "note": "Outside, the shell attracts like a point mass at its center: $g=\\frac{GM}{r^2}$."
    },
    "uniform-sphere-potential": {
        "title": "Potential of a uniform sphere",
        "fronts": [
            {
                "name": "Potential inside a uniform sphere",
                "ask": "What is the potential $\\Phi(r)$ inside a uniform sphere of density $\\rho$ and radius $R$, taken as zero at infinity?",
                "given": [
                    "$\\rho$ — density of the sphere",
                    "$R$ — its radius",
                    "$r$ — distance from the center"
                ]
            }
        ],
        "note": "At the surface this gives the usual $-\\frac{GM}{R}$; at the center the magnitude is 1.5 times larger."
    },
    "gravity-tunnel": {
        "title": "Tunnel through a planet",
        "fronts": [
            {
                "name": "Oscillation in a tunnel through a planet",
                "ask": "With what period $T$ does a body oscillate without friction in a straight tunnel through a uniform planet of density $\\rho$?",
                "given": [
                    "$\\rho$ — density of the sphere"
                ]
            }
        ],
        "note": "The body reaches the center after a quarter of the period."
    },
    "binding-sphere": {
        "title": "Gravitational energy of a sphere",
        "fronts": [
            {
                "name": "Gravitational energy of a uniform sphere",
                "ask": "What is the gravitational self-energy $U$ of a uniform sphere?",
                "given": [
                    "$M$ — mass of the sphere",
                    "$R$ — its radius"
                ]
            },
            {
                "name": "Gravitational energy of a non-uniform sphere",
                "ask": "What integral gives the gravitational self-energy $U$ of a sphere with density $\\rho(r)$?",
                "given": [
                    "$M(r)$ — mass inside radius $r$",
                    "$\\rho(r)$ — density at distance $r$",
                    "$dm$ — mass of a thin layer of radius $r$",
                    "$R$ — radius of the sphere"
                ]
            }
        ]
    },
    "virial-theorem": {
        "title": "Virial theorem",
        "fronts": [
            {
                "name": "Virial theorem",
                "ask": "How does the virial theorem relate the kinetic energy $K$ and potential energy $U$ of a star or cluster in equilibrium?"
            },
            {
                "name": "Total energy in virial equilibrium",
                "ask": "In virial equilibrium, what is the total energy $E$ in terms of the potential energy $U$ alone and the kinetic energy $K$ alone?",
                "given": [
                    "$K$ — kinetic energy of all the particles",
                    "$U$ — potential energy of their attraction"
                ]
            }
        ],
        "note": "The energies are time averages, and there is no external pressure."
    },
    "moment-inertia": {
        "title": "Moments of inertia of a ball and a shell",
        "fronts": [
            {
                "name": "Moment of inertia of a solid ball",
                "ask": "What is the moment of inertia $I$ of a uniform solid sphere about its diameter?",
                "given": [
                    "$M$ — mass",
                    "$R$ — radius"
                ]
            },
            {
                "name": "Moment of inertia of a thin spherical shell",
                "ask": "What is the moment of inertia $I$ of a thin uniform spherical shell about its diameter?",
                "given": [
                    "$M$ — mass",
                    "$R$ — radius"
                ]
            }
        ]
    },
    "rotation-energy": {
        "title": "Rigid-body rotation",
        "fronts": [
            {
                "name": "Angular momentum of a spinning body",
                "ask": "What is the angular momentum $L$ of a body spinning about its axis?",
                "given": [
                    "$I$ — moment of inertia",
                    "$\\omega$ — angular speed"
                ]
            },
            {
                "name": "Rotational energy of a body",
                "ask": "What is the kinetic energy $E_{\\rm rot}$ of a body spinning about its axis?",
                "given": [
                    "$I$ — moment of inertia",
                    "$\\omega$ — angular speed"
                ]
            },
            {
                "name": "Angular speed from the period",
                "ask": "How do you find the angular speed $\\omega$ from the rotation period?",
                "given": [
                    "$P$ — rotation period"
                ]
            },
            {
                "name": "How fast a pulsar loses energy",
                "ask": "At what rate $\\dot E$ does the rotational energy of a slowing pulsar change?",
                "given": [
                    "$I$ — moment of inertia",
                    "$\\omega$ — angular speed",
                    "$\\dot\\omega$ — its rate of change",
                    "$P$ — spin period",
                    "$\\dot P$ — the rate at which it grows"
                ]
            }
        ]
    },
    "centripetal": {
        "title": "Centripetal acceleration",
        "fronts": [
            {
                "name": "Centripetal acceleration",
                "ask": "What is the centripetal acceleration $a_c$ in uniform circular motion?",
                "given": [
                    "$r$ — radius of the circle",
                    "$v$ — linear speed",
                    "$\\omega$ — angular speed"
                ]
            }
        ]
    },
    "breakup-period": {
        "title": "Breakup rotation",
        "fronts": [
            {
                "name": "Shortest possible rotation period",
                "ask": "What is the shortest possible rotation period $T_{\\rm crit}$ of a planet or star held together only by gravity?",
                "given": [
                    "$M$ — mass of the body",
                    "$R$ — its radius",
                    "$\\rho$ — mean density"
                ]
            }
        ],
        "note": "The body is treated as a sphere. A satellite skimming the surface would have the same period."
    },
    "pendulum": {
        "title": "Simple pendulum",
        "fronts": [
            {
                "name": "Period of a simple pendulum",
                "ask": "What is the period $T$ of small oscillations of a simple pendulum?",
                "given": [
                    "$\\ell$ — length of the string",
                    "$g$ — gravitational acceleration"
                ]
            },
            {
                "name": "Potential energy of a pendulum",
                "ask": "What is the potential energy $U$ of a pendulum deflected by angle $\\alpha$, relative to its lowest point?",
                "given": [
                    "$m$ — mass of the weight",
                    "$g$ — gravitational acceleration",
                    "$\\ell$ — length of the string",
                    "$\\alpha$ — angle from the vertical"
                ]
            }
        ],
        "note": "For large swings the period is longer than the formula gives."
    },
    "rocket-tsiolkovsky": {
        "title": "Tsiolkovsky rocket equation",
        "fronts": [
            {
                "name": "Tsiolkovsky rocket equation",
                "ask": "By the Tsiolkovsky rocket equation, what speed $\\Delta v$ does a rocket gain far from all other bodies?",
                "given": [
                    "$u$ — exhaust speed relative to the rocket",
                    "$m_0$ — initial mass of the rocket",
                    "$m_f$ — final mass"
                ]
            },
            {
                "name": "Rocket speed in a vertical launch",
                "ask": "What is a rocket's speed $v$ at time $t$ after a vertical launch in uniform gravity with no air?",
                "given": [
                    "$u$ — exhaust speed relative to the rocket",
                    "$m_0$ — launch mass",
                    "$m$ — mass at time $t$",
                    "$g$ — gravitational acceleration"
                ]
            }
        ]
    },
    "meshchersky": {
        "title": "Meshchersky equation",
        "fronts": [
            {
                "name": "Meshchersky equation",
                "ask": "Write the Meshchersky equation of motion for a variable-mass body.",
                "given": [
                    "$m$ — current mass of the body",
                    "$\\vec v$ — its velocity",
                    "$\\vec F$ — external force",
                    "$\\vec u_{\\rm rel}$ — velocity of the ejected or captured matter relative to the body"
                ]
            }
        ],
        "note": "A rocket loses mass, $dm/dt<0$, so the thrust points opposite to $\\vec u_{\\rm rel}$."
    },
    "hohmann": {
        "title": "Hohmann transfer",
        "fronts": [
            {
                "name": "Semi-major axis of a Hohmann ellipse",
                "ask": "What is the semi-major axis $a_t$ of a Hohmann transfer ellipse?",
                "given": [
                    "$r_1$ — radius of the initial orbit",
                    "$r_2$ — radius of the final orbit"
                ]
            },
            {
                "name": "Hohmann transfer time",
                "ask": "What is the duration $\\Delta t$ of a Hohmann transfer?",
                "given": [
                    "$a_t$ — semi-major axis of the transfer orbit",
                    "$M$ — mass of the central body"
                ]
            },
            {
                "name": "First burn of a Hohmann transfer",
                "ask": "What first burn $\\Delta v_1$ takes a craft from its circular orbit onto the Hohmann ellipse?",
                "given": [
                    "$M$ — mass of the central body",
                    "$r_1$ — radius of the initial orbit",
                    "$r_2$ — radius of the final orbit"
                ]
            },
            {
                "name": "Second burn of a Hohmann transfer",
                "ask": "What second burn $\\Delta v_2$ takes a craft from the Hohmann ellipse onto the final circular orbit?",
                "given": [
                    "$M$ — mass of the central body",
                    "$r_1$ — radius of the initial orbit",
                    "$r_2$ — radius of the final orbit"
                ]
            }
        ],
        "note": "Both orbits are circular and coplanar. For an inward transfer ($r_2<r_1$) both burns come out negative, meaning they slow the craft down."
    },
    "plane-change": {
        "title": "Orbital plane change",
        "fronts": [
            {
                "name": "Orbital plane change",
                "ask": "What burn $\\Delta v$ turns the orbital plane by angle $\\Delta i$ without changing the speed?",
                "given": [
                    "$v$ — orbital speed",
                    "$\\Delta i$ — angle between the old and new planes"
                ]
            },
            {
                "name": "Burn perpendicular to the orbital plane",
                "ask": "By what angle $\\Delta i$ does the orbital plane turn, and what is the new speed $v'$, after a burn perpendicular to that plane?",
                "given": [
                    "$v$ — initial speed",
                    "$\\Delta v_\\perp$ — velocity added perpendicular to the orbital plane"
                ]
            }
        ],
        "note": "The burn is instantaneous, and the velocity at that moment is perpendicular to the radius vector (circular orbit, periapsis or apoapsis)."
    },
    "synodic-period": {
        "title": "Synodic period",
        "fronts": [
            {
                "name": "Synodic period",
                "ask": "How do you find the synodic period $S$ of two planets orbiting in the same direction?",
                "given": [
                    "$P_1$, $P_2$ — sidereal orbital periods"
                ]
            },
            {
                "name": "Longitude difference of two planets",
                "ask": "How do you find the mean motion $n$ in degrees and the longitude difference $\\Delta\\lambda$ of two planets on circular orbits, if it is zero at $t=0$?",
                "given": [
                    "$P$ — orbital period",
                    "$n_1$, $n_2$ — values of $n$ for the first and second planets",
                    "$t$ — elapsed time"
                ]
            }
        ],
        "note": "For motion in opposite directions the frequencies add: $\\frac1S=\\frac1{P_1}+\\frac1{P_2}$."
    },
    "hill-sphere": {
        "title": "Hill sphere",
        "fronts": [
            {
                "name": "Hill sphere radius",
                "ask": "What is the Hill sphere radius $r_H$ of a planet on an elliptical orbit?",
                "given": [
                    "$a$ — semi-major axis of the planet's orbit",
                    "$e$ — its eccentricity",
                    "$m$ — mass of the planet",
                    "$M$ — mass of the star, $m\\ll M$"
                ]
            }
        ],
        "note": "At $e=0$ this is also the distance from the planet to $L_1$ and $L_2$."
    },
    "reduced-mass": {
        "title": "Reduced mass",
        "fronts": [
            {
                "name": "Reduced mass of two bodies",
                "ask": "What is the reduced mass $\\mu$ of two bodies?",
                "given": [
                    "$m_1$, $m_2$ — masses of the bodies"
                ]
            },
            {
                "name": "Energy and angular momentum of two bodies",
                "ask": "In terms of the reduced mass, what are the total energy $E$ and angular momentum $L$ of two bodies in the center-of-mass frame?",
                "given": [
                    "$\\mu$ — reduced mass",
                    "$m_1$, $m_2$ — masses of the bodies",
                    "$r$ — distance between them",
                    "$v$ — relative speed",
                    "$v_\\perp$ — its component perpendicular to the line joining them"
                ]
            },
            {
                "name": "Rydberg constant for a real nucleus",
                "ask": "What is the Rydberg constant $R_M$ corrected for the finite mass of the nucleus?",
                "given": [
                    "$R_\\infty$ — Rydberg constant for an infinitely heavy nucleus",
                    "$m_e$ — electron mass",
                    "$M$ — mass of the nucleus"
                ]
            }
        ],
        "note": "The same works in an atom: replace the electron's mass with the reduced mass of the electron and the nucleus."
    },
    "sphere-of-influence": {
        "title": "Laplace's sphere of influence",
        "fronts": [
            {
                "name": "Sphere of influence of a planet (Laplace)",
                "ask": "What is the radius $r_{\\rm SOI}$ of a planet's Laplace sphere of influence?",
                "given": [
                    "$a$ — semi-major axis of the planet's orbit",
                    "$m$ — mass of the planet",
                    "$M$ — mass of the Sun, $m\\ll M$"
                ]
            }
        ],
        "note": "Not to be confused with the Hill sphere, whose radius is $a\\sqrt[3]{\\frac{m}{3M}}$."
    },
    "roche-limit": {
        "title": "Roche limit",
        "fronts": [
            {
                "name": "Roche limit for a fluid satellite",
                "ask": "What is the Roche limit $d$ for a fluid satellite, given both densities and the planet's radius?",
                "given": [
                    "$R_M$ — radius of the planet",
                    "$\\rho_M$ — density of the planet",
                    "$\\rho_m$ — density of the satellite"
                ]
            },
            {
                "name": "Rough estimate of the Roche limit",
                "ask": "What is a rough estimate of the Roche limit $d$ from the two masses, if the satellite stays spherical and does not rotate?",
                "given": [
                    "$R_m$ — radius of the satellite",
                    "$M$ — mass of the planet",
                    "$m$ — mass of the satellite"
                ]
            }
        ],
        "note": "The coefficient depends on the satellite model. The value $2.44$ is for a fluid satellite that keeps one side toward the planet."
    },
    "lagrange-l1l2": {
        "title": "Lagrange points $L_3$, $L_4$, $L_5$",
        "fronts": [
            {
                "name": "Distance to the Lagrange point $L_3$",
                "ask": "How far $r_{L_3}$ from the center of mass of a star $M$ and a light planet $m$ is the point $L_3$, to first order in $m/M$?",
                "given": [
                    "$a$ — distance between the star and the planet",
                    "$m$ — mass of the planet",
                    "$M$ — mass of the star, $m\\ll M$"
                ]
            },
            {
                "name": "Location of the Lagrange points $L_4$ and $L_5$",
                "ask": "How far from the star $M$ and the planet $m$ are the Lagrange points $L_{4,5}$, and what is the angle $mML_{4,5}$?",
                "given": [
                    "$a$ — distance between the star and the planet",
                    "$M$, $m$ — star and planet, and also the points where they are"
                ]
            }
        ],
        "note": "The planet's orbit is circular. $L_3$ is always unstable; $L_4$ and $L_5$ are stable when the planet's mass is small."
    },
    "tidal-acceleration": {
        "title": "Tidal acceleration",
        "fronts": [
            {
                "name": "Tidal acceleration",
                "ask": "What is the tidal acceleration $a_{\\rm tide}$ due to the Moon on the near side of the Earth?",
                "given": [
                    "$M$ — mass of the tide-raising body (Moon)",
                    "$R$ — radius of the body feeling the tide (Earth)",
                    "$d$ — distance between the centers"
                ]
            }
        ],
        "note": "Valid for $R\\ll d$. Perpendicular to the line of centers it is half as large and points toward the body's center."
    },
    "kepler-ellipse-anomalies": {
        "title": "Motion on an ellipse: anomalies",
        "fronts": [
            {
                "name": "Kepler's equation",
                "ask": "How does Kepler's equation relate the mean anomaly $M$ to the eccentric anomaly $E$ on an ellipse?",
                "given": [
                    "$E$ — eccentric anomaly",
                    "$e$ — eccentricity"
                ]
            },
            {
                "name": "Mean anomaly and mean motion",
                "ask": "What are the mean motion $n$ and the mean anomaly $M$ at time $t$, if periapsis was passed at time $\\tau$?",
                "given": [
                    "$t$ — current time",
                    "$\\tau$ — time of periapsis passage",
                    "$M_0$ — mass of the central body",
                    "$a$ — semi-major axis"
                ]
            },
            {
                "name": "True anomaly from the eccentric anomaly",
                "ask": "On an elliptical orbit, how do you find the true anomaly $\\nu$ from the eccentric anomaly $E$?",
                "given": [
                    "$E$ — eccentric anomaly",
                    "$e$ — eccentricity"
                ]
            },
            {
                "name": "Distance from the eccentric anomaly",
                "ask": "What is the distance $r$ from the central body at eccentric anomaly $E$?",
                "given": [
                    "$a$ — semi-major axis",
                    "$e$ — eccentricity",
                    "$E$ — eccentric anomaly"
                ]
            },
            {
                "name": "Coordinates of a body on an ellipse",
                "ask": "What are a body's coordinates $x$ and $y$ at eccentric anomaly $E$, with the origin at the focus and $x$ pointing to periapsis?",
                "given": [
                    "$a$, $b$ — semi-major and semi-minor axes",
                    "$e$ — eccentricity",
                    "$E$ — eccentric anomaly"
                ]
            }
        ],
        "note": "All anomalies are measured from periapsis; in Kepler's equation $E$ and $M$ are in radians."
    },
    "kepler-hyperbola": {
        "title": "Motion on a hyperbola: anomalies",
        "fronts": [
            {
                "name": "Kepler's equation for a hyperbola",
                "ask": "How does Kepler's equation for a hyperbola relate the mean anomaly $M$ to the hyperbolic anomaly $H$?",
                "given": [
                    "$H$ — hyperbolic anomaly",
                    "$e$ — eccentricity"
                ]
            },
            {
                "name": "True anomaly on a hyperbola",
                "ask": "On a hyperbolic orbit, how do you find the true anomaly $\\nu$ from the hyperbolic anomaly $H$?",
                "given": [
                    "$H$ — hyperbolic anomaly",
                    "$e$ — eccentricity"
                ]
            }
        ],
        "note": "As for an ellipse, $M=n(t-\\tau)$, but $n=\\sqrt{\\frac{GM_0}{|a|^3}}$, where $M_0$ is the mass of the central body."
    },
    "barker": {
        "title": "Motion on a parabola: Barker's equation",
        "fronts": [
            {
                "name": "Time along a parabola (Barker's equation)",
                "ask": "By Barker's equation, what is the time $t-\\tau$ of flight along a parabola from periapsis to true anomaly $\\nu$?",
                "given": [
                    "$q$ — periapsis distance",
                    "$M$ — mass of the central body",
                    "$D=\\tan\\frac{\\nu}{2}$, where $\\nu$ is the true anomaly"
                ]
            }
        ],
        "note": "Before periapsis passage $D<0$ and $t<\\tau$."
    },
    "hyperbola-geometry": {
        "title": "Hyperbolic orbit",
        "fronts": [
            {
                "name": "Impact parameter of a hyperbolic orbit",
                "ask": "What is the impact parameter $b$ of a hyperbolic orbit with known semi-major axis and eccentricity?",
                "given": [
                    "$|a|$ — absolute value of the semi-major axis",
                    "$e$ — eccentricity"
                ]
            },
            {
                "name": "Speed at infinity",
                "ask": "What is the speed at infinity $v_\\infty$ on a hyperbolic orbit with known semi-major axis?",
                "given": [
                    "$M$ — mass of the central body",
                    "$|a|$ — absolute value of the hyperbola's semi-major axis"
                ]
            },
            {
                "name": "Angular momentum of a passing body",
                "ask": "How do you find the specific angular momentum $h$ of a passing body from its impact parameter and speed at infinity?",
                "given": [
                    "$b$ — impact parameter",
                    "$v_\\infty$ — speed at infinity"
                ]
            },
            {
                "name": "Eccentricity of a flyby orbit",
                "ask": "How do you find the eccentricity $e$ of a flyby orbit from the periapsis distance and the speed at infinity?",
                "given": [
                    "$r_{\\rm p}$ — periapsis distance",
                    "$v_\\infty$ — speed at infinity",
                    "$M$ — mass of the central body"
                ]
            }
        ],
        "note": "$|a|$ is an absolute value because the semi-major axis of a hyperbola is usually taken as negative."
    },
    "hyperbola-deflection": {
        "title": "Trajectory bending in a flyby",
        "fronts": [
            {
                "name": "Direction of a hyperbola's asymptote",
                "ask": "What limiting true anomaly $\\nu_\\infty$ does a body approach as it departs along a hyperbola?",
                "given": [
                    "$e$ — eccentricity"
                ]
            },
            {
                "name": "Deflection angle in a flyby",
                "ask": "By what angle $\\delta$ does a spacecraft's velocity turn in a flyby along a hyperbola of known eccentricity?",
                "given": [
                    "$e$ — eccentricity of the hyperbolic orbit"
                ]
            }
        ],
        "note": "The two angles are related: $\\delta=2\\nu_\\infty-180^\\circ$."
    },
    "relative-speed": {
        "title": "Relative speed of two bodies",
        "fronts": [
            {
                "name": "Relative speed of two bodies",
                "ask": "What is the relative speed $v_{\\rm rel}$ of two bodies whose velocities make an angle $\\theta$?",
                "given": [
                    "$v_1$, $v_2$ — speeds of the bodies",
                    "$\\theta$ — angle between their velocities"
                ]
            }
        ]
    },
    "conservative-mass-transfer": {
        "title": "Binary star and mass transfer",
        "fronts": [
            {
                "name": "Orbital angular momentum of a binary",
                "ask": "What is the orbital angular momentum $J$ of a binary star with circular orbits?",
                "given": [
                    "$M_1$, $M_2$ — masses of the stars",
                    "$a$ — distance between them"
                ]
            },
            {
                "name": "Binary separation during mass transfer",
                "ask": "How does a binary's separation $a$ scale with the stars' masses if mass transfer conserves total mass and angular momentum?",
                "given": [
                    "$M_1$, $M_2$ — current masses of the stars"
                ]
            }
        ],
        "note": "The orbit is circular. The separation is smallest for equal masses: transfer from the lighter to the heavier star widens the pair."
    },
    "hour-angle": {
        "title": "Hour angle",
        "fronts": [
            {
                "name": "Hour angle of an object",
                "ask": "How do you find an object's hour angle $t$ from the sidereal time?",
                "given": [
                    "$s$ — local sidereal time",
                    "$\\alpha$ — right ascension of the object"
                ]
            }
        ],
        "note": "At upper culmination $t=0$; west of the meridian $t>0$."
    },
    "sidereal-longitude": {
        "title": "Sidereal time and longitude",
        "fronts": [
            {
                "name": "Sidereal time difference of two cities",
                "ask": "What is the difference $s_1-s_2$ between the sidereal times of two cities at the same instant?",
                "given": [
                    "$\\lambda_1$, $\\lambda_2$ — east longitudes of the first and second city (in hours)"
                ]
            }
        ],
        "note": "Sidereal time is later further east; $15^\\circ$ of longitude is $1^{\\rm h}$."
    },
    "sidereal-time-ut": {
        "title": "Sidereal time from Universal Time",
        "fronts": [
            {
                "name": "Local sidereal time from Universal Time",
                "ask": "How do you find the local sidereal time $s$ from Universal Time and longitude?",
                "given": [
                    "$S_0$ — Greenwich sidereal time at $0^{\\rm h}$ UT",
                    "$\\lambda$ — east longitude (in hours)",
                    "${\\rm UT}$ — Universal Time"
                ]
            },
            {
                "name": "Greenwich sidereal time after $D$ days",
                "ask": "What will the sidereal time $S_0(D)$ at Greenwich midnight be after $D$ days?",
                "given": [
                    "$S_0(0)$ — Greenwich sidereal time at the initial midnight",
                    "$D$ — number of days elapsed"
                ]
            },
            {
                "name": "Midnight sidereal time: 1 January, 21 March",
                "ask": "What is the approximate sidereal time $S_0$ at Greenwich midnight on January 1 and March 21?"
            }
        ],
        "note": "Around 22 September $S_0\\approx0^{\\rm h}$."
    },
    "horizontal-altitude": {
        "title": "Altitude of an object at any moment",
        "fronts": [
            {
                "name": "Altitude of an object above the horizon",
                "ask": "What is an object's altitude $h$ above the horizon, given its hour angle?",
                "given": [
                    "$\\varphi$ — latitude of the site",
                    "$\\delta$ — declination of the object",
                    "$t$ — hour angle"
                ]
            }
        ]
    },
    "horizontal-azimuth": {
        "title": "Azimuth of an object",
        "fronts": [
            {
                "name": "Azimuth of an object from its altitude",
                "ask": "How do you find an object's azimuth $A$ (from north toward east) from its altitude and declination?",
                "given": [
                    "$\\delta$ — declination of the object",
                    "$\\varphi$ — latitude of the site",
                    "$h$ — altitude of the object"
                ]
            },
            {
                "name": "Azimuth of an object from its hour angle",
                "ask": "How do you find an object's azimuth $A$ (from north toward east) from its hour angle, declination and altitude?",
                "given": [
                    "$\\delta$ — declination of the object",
                    "$t$ — hour angle",
                    "$h$ — altitude of the object"
                ]
            }
        ],
        "note": "If $A$ is measured from south towards west, the right-hand side changes sign."
    },
    "altitude-rate": {
        "title": "Rate of change of altitude",
        "fronts": [
            {
                "name": "How fast an object's altitude changes",
                "ask": "How fast, $dh/dt$, does the altitude of an object at azimuth $A$ (from north toward east) change?",
                "given": [
                    "$\\omega_\\oplus$ — angular speed of the Earth's rotation",
                    "$\\varphi$ — latitude of the site",
                    "$A$ — azimuth of the object, from north towards east"
                ]
            },
            {
                "name": "How fast an object rises",
                "ask": "How fast, $|dh/dt|$, does an object's altitude change at rising or setting, given its declination?",
                "given": [
                    "$\\omega_\\oplus$ — angular speed of the Earth's rotation",
                    "$\\varphi$ — latitude of the site",
                    "$\\delta$ — declination of the object"
                ]
            }
        ],
        "note": "$\\omega_\\oplus=15^\\circ$ per sidereal hour ($7.29\\cdot10^{-5}$ rad/s). If $A$ is measured from south towards west, a minus appears. Altitude changes fastest on the prime vertical; at culmination the rate is zero."
    },
    "rise-set": {
        "title": "Hour angle of rising and setting",
        "fronts": [
            {
                "name": "Hour angle of rising and setting",
                "ask": "At what hour angle $t_0$ does an object rise and set, ignoring refraction?",
                "given": [
                    "$\\varphi$ — latitude of the site",
                    "$\\delta$ — declination of the object"
                ]
            },
            {
                "name": "Star rise and set with refraction",
                "ask": "At what hour angle $t_0$ does a star set when refraction is included, and what is its true altitude $h_0$ then?",
                "given": [
                    "$\\varphi$ — latitude of the site",
                    "$\\delta$ — declination of the star"
                ]
            }
        ],
        "note": "Setting is at $+t_0$, rising at $-t_0$. For the Sun's upper limb use $h_0\\approx-50'$ instead of $-35'$."
    },
    "culmination": {
        "title": "Culminations, circumpolar and never-rising objects",
        "fronts": [
            {
                "name": "Altitude at upper culmination",
                "ask": "What is an object's altitude $h_{\\rm up}$ at upper culmination, at any latitude?",
                "given": [
                    "$\\varphi$ — latitude of the site",
                    "$\\delta$ — declination of the object"
                ]
            },
            {
                "name": "Altitude at lower culmination",
                "ask": "What is an object's altitude $h_{\\rm low}$ at lower culmination at northern latitude $\\varphi$?",
                "given": [
                    "$\\varphi$ — latitude of the site",
                    "$\\delta$ — declination of the object"
                ]
            },
            {
                "name": "Which stars never set",
                "ask": "For what declinations $\\delta$ does a star never set at northern latitude $\\varphi$?",
                "given": [
                    "$\\varphi$ — latitude of the site"
                ]
            },
            {
                "name": "Which stars never rise",
                "ask": "For what declinations $\\delta$ does a star never rise at northern latitude $\\varphi$?",
                "given": [
                    "$\\varphi$ — latitude of the site"
                ]
            }
        ],
        "note": "Refraction ignored. The altitude at lower culmination for any latitude and declination is $h_{\\rm low}=|\\varphi+\\delta|-90^\\circ$. In the southern hemisphere ($\\varphi<0$) stars never set if $\\delta<-90^\\circ-\\varphi$ and never rise if $\\delta>90^\\circ+\\varphi$."
    },
    "above-horizon-time": {
        "title": "Time an object spends above the horizon",
        "fronts": [
            {
                "name": "How long an object stays above the horizon",
                "ask": "How many hours $\\Delta T_{\\rm above}$ does an object stay above the horizon, given its setting hour angle in degrees?",
                "given": [
                    "$t_0$ — hour angle of setting"
                ]
            }
        ],
        "note": "For a star these are sidereal hours; for the Sun, ordinary solar hours."
    },
    "angular-distance": {
        "title": "Angular distance between two points on the sky",
        "fronts": [
            {
                "name": "Angular distance between two stars",
                "ask": "What is the angular distance $\\theta$ between two stars with known equatorial coordinates?",
                "given": [
                    "$\\alpha_1$, $\\alpha_2$ — right ascensions",
                    "$\\delta_1$, $\\delta_2$ — declinations"
                ]
            }
        ]
    },
    "spherical-trig": {
        "title": "Spherical triangle",
        "fronts": [
            {
                "name": "Spherical law of cosines for a side",
                "ask": "What is side $a$ of a spherical triangle, given the other two sides and the angle between them?",
                "given": [
                    "$b$, $c$ — the two known sides (arcs)",
                    "$A$ — angle between them"
                ]
            },
            {
                "name": "Spherical law of cosines for an angle",
                "ask": "What is angle $A$ of a spherical triangle, given the other two angles and the side between them?",
                "given": [
                    "$B$, $C$ — the two known angles",
                    "$a$ — side between them (arc)"
                ]
            },
            {
                "name": "Spherical law of sines",
                "ask": "State the law of sines for a spherical triangle.",
                "given": [
                    "$a$, $b$, $c$ — sides (arcs)",
                    "$A$, $B$, $C$ — opposite angles"
                ]
            },
            {
                "name": "Area of a spherical triangle",
                "ask": "What is the area $S$ of a spherical triangle, given its angles in radians?",
                "given": [
                    "$R$ — radius of the sphere",
                    "$A$, $B$, $C$ — angles of the triangle (in radians)"
                ]
            }
        ],
        "note": "The sides are great-circle arcs, measured by the angle they subtend at the center of the sphere."
    },
    "sphere-cartesian": {
        "title": "Coordinates of a point on a sphere",
        "fronts": [
            {
                "name": "Cartesian coordinates of a point on a sphere",
                "ask": "What are the coordinates $x$, $y$, $z$ of a point on a sphere if $z$ points to the north pole and $x$ to zero latitude and longitude?",
                "given": [
                    "$R$ — radius of the sphere",
                    "$\\varphi$ — latitude of the point",
                    "$\\lambda$ — longitude of the point"
                ]
            }
        ]
    },
    "great-circle": {
        "title": "Equation of a great circle",
        "fronts": [
            {
                "name": "Equation of a great circle from its pole",
                "ask": "What is the equation of a great circle with a known pole, in latitude $\\varphi$ and longitude $\\lambda$?",
                "given": [
                    "$\\varphi_0$, $\\lambda_0$ — latitude and longitude of the circle's pole"
                ]
            },
            {
                "name": "Declination of a point on an inclined circle",
                "ask": "What is the declination $\\delta$ of a point on a great circle at a given right ascension if the circle's tilt to the equator and node are known?",
                "given": [
                    "$i$ — inclination of the circle to the equator",
                    "$\\alpha$ — right ascension of the point",
                    "$\\alpha_\\Omega$ — right ascension of the ascending node"
                ]
            }
        ]
    },
    "arc-length": {
        "title": "Arcs and chords on a sphere",
        "fronts": [
            {
                "name": "Length of a great-circle arc",
                "ask": "What is the length $\\ell$ of a great-circle arc for an angle in radians and for an angle in degrees?",
                "given": [
                    "$R$ — radius of the sphere",
                    "$\\theta$ — angle between the points at the center"
                ]
            },
            {
                "name": "Length of an arc along a parallel",
                "ask": "What is the length $\\ell$ of an arc along a parallel, given the longitude difference in radians?",
                "given": [
                    "$R$ — radius of the sphere",
                    "$\\Delta\\lambda$ — difference in longitude (in radians)",
                    "$\\varphi$ — latitude of the parallel"
                ]
            },
            {
                "name": "Chord between two points on a sphere",
                "ask": "What is the length $\\ell$ of the chord between two points on a sphere?",
                "given": [
                    "$R$ — radius of the sphere",
                    "$\\theta$ — angle between the points at the center"
                ]
            }
        ]
    },
    "ecliptic-equatorial": {
        "title": "From ecliptic to equatorial coordinates",
        "fronts": [
            {
                "name": "Declination from ecliptic coordinates",
                "ask": "How do you find an object's declination $\\delta$ from its ecliptic coordinates?",
                "given": [
                    "$\\lambda$ — ecliptic longitude",
                    "$\\beta$ — ecliptic latitude",
                    "$\\varepsilon$ — obliquity of the ecliptic"
                ]
            },
            {
                "name": "Right ascension from ecliptic coordinates",
                "ask": "How do you find an object's right ascension $\\alpha$ from its ecliptic coordinates?",
                "given": [
                    "$\\lambda$ — ecliptic longitude",
                    "$\\beta$ — ecliptic latitude",
                    "$\\varepsilon$ — obliquity of the ecliptic"
                ]
            },
            {
                "name": "Angle between the ecliptic and the horizon",
                "ask": "At what angle $I$ does the ecliptic cross the horizon, given the sidereal time and latitude?",
                "given": [
                    "$\\varepsilon$ — obliquity of the ecliptic",
                    "$\\varphi$ — latitude of the site",
                    "$s$ — local sidereal time"
                ]
            }
        ],
        "note": "The quadrant of $\\alpha$ follows from the signs of the numerator and denominator (use atan2)."
    },
    "equatorial-ecliptic": {
        "title": "From equatorial to ecliptic coordinates",
        "fronts": [
            {
                "name": "Ecliptic latitude of an object",
                "ask": "How do you find an object's ecliptic latitude $\\beta$ from its equatorial coordinates?",
                "given": [
                    "$\\alpha$ — right ascension",
                    "$\\delta$ — declination",
                    "$\\varepsilon$ — obliquity of the ecliptic"
                ]
            },
            {
                "name": "Ecliptic longitude of an object",
                "ask": "How do you find an object's ecliptic longitude $\\lambda$ from its equatorial coordinates?",
                "given": [
                    "$\\alpha$ — right ascension",
                    "$\\delta$ — declination",
                    "$\\varepsilon$ — obliquity of the ecliptic"
                ]
            }
        ],
        "note": "The quadrant of $\\lambda$ follows from the signs of the numerator and denominator (use atan2)."
    },
    "sun-coordinates": {
        "title": "Coordinates of the Sun",
        "fronts": [
            {
                "name": "Declination of the Sun",
                "ask": "What is the Sun's declination $\\delta_\\odot$, given its ecliptic longitude?",
                "given": [
                    "$\\varepsilon$ — obliquity of the ecliptic",
                    "$\\lambda_\\odot$ — ecliptic longitude of the Sun"
                ]
            },
            {
                "name": "Right ascension of the Sun",
                "ask": "What is the Sun's right ascension $\\alpha_\\odot$, given its ecliptic longitude?",
                "given": [
                    "$\\varepsilon$ — obliquity of the ecliptic",
                    "$\\lambda_\\odot$ — ecliptic longitude of the Sun"
                ]
            }
        ],
        "note": "$\\alpha_\\odot$ and $\\lambda_\\odot$ always lie in the same quadrant. The declination formula also works for another planet with its own axial tilt."
    },
    "horizontal-parallax": {
        "title": "Horizontal parallax",
        "fronts": [
            {
                "name": "Horizontal parallax",
                "ask": "What is the horizontal parallax $p$ of a celestial object?",
                "given": [
                    "$R$ — radius of the Earth (or another planet)",
                    "$\\Delta$ — distance from its center to the object"
                ]
            }
        ],
        "note": "This is how far an object on the horizon shifts when seen from the surface instead of the Earth's center. For small angles $p\\approx R/\\Delta$ (in radians). For the Moon $p\\approx57'$, for the Sun $p\\approx8.8''$."
    },
    "annual-parallax": {
        "title": "Annual parallax",
        "fronts": [
            {
                "name": "Annual parallax of a star",
                "ask": "What is a star's annual parallax $p$ in arcseconds, given its distance in parsecs?",
                "given": [
                    "$d$ — distance to the star in parsecs"
                ]
            }
        ]
    },
    "proper-motion": {
        "title": "Proper motion and tangential velocity",
        "fronts": [
            {
                "name": "Tangential velocity of a star",
                "ask": "What is a star's tangential velocity $v_t$ in km/s, with proper motion in arcseconds per year and distance in parsecs?",
                "given": [
                    "$\\mu$ — proper motion, $''$/yr",
                    "$d$ — distance in parsecs",
                    "$p$ — annual parallax in arcseconds"
                ]
            },
            {
                "name": "Total proper motion of a star",
                "ask": "What is a star's total proper motion $\\mu$, given how fast its right ascension and declination change?",
                "given": [
                    "$\\mu_\\alpha$ — rate of change of right ascension",
                    "$\\mu_\\delta$ — rate of change of declination",
                    "$\\delta$ — declination of the star"
                ]
            }
        ],
        "note": "Catalogs often list the product $\\mu_\\alpha\\cos\\delta$ directly, so check which one you are given."
    },
    "closest-approach": {
        "title": "Closest approach of a star to the Sun",
        "fronts": [
            {
                "name": "How close a star passes to the Sun",
                "ask": "How close $d_{\\min}$ to the Sun will a star moving in a straight line pass, and what is its total speed $v$?",
                "given": [
                    "$d$ — distance to the star now",
                    "$v_t$ — tangential velocity",
                    "$v_r$ — radial velocity"
                ]
            },
            {
                "name": "When a star is closest to the Sun",
                "ask": "In what time $t$ will a star moving in a straight line be closest to the Sun?",
                "given": [
                    "$d$ — distance to the star now",
                    "$v_r$ — radial velocity (positive if receding)",
                    "$v$ — total speed"
                ]
            }
        ],
        "note": "If $v_r>0$, the closest approach is in the past. With $d$ in pc and $v$ in km/s, $t$ comes out in units of about $0.98$ Myr. At closest approach the whole velocity is tangential."
    },
    "annual-aberration": {
        "title": "Annual aberration",
        "fronts": [
            {
                "name": "Annual aberration",
                "ask": "By what angle $\\Delta\\theta$, in radians, does annual aberration shift a star?",
                "given": [
                    "$v_\\oplus$ — orbital speed of the Earth",
                    "$\\Theta$ — angle between the star and the Earth's direction of motion"
                ]
            }
        ],
        "note": "Stars shift towards the direction in which the Earth is moving. The largest shift is $\\approx20.5''$."
    },
    "refraction": {
        "title": "Atmospheric refraction",
        "fronts": [
            {
                "name": "Refraction away from the horizon",
                "ask": "By how many arcseconds $R$ does refraction lift an object far from the horizon at ordinary pressure and temperature?",
                "given": [
                    "$z$ — zenith distance of the object"
                ]
            },
            {
                "name": "How refraction depends on the weather",
                "ask": "How does refraction $R$ away from the horizon scale with air pressure, temperature and zenith distance?",
                "given": [
                    "$P$ — air pressure",
                    "$T$ — absolute air temperature",
                    "$z$ — zenith distance of the object"
                ]
            }
        ],
        "note": "Not valid near the horizon, where refraction is about $35'$."
    },
    "sidereal-solar-day": {
        "title": "Sidereal and solar day",
        "fronts": [
            {
                "name": "Solar day on a planet",
                "ask": "How long is the solar day $P_{\\rm sol}$ on a planet that spins in the same direction as it orbits?",
                "given": [
                    "$P_{\\rm sid}$ — rotation period relative to the stars",
                    "$P_{\\rm orb}$ — orbital period around the star"
                ]
            }
        ],
        "note": "If the planet rotates backwards, the minus becomes a plus."
    },
    "precession": {
        "title": "Precession of the Earth's axis",
        "fronts": [
            {
                "name": "Precession of the Earth's axis",
                "ask": "What is the precession period $P_{\\rm prec}$ of Earth's axis, and by how many arcseconds per year $\\dot\\lambda$ does the March equinox shift?"
            },
            {
                "name": "Tropical and sidereal year",
                "ask": "How long is the tropical year $T_{\\rm trop}$, given the sidereal year and the precession period?",
                "given": [
                    "$T_{\\rm sid}$ — sidereal year, one full turn relative to the stars",
                    "$P_{\\rm prec}$ — precession period"
                ]
            }
        ],
        "note": "The celestial pole traces a circle of radius $\\varepsilon\\approx23.4^\\circ$ around the ecliptic pole; the vernal equinox moves westward, towards the Sun."
    },
    "equation-of-time": {
        "title": "Equation of time",
        "fronts": [
            {
                "name": "Equation of time",
                "ask": "How do you estimate the equation of time $E$ (mean minus apparent) in minutes from the Sun's right ascension?",
                "given": [
                    "$\\alpha_\\odot$ — right ascension of the Sun"
                ]
            }
        ],
        "note": "Accurate to about a minute. With the opposite convention (apparent minus mean) all signs flip. Check: in mid-February $E\\approx+14$ min."
    },
    "solar-time": {
        "title": "Solar time: apparent, local, zone",
        "fronts": [
            {
                "name": "Apparent solar time",
                "ask": "How do you find the apparent solar time $T_\\odot$ from the Sun's hour angle?",
                "given": [
                    "$t_\\odot$ — hour angle of the Sun"
                ]
            },
            {
                "name": "Local mean solar time",
                "ask": "How do you find the local mean solar time $T_\\lambda$ from Universal Time and longitude?",
                "given": [
                    "${\\rm UT}$ — Universal Time",
                    "$\\lambda$ — east longitude (in hours)"
                ]
            },
            {
                "name": "Zone time",
                "ask": "How do you find the zone time $T_N$ from Universal Time and the time zone number?",
                "given": [
                    "${\\rm UT}$ — Universal Time",
                    "$N$ — time zone number (positive to the east)"
                ]
            }
        ],
        "note": "Mean and apparent solar time differ by the equation of time. Daylight saving time adds another $1^{\\rm h}$ to zone time. The hour angle of the Sun follows from sidereal time: $t_\\odot=s-\\alpha_\\odot$."
    },
    "sun-annual-approx": {
        "title": "Position of the Sun from the date",
        "fronts": [
            {
                "name": "Ecliptic longitude of the Sun by date",
                "ask": "What is the Sun's ecliptic longitude $\\lambda_\\odot$ on a given day of the year, assuming uniform motion?",
                "given": [
                    "$N$ — day number in the year",
                    "$N_{\\rm eq}$ — day number of the March equinox"
                ]
            }
        ],
        "note": "The Earth's orbit is elliptical, so the error reaches almost $4^\\circ$ (in autumn)."
    },
    "satellite-slant-range": {
        "title": "Satellite: distance and altitude",
        "fronts": [
            {
                "name": "Distance from observer to satellite",
                "ask": "How far $d$ is a satellite from the observer, given the angle between them at the planet's center?",
                "given": [
                    "$r$ — satellite's distance from the planet's center",
                    "$R$ — radius of the planet",
                    "$\\psi$ — angle at the planet's center between observer and satellite"
                ]
            },
            {
                "name": "Altitude of a satellite above the horizon",
                "ask": "At what angle $h$ above the horizon is a satellite seen, given its distance and its angle from the observer at the planet's center?",
                "given": [
                    "$r$ — satellite's distance from the planet's center",
                    "$R$ — radius of the planet",
                    "$d$ — distance from observer to satellite",
                    "$\\psi$ — angle at the planet's center between observer and satellite"
                ]
            }
        ],
        "note": "$r=R+H$, where $H$ is the orbital height. At $\\cos\\psi=R/r$ the satellite is on the horizon."
    },
    "satellite-visible-cap": {
        "title": "What a satellite can see",
        "fronts": [
            {
                "name": "Angular radius of the area a satellite sees",
                "ask": "What is the angular radius $\\psi$, measured at the planet's center, of the area a satellite sees?",
                "given": [
                    "$R$ — radius of the planet",
                    "$H$ — height of the satellite above the surface"
                ]
            },
            {
                "name": "Fraction of the surface a satellite sees",
                "ask": "What fraction $\\frac{S}{4\\pi R^2}$ of a planet's surface does a satellite see, given the visible area's angular radius at the planet's center?",
                "given": [
                    "$\\psi$ — angle at the planet's center from the sub-satellite point to the edge of the visible area"
                ]
            }
        ]
    },
    "solid-angle": {
        "title": "Angular radius and solid angle of a sphere",
        "fronts": [
            {
                "name": "Angular radius of a sphere",
                "ask": "What is the angular radius $\\alpha$ of a sphere, without the small-angle approximation?",
                "given": [
                    "$R$ — radius of the sphere",
                    "$d$ — distance to its center"
                ]
            },
            {
                "name": "Solid angle of a round object",
                "ask": "What solid angle $\\Omega$ does a disk of known angular radius cover on the sky, exactly and in the small-disk limit?",
                "given": [
                    "$\\alpha$ — angular radius of the disk"
                ]
            }
        ],
        "note": "The whole sky covers $4\\pi$ steradians."
    },
    "small-angle": {
        "title": "Small-angle formula",
        "fronts": [
            {
                "name": "Angular size of a distant object",
                "ask": "What angle $\\theta$, in radians, does a distant object of known size span?",
                "given": [
                    "$\\ell$ — transverse size of the object",
                    "$d$ — distance to it"
                ]
            },
            {
                "name": "Angular size in arcseconds",
                "ask": "What is an object's angular size $\\theta$ in arcseconds, given its size in AU and its distance in parsecs?",
                "given": [
                    "$\\ell$ — transverse size of the object",
                    "$d$ — distance to it"
                ]
            },
            {
                "name": "Radians to arcseconds",
                "ask": "How do you convert an angle $\\theta$ from radians to arcseconds?",
                "given": [
                    "$\\theta({\\rm rad})$ — the same angle in radians"
                ]
            }
        ]
    },
    "horizon-dip": {
        "title": "Distance to the horizon and its dip",
        "fronts": [
            {
                "name": "Distance to the horizon",
                "ask": "How far away $d$ is the horizon, seen from a height much smaller than the planet's radius?",
                "given": [
                    "$R$ — radius of the planet",
                    "$h$ — height of the observer above the surface"
                ]
            },
            {
                "name": "Dip of the horizon",
                "ask": "What is the dip of the horizon $\\theta$, in radians, seen from a height much smaller than the planet's radius?",
                "given": [
                    "$h$ — height of the observer above the surface",
                    "$R$ — radius of the planet"
                ]
            }
        ],
        "note": "For $h\\ll R$, ignoring refraction."
    },
    "meteor-angular-speed": {
        "title": "Angular speed on the sky",
        "fronts": [
            {
                "name": "Angular speed of a meteor on the sky",
                "ask": "At what angular speed $\\omega$ does a meteor cross the sky, given its speed across the line of sight?",
                "given": [
                    "$v_\\perp$ — speed across the line of sight",
                    "$d$ — distance to the meteor"
                ]
            }
        ],
        "note": "The result is in radians per unit time. The same works for a plane, a satellite or an asteroid."
    },
    "star-drift": {
        "title": "Drift of a star across the field of view",
        "fronts": [
            {
                "name": "Speed of a star's diurnal motion",
                "ask": "How fast $\\omega_{\\rm sky}$, in degrees of arc per hour, does a star move across the sky due to Earth's rotation?",
                "given": [
                    "$\\delta$ — declination of the star"
                ]
            },
            {
                "name": "Field diameter from the drift of a star",
                "ask": "How do you find the field diameter $\\Theta$ of a fixed telescope from a star's speed on the sky and its full-diameter crossing time?",
                "given": [
                    "$\\omega_{\\rm sky}$ — speed of the star across the sky",
                    "$\\Delta t$ — crossing time"
                ]
            }
        ]
    },
    "eclipse-limit": {
        "title": "Eclipse conditions",
        "fronts": [
            {
                "name": "When a solar eclipse is possible",
                "ask": "At what ecliptic latitudes $\\beta$ of the new Moon is there at least a partial solar eclipse somewhere on Earth?",
                "given": [
                    "$\\rho_\\odot$, $\\rho_{\\rm M}$ — angular radii of the Sun and the Moon",
                    "$p_\\odot$, $p_{\\rm M}$ — horizontal parallaxes of the Sun and the Moon"
                ]
            },
            {
                "name": "Angular radius of Earth's shadow at the Moon",
                "ask": "What is the angular radius $\\rho_{\\rm sh}$ of Earth's umbra at the Moon's distance, as seen from Earth?",
                "given": [
                    "$p_{\\rm M}$, $p_\\odot$ — horizontal parallaxes of the Moon and the Sun",
                    "$\\rho_\\odot$ — angular radius of the Sun"
                ]
            },
            {
                "name": "When a lunar eclipse is possible",
                "ask": "At what ecliptic latitudes $\\beta$ does the full Moon at least graze Earth's umbra?",
                "given": [
                    "$\\rho_{\\rm M}$ — angular radius of the Moon",
                    "$\\rho_{\\rm sh}$ — angular radius of the Earth's shadow"
                ]
            },
            {
                "name": "How far from the node an eclipse can occur",
                "ask": "What is the Moon's ecliptic latitude $\\beta$ at angular distance $u$ from the node, and up to what $u_{\\lim}$ can an eclipse occur?",
                "given": [
                    "$i$ — inclination of the lunar orbit to the ecliptic",
                    "$u$ — angular distance of the Moon from the node",
                    "$\\beta_{\\lim}$ — largest latitude at which an eclipse is possible"
                ]
            }
        ],
        "note": "The inclination of the lunar orbit is $i\\approx5.15^\\circ$. Limiting distance from the node: $15.4^\\circ$–$18.5^\\circ$ for solar eclipses, $9.5^\\circ$–$12.2^\\circ$ for umbral lunar eclipses."
    },
    "inverse-square-flux": {
        "title": "Luminosity and flux",
        "fronts": [
            {
                "name": "Flux of light from a star",
                "ask": "What flux $F$ do we receive from a star of known luminosity?",
                "given": [
                    "$L$ — luminosity of the star",
                    "$d$ — distance to it"
                ]
            }
        ]
    },
    "pogson": {
        "title": "Pogson's relation",
        "fronts": [
            {
                "name": "Pogson's relation",
                "ask": "State Pogson's relation: how does the magnitude difference $m_1-m_2$ depend on the fluxes from two stars?",
                "given": [
                    "$F_1$, $F_2$ — fluxes from the first and second star"
                ]
            }
        ],
        "note": "Inverted: $F_1/F_2=10^{-0.4(m_1-m_2)}$. A difference of 5 magnitudes is a factor of exactly 100 in flux."
    },
    "combined-magnitude": {
        "title": "Combined magnitude",
        "fronts": [
            {
                "name": "Combined magnitude of several stars",
                "ask": "What is the combined magnitude $m_{\\rm tot}$ of several stars that blend into one point?",
                "given": [
                    "$m_i$ — magnitude of each star"
                ]
            }
        ]
    },
    "distance-modulus": {
        "title": "Distance modulus",
        "fronts": [
            {
                "name": "Distance modulus",
                "ask": "What is the distance modulus $m-M$ when extinction is included?",
                "given": [
                    "$d$ — distance in parsecs",
                    "$A$ — extinction along the way, in magnitudes"
                ]
            },
            {
                "name": "Uncertainty of the distance to a star",
                "ask": "What is the fractional distance error $\\sigma_d/d$ if the distance modulus has an uncertainty $\\sigma_{m-M}$?",
                "given": [
                    "$\\sigma_{m-M}$ — uncertainty of the distance modulus $m-M$"
                ]
            }
        ],
        "note": "With no extinction $A=0$. For uniform extinction along the path $A=ad$, where $a$ is the extinction per unit distance."
    },
    "luminosity-magnitude": {
        "title": "Absolute magnitude and luminosity",
        "fronts": [
            {
                "name": "Luminosity from absolute magnitude",
                "ask": "How do you get a star's luminosity $L/L_\\odot$ in solar units from its absolute bolometric magnitude?",
                "given": [
                    "$M_{\\rm bol}$ — absolute bolometric magnitude of the star",
                    "$M_{{\\rm bol},\\odot}$ — the same for the Sun"
                ]
            }
        ]
    },
    "bolometric-correction": {
        "title": "Bolometric correction",
        "fronts": [
            {
                "name": "Bolometric correction",
                "ask": "What is the bolometric correction $BC$ for the $V$ band?",
                "given": [
                    "$M_{\\rm bol}$ — absolute bolometric magnitude",
                    "$M_V$ — absolute magnitude in the $V$ band"
                ]
            }
        ]
    },
    "color-excess": {
        "title": "Reddening and extinction by dust",
        "fronts": [
            {
                "name": "Color excess",
                "ask": "What is the color excess $E(B-V)$ in terms of color indices, and in terms of the extinction in $B$ and $V$?",
                "given": [
                    "$B-V$ — observed color index",
                    "$(B-V)_0$ — color index without dust",
                    "$A_B$, $A_V$ — extinction in the $B$ and $V$ bands"
                ]
            },
            {
                "name": "Dust extinction in the V band",
                "ask": "How do you get the extinction $A_V$ from the color excess, and what is the coefficient $R_V$ for the Milky Way?",
                "given": [
                    "$E(B-V)$ — color excess"
                ]
            }
        ]
    },
    "extinction-airmass": {
        "title": "Extinction in the Earth's atmosphere",
        "fronts": [
            {
                "name": "Airmass",
                "ask": "What is the airmass $X$ for a star that is not too close to the horizon?",
                "given": [
                    "$z$ — zenith distance of the star",
                    "$h$ — its altitude above the horizon"
                ]
            },
            {
                "name": "Star's magnitude through the atmosphere",
                "ask": "What magnitude $m(X)$ does a star have when seen through an airmass $X$?",
                "given": [
                    "$m_0$ — magnitude outside the atmosphere",
                    "$k$ — extinction in magnitudes per airmass",
                    "$X$ — airmass"
                ]
            }
        ],
        "note": "The formula for $X$ works away from the horizon, up to about $z=70^\\circ$. The coefficients are related by $k=1.086\\,\\tau$."
    },
    "surface-brightness": {
        "title": "Surface brightness",
        "fronts": [
            {
                "name": "Total magnitude of a nebula or galaxy",
                "ask": "What is the total magnitude $m$ of a nebula with uniform surface brightness $\\mu$?",
                "given": [
                    "$\\mu$ — surface brightness, in magnitudes per sq. arcsec",
                    "$A_{\\rm arcsec^2}$ — apparent area in sq. arcsec"
                ]
            },
            {
                "name": "Surface brightness in magnitudes",
                "ask": "How do you convert a galaxy's brightness $I$ from solar luminosities per square parsec to magnitudes $\\mu$ per square arcsecond?",
                "given": [
                    "$I$ — brightness in $L_\\odot$ per sq. parsec",
                    "$M_{\\rm abs,\\odot}$ — absolute magnitude of the Sun"
                ]
            }
        ],
        "note": "For nearby galaxies $\\mu$ does not depend on distance."
    },
    "stefan-boltzmann": {
        "title": "Stefan–Boltzmann law",
        "fronts": [
            {
                "name": "Stefan–Boltzmann law",
                "ask": "State the Stefan–Boltzmann law for the flux $F$ from a blackbody's surface.",
                "given": [
                    "$T$ — surface temperature"
                ]
            },
            {
                "name": "Luminosity of a star",
                "ask": "What is the luminosity $L$ of a star with known radius and effective temperature?",
                "given": [
                    "$R$ — radius of the star",
                    "$T_{\\rm eff}$ — effective temperature"
                ]
            },
            {
                "name": "Flux from a star of known temperature",
                "ask": "What flux $F$ reaches us from a star of known temperature, given its linear or angular radius?",
                "given": [
                    "$T$ — temperature of the star",
                    "$R$ — its radius",
                    "$d$ — distance to it",
                    "$\\alpha$ — its angular radius in radians"
                ]
            }
        ],
        "note": "In solar units $L/L_\\odot=(R/R_\\odot)^2(T/T_\\odot)^4$. In logarithms $\\log L=2\\log R+4\\log T+{\\rm const}$, so stars of equal radius lie on a straight line in the H–R diagram."
    },
    "wien": {
        "title": "Wien's displacement law",
        "fronts": [
            {
                "name": "Wien's displacement law",
                "ask": "State Wien's displacement law for $\\lambda_{\\max}$ and give the value of Wien's constant $b$.",
                "given": [
                    "$T$ — temperature of the body"
                ]
            }
        ]
    },
    "mass-luminosity": {
        "title": "Mass–luminosity relation",
        "fronts": [
            {
                "name": "Mass–luminosity: the lightest stars",
                "ask": "How does luminosity $L/L_\\odot$ depend on mass for main-sequence stars below 0.43 solar masses?",
                "given": [
                    "$M/M_\\odot$ — mass in solar masses"
                ]
            },
            {
                "name": "Mass–luminosity: Sun-like stars",
                "ask": "How does luminosity $L/L_\\odot$ depend on mass for main-sequence stars between 0.43 and 2 solar masses?",
                "given": [
                    "$M/M_\\odot$ — mass in solar masses"
                ]
            },
            {
                "name": "Mass–luminosity: massive stars",
                "ask": "How does luminosity $L/L_\\odot$ depend on mass for main-sequence stars between 2 and 55 solar masses?",
                "given": [
                    "$M/M_\\odot$ — mass in solar masses"
                ]
            },
            {
                "name": "Mass–luminosity: the heaviest stars",
                "ask": "How does luminosity $L/L_\\odot$ depend on mass for main-sequence stars above 55 solar masses?",
                "given": [
                    "$M/M_\\odot$ — mass in solar masses"
                ]
            }
        ],
        "note": "Approximate relations for main-sequence stars; the numbers vary slightly between sources."
    },
    "main-sequence-lifetime": {
        "title": "Stellar lifetime",
        "fronts": [
            {
                "name": "Lifetime of a star",
                "ask": "How many years $t_{\\rm MS}$ does a star of mass $M/M_\\odot$ and luminosity $L/L_\\odot$ spend on the main sequence?",
                "given": [
                    "$M/M_\\odot$ — mass in solar masses",
                    "$L/L_\\odot$ — luminosity in solar units"
                ]
            },
            {
                "name": "How stellar lifetime depends on mass",
                "ask": "How does the main-sequence lifetime $t_{\\rm MS}$ scale with stellar mass if $L\\propto M^{\\alpha}$?",
                "given": [
                    "$M$ — mass of the star",
                    "$\\alpha$ — exponent of the mass–luminosity relation"
                ]
            },
            {
                "name": "Nuclear timescale",
                "ask": "What is the nuclear timescale $t_{\\rm nuc}$, and roughly what are the burned mass fraction $f$ and the fraction $\\varepsilon$ turned into energy?",
                "given": [
                    "$M$ — mass of the star",
                    "$L$ — luminosity"
                ]
            }
        ]
    },
    "kelvin-helmholtz": {
        "title": "Kelvin–Helmholtz timescale",
        "fronts": [
            {
                "name": "Kelvin–Helmholtz timescale",
                "ask": "What is a star's Kelvin–Helmholtz timescale $t_{\\rm KH}$, to order of magnitude?",
                "given": [
                    "$M$ — mass of the star",
                    "$R$ — radius",
                    "$L$ — luminosity"
                ]
            }
        ],
        "note": "The factor of order unity depends on the star's structure. For the Sun it gives about 30 million years."
    },
    "limb-darkening": {
        "title": "Limb darkening",
        "fronts": [
            {
                "name": "Limb darkening of a star",
                "ask": "State the linear limb-darkening law: what is the brightness $I(\\mu)$ at angle $\\theta$ to the normal, and what is $\\mu$?",
                "given": [
                    "$I(1)$ — brightness at the disk center",
                    "$u$ — limb-darkening coefficient"
                ]
            },
            {
                "name": "Viewing angle at a point on a star's disk",
                "ask": "What is $\\mu$, the cosine of the angle between the line of sight and the surface normal, at distance $r$ from a star's disk center?",
                "given": [
                    "$r$ — apparent distance of the point from the disk center",
                    "$R$ — radius of the star"
                ]
            },
            {
                "name": "Mean brightness of a stellar disk",
                "ask": "What is a star's mean disk brightness relative to the center, $\\bar I/I(1)$, under the linear limb-darkening law?",
                "given": [
                    "$u$ — limb-darkening coefficient"
                ]
            }
        ],
        "note": "For the Sun in visible light $u\\approx0.6$."
    },
    "eddington": {
        "title": "Eddington limit",
        "fronts": [
            {
                "name": "Eddington limit",
                "ask": "What is the Eddington limit $L_{\\rm Edd}$ in terms of the object's mass and fundamental constants?",
                "given": [
                    "$M$ — mass of the star or black hole",
                    "$m_p$ — proton mass",
                    "$\\sigma_T$ — Thomson cross-section"
                ]
            },
            {
                "name": "Eddington limit in solar luminosities",
                "ask": "What is the Eddington limit $L_{\\rm Edd}$ in solar luminosities, given the star's mass in solar masses?",
                "given": [
                    "$M/M_\\odot$ — mass in solar masses"
                ]
            }
        ],
        "note": "For fully ionized hydrogen, where light scatters off free electrons."
    },
    "thomson": {
        "title": "Scattering of light by an electron",
        "fronts": [
            {
                "name": "Thomson cross-section",
                "ask": "What is the Thomson cross-section $\\sigma_T$, given the classical electron radius?",
                "given": [
                    "$r_e$ — classical electron radius"
                ]
            },
            {
                "name": "Classical electron radius",
                "ask": "What is the classical electron radius $r_e$ in SI units?",
                "given": [
                    "$e$ — elementary charge",
                    "$m_e$ — electron mass",
                    "$\\varepsilon_0$ — vacuum permittivity"
                ]
            }
        ]
    },
    "asteroid-H": {
        "title": "Brightness and size of an asteroid",
        "fronts": [
            {
                "name": "Asteroid diameter from its brightness",
                "ask": "How do you find an asteroid's diameter $D$ in kilometers from its absolute magnitude and albedo?",
                "given": [
                    "$H$ — absolute magnitude of the asteroid",
                    "$p_V$ — geometric albedo"
                ]
            },
            {
                "name": "Apparent magnitude of an asteroid",
                "ask": "What is an asteroid's apparent magnitude $m$, including the phase function $\\phi(\\alpha)$?",
                "given": [
                    "$H$ — absolute magnitude of the asteroid",
                    "$r$ — distance to the Sun in AU",
                    "$\\Delta$ — distance to the Earth in AU",
                    "$\\phi(\\alpha)$ — phase function, $\\alpha$ — phase angle"
                ]
            }
        ],
        "note": "$H$ is the magnitude the asteroid would have 1 AU from the Sun and 1 AU from the Earth at zero phase angle."
    },
    "metallicity": {
        "title": "Metallicity",
        "fronts": [
            {
                "name": "Element abundance relative to the Sun",
                "ask": "How is the abundance $[{\\rm X/Y}]$ of element X relative to Y in a star defined?",
                "given": [
                    "$N_X$, $N_Y$ — numbers of X and Y atoms in the star",
                    "$(N_X/N_Y)_\\odot$ — their ratio in the Sun"
                ]
            },
            {
                "name": "Magnesium abundance via iron",
                "ask": "How do you find the magnesium abundance $[{\\rm Mg/H}]$ from its abundance relative to iron and the star's metallicity?",
                "given": [
                    "$[{\\rm Mg/Fe}]$ — magnesium abundance relative to iron",
                    "$[{\\rm Fe/H}]$ — metallicity of the star"
                ]
            }
        ]
    },
    "tully-fisher": {
        "title": "Tully–Fisher relation",
        "fronts": [
            {
                "name": "Tully–Fisher relation",
                "ask": "State the Tully–Fisher relation for a spiral galaxy's luminosity $L$, with exponent $\\alpha$.",
                "given": [
                    "$v_{\\rm rot}$ — rotation speed of the galaxy",
                    "$\\alpha$ — the exponent"
                ]
            }
        ],
        "note": "The exponent $\\alpha$ is usually between 3 and 4 and depends on the photometric band."
    },
    "cepheid-pl": {
        "title": "Cepheids: period–luminosity relation",
        "fronts": [
            {
                "name": "Cepheid period–luminosity relation",
                "ask": "What is the absolute magnitude $M_V$ of a Cepheid with a period of $P$ days?",
                "given": [
                    "$P$ — pulsation period in days"
                ]
            }
        ],
        "note": "The numbers depend on the calibration; a problem may give different ones."
    },
    "phillips": {
        "title": "Type Ia supernovae: Phillips relation",
        "fronts": [
            {
                "name": "Phillips relation for type Ia supernovae",
                "ask": "By the Phillips relation, what is a type Ia supernova's peak absolute magnitude $M_{\\max}(B)$ if a typical one has $M_0$?",
                "given": [
                    "$\\Delta m_{15}(B)$ — fading in magnitudes over 15 days",
                    "$M_0$ — absolute magnitude of a typical supernova",
                    "$\\alpha$ — slope of the relation"
                ]
            }
        ],
        "note": "An empirical relation; $M_0$ and $\\alpha$ depend on the calibration."
    },
    "transit-depth": {
        "title": "Exoplanet transit depth",
        "fronts": [
            {
                "name": "Transit depth",
                "ask": "What is the transit depth $\\delta$ in terms of fluxes, and in terms of the planet's and star's radii?",
                "given": [
                    "$\\Delta F$ — drop in flux",
                    "$F$ — flux outside the transit",
                    "$R_p$ — radius of the planet",
                    "$R_\\star$ — radius of the star"
                ]
            },
            {
                "name": "Transit depth in magnitudes",
                "ask": "By how many magnitudes $\\Delta m$ does a star fade when a planet blocks a fraction $\\delta$ of its light?",
                "given": [
                    "$\\delta$ — blocked fraction of the light"
                ]
            }
        ],
        "note": "The planet is fully on the stellar disk; limb darkening is ignored."
    },
    "transit-duration": {
        "title": "Transit duration",
        "fronts": [
            {
                "name": "Duration of a central transit",
                "ask": "What is the duration $t_{\\rm tr}$ of a central transit from first to last contact, without the small-angle approximation?",
                "given": [
                    "$P$ — orbital period of the planet",
                    "$a$ — orbital radius",
                    "$R_\\star$ — radius of the star",
                    "$R_p$ — radius of the planet"
                ]
            },
            {
                "name": "Transit impact parameter",
                "ask": "What is the transit impact parameter $b$, in stellar radii, for a circular orbit?",
                "given": [
                    "$a$ — orbital radius",
                    "$i$ — orbital inclination",
                    "$R_\\star$ — radius of the star"
                ]
            },
            {
                "name": "Duration of an off-center transit",
                "ask": "What is the duration $t_{14}$ of a transit from first to last contact, given its impact parameter $b$ in stellar radii?",
                "given": [
                    "$P$ — orbital period of the planet",
                    "$a$ — orbital radius",
                    "$i$ — orbital inclination",
                    "$b$ — impact parameter in stellar radii",
                    "$R_\\star$ — radius of the star",
                    "$R_p$ — radius of the planet"
                ]
            }
        ],
        "note": "The orbit is circular. The formula for $t_{\\rm tr}$ holds for $i\\approx90^\\circ$, $b\\approx0$. At small angles $\\arcsin x\\approx x$."
    },
    "planet-equilibrium-temp": {
        "title": "Equilibrium temperature of a planet",
        "fronts": [
            {
                "name": "Equilibrium temperature of a planet",
                "ask": "What is a planet's equilibrium temperature $T_{\\rm eq}$, given the star's temperature and radius?",
                "given": [
                    "$T_\\star$ — temperature of the star",
                    "$R_\\star$ — radius of the star",
                    "$a$ — distance from star to planet",
                    "$A$ — albedo of the planet"
                ]
            },
            {
                "name": "Planet temperature from its star's luminosity",
                "ask": "What is a planet's equilibrium temperature $T_{\\rm eq}$ in kelvins, with stellar luminosity in $L_\\odot$ and distance in AU?",
                "given": [
                    "$L/L_\\odot$ — luminosity of the star in solar units",
                    "$a$ — distance to the star in AU",
                    "$A$ — albedo of the planet"
                ]
            }
        ],
        "note": "Heat is spread over the whole planet, which radiates as a blackbody; the greenhouse effect is ignored."
    },
    "rv-semiamplitude": {
        "title": "Radial velocity of a star due to a planet",
        "fronts": [
            {
                "name": "How strongly a planet tugs its star",
                "ask": "What is the radial velocity semi-amplitude $K$ of a star with a planet of non-negligible mass on an eccentric orbit?",
                "given": [
                    "$P$ — orbital period",
                    "$m_p$ — mass of the planet",
                    "$M_\\star$ — mass of the star",
                    "$i$ — orbital inclination",
                    "$e$ — eccentricity"
                ]
            }
        ]
    },
    "binary-mass-function": {
        "title": "Mass function of a spectroscopic binary",
        "fronts": [
            {
                "name": "Mass function of a binary star",
                "ask": "What is the mass function $f(M)$ of a single-lined binary in terms of observables, and in terms of the masses?",
                "given": [
                    "$P$ — orbital period",
                    "$K_1$ — radial velocity semi-amplitude of the visible star",
                    "$e$ — eccentricity",
                    "$M_1$ — mass of the visible star",
                    "$M_2$ — mass of the unseen one",
                    "$i$ — orbital inclination"
                ]
            }
        ]
    },
    "binary-rv-ratio": {
        "title": "Binary star: velocities and masses",
        "fronts": [
            {
                "name": "Mass ratio of the stars in a binary",
                "ask": "What is the mass ratio $M_1/M_2$ in a binary if the radial velocities of both stars are measured?",
                "given": [
                    "$K_1$, $K_2$ — radial velocity semi-amplitudes of the first and second star"
                ]
            }
        ]
    },
    "binary-barycenter": {
        "title": "Binary star: motion about the center of mass",
        "fronts": [
            {
                "name": "Center of mass of a binary star",
                "ask": "How are the semi-major axes $a_1$ and $a_2$ of two stars about their center of mass related, and what is $a$ of the relative orbit?",
                "given": [
                    "$M_1$, $M_2$ — masses of the stars"
                ]
            },
            {
                "name": "A star's orbit about the center of mass",
                "ask": "What is the semi-major axis $a_1$ of the first star's orbit about the center of mass if that of the relative orbit is $a$?",
                "given": [
                    "$M_1$ — mass of the first star",
                    "$M_2$ — mass of the second",
                    "$a$ — semi-major axis of one star's orbit relative to the other"
                ]
            },
            {
                "name": "Star's orbit size from radial velocity",
                "ask": "How do you find the projected semi-major axis $a_1\\sin i$ of a star's eccentric orbit in a binary from its radial velocity?",
                "given": [
                    "$K_1$ — radial velocity semi-amplitude of the star",
                    "$P$ — orbital period",
                    "$e$ — eccentricity"
                ]
            },
            {
                "name": "Total mass of a binary from velocities",
                "ask": "How do you find $(M_1+M_2)\\sin^3i$ for a binary with circular orbits from both stars' radial velocities?",
                "given": [
                    "$P$ — orbital period",
                    "$K_1$, $K_2$ — radial velocity semi-amplitudes of the stars"
                ]
            }
        ],
        "note": "The total mass is written for circular orbits; for eccentricity $e$ multiply its right-hand side by $(1-e^2)^{3/2}$."
    },
    "stellar-jeans": {
        "title": "Jeans mass",
        "fronts": [
            {
                "name": "Jeans mass: what it depends on",
                "ask": "How does the Jeans mass $M_J$ scale with a cloud's temperature and density?",
                "given": [
                    "$T$ — temperature of the cloud",
                    "$\\rho$ — its density"
                ]
            },
            {
                "name": "Jeans mass from the sound speed",
                "ask": "What is the Jeans mass $M_J$ of a sphere one Jeans length in diameter, given the sound speed?",
                "given": [
                    "$c_s$ — sound speed in the cloud",
                    "$\\rho$ — density of the cloud"
                ]
            }
        ]
    },
    "hydrostatic": {
        "title": "Hydrostatic equilibrium of a star",
        "fronts": [
            {
                "name": "Hydrostatic equilibrium of a star",
                "ask": "Write the equation of hydrostatic equilibrium for the pressure gradient $dP/dr$ in a star.",
                "given": [
                    "$r$ — distance from the center",
                    "$M(r)$ — mass within radius $r$",
                    "$\\rho$ — density at that radius"
                ]
            }
        ]
    },
    "stellar-continuity": {
        "title": "Mass equation in a star",
        "fronts": [
            {
                "name": "How mass grows inside a star",
                "ask": "What is the derivative $dM/dr$ of the enclosed mass with respect to radius in a star?",
                "given": [
                    "$r$ — distance from the center",
                    "$\\rho$ — density at that radius"
                ]
            }
        ]
    },
    "stellar-energy": {
        "title": "Luminosity equation in a star",
        "fronts": [
            {
                "name": "How luminosity grows inside a star",
                "ask": "What is the derivative $dL/dr$ of the luminosity with respect to radius inside a star?",
                "given": [
                    "$r$ — distance from the center",
                    "$\\rho$ — density at that radius",
                    "$\\varepsilon$ — power released per unit mass"
                ]
            }
        ]
    },
    "hydrogen-burning": {
        "title": "Hydrogen and helium burning in stars",
        "fronts": [
            {
                "name": "First step of the pp chain",
                "ask": "Write the first reaction of the pp chain."
            },
            {
                "name": "Second step of the pp chain",
                "ask": "Write the second reaction of the pp chain."
            },
            {
                "name": "Third step of the pp chain",
                "ask": "Write the final reaction of the pp-I branch."
            },
            {
                "name": "CNO cycle: from carbon to nitrogen",
                "ask": "Write the first half of the CNO cycle: the chain of captures and decays from ${}^{12}{\\rm C}$ to ${}^{14}{\\rm N}$."
            },
            {
                "name": "CNO cycle: from nitrogen back to carbon",
                "ask": "Write the second half of the CNO cycle: the chain of captures and decays from ${}^{14}{\\rm N}$ back to ${}^{12}{\\rm C}$."
            },
            {
                "name": "Hydrogen burning: net reaction",
                "ask": "Write the net reaction of hydrogen burning, including positron annihilation, and its energy release $Q$ in MeV."
            },
            {
                "name": "Power of the pp chain and the CNO cycle",
                "ask": "How do the powers per unit mass of the pp chain $\\varepsilon_{pp}$ and CNO cycle $\\varepsilon_{\\rm CNO}$ scale with density and temperature?",
                "given": [
                    "$\\rho$ — density",
                    "$T$ — temperature"
                ]
            },
            {
                "name": "Helium burning: triple-alpha process",
                "ask": "Write the triple-alpha reaction. How does its power per unit mass $\\varepsilon_{3\\alpha}$ scale with density and temperature?",
                "given": [
                    "$\\rho$ — density",
                    "$T$ — temperature"
                ]
            }
        ],
        "note": "The CNO cycle dominates in stars above $1.3\\,M_\\odot$ ($T_{\\rm c}\\gtrsim1.7\\times10^7$ K), with carbon as a catalyst. $Q$ includes positron annihilation, which is why the net reaction has two electrons on the left."
    },
    "radiative-gradient": {
        "title": "Radiative energy transport in a star",
        "fronts": [
            {
                "name": "How temperature falls inside a star",
                "ask": "What is the temperature gradient $dT/dr$ in a star when radiation carries the energy?",
                "given": [
                    "$r$ — distance from the center",
                    "$T$ — temperature at that radius",
                    "$\\rho$ — density",
                    "$\\kappa$ — opacity",
                    "$L$ — luminosity at radius $r$",
                    "$a$ — radiation constant"
                ]
            }
        ],
        "note": "$a=4\\sigma/c$."
    },
    "opacity-mfp": {
        "title": "Opacity and the photon's path",
        "fronts": [
            {
                "name": "Photon mean free path",
                "ask": "What is the photon mean free path $\\ell$ in matter of known opacity?",
                "given": [
                    "$\\kappa$ — opacity, area per unit mass",
                    "$\\rho$ — density of the matter"
                ]
            },
            {
                "name": "How long a photon takes to leave a star",
                "ask": "How many collisions $N$ does a photon undergo on its way out from a star's center, and how long $t_{\\rm diff}$ does it take?",
                "given": [
                    "$R$ — radius of the star",
                    "$\\ell$ — mean free path"
                ]
            }
        ]
    },
    "wolf-number": {
        "title": "Wolf number",
        "fronts": [
            {
                "name": "Wolf number",
                "ask": "How do you calculate the Wolf number $R$ from sunspot observations?",
                "given": [
                    "$g$ — number of sunspot groups",
                    "$s$ — number of individual spots",
                    "$k$ — correction for the observer and telescope"
                ]
            }
        ]
    },
    "mean-molecular-weight": {
        "title": "Mean molecular weight of ionized gas",
        "fronts": [
            {
                "name": "Mean molecular weight: any composition",
                "ask": "How do you find the mean molecular weight $\\mu$ of a fully ionized gas of any composition?",
                "given": [
                    "$X_i$ — mass fraction of an element",
                    "$Z_i$ — charge of its nucleus",
                    "$A_i$ — its atomic mass"
                ]
            },
            {
                "name": "Mean molecular weight inside a star",
                "ask": "How do you find the mean molecular weight $\\mu$ of a fully ionized mix of hydrogen, helium and metals?",
                "given": [
                    "$X$ — mass fraction of hydrogen",
                    "$Y$ — of helium",
                    "$Z$ — of all other elements"
                ]
            }
        ],
        "note": "Free electrons count as particles too, so $\\mu$ is smaller than in a neutral gas."
    },
    "degenerate-pressure": {
        "title": "Pressure of degenerate electrons",
        "fronts": [
            {
                "name": "Degenerate electron pressure: slow electrons",
                "ask": "How does the pressure $P$ of non-relativistic degenerate electrons scale with density?",
                "given": [
                    "$\\rho$ — density of the matter"
                ]
            },
            {
                "name": "Degenerate electron pressure: fast electrons",
                "ask": "How does the pressure $P$ of ultra-relativistic degenerate electrons scale with density?",
                "given": [
                    "$\\rho$ — density of the matter"
                ]
            }
        ],
        "note": "The pressure of a degenerate gas hardly depends on temperature."
    },
    "chandrasekhar": {
        "title": "Chandrasekhar limit",
        "fronts": [
            {
                "name": "Chandrasekhar limit",
                "ask": "What is the Chandrasekhar limit $M_{\\rm Ch}$ in solar masses if there are $\\mu_e$ nucleons per electron?",
                "given": [
                    "$\\mu_e$ — number of nucleons per electron"
                ]
            }
        ],
        "note": "For helium, carbon and oxygen $\\mu_e=2$, so the limit is $1.44\\,M_\\odot$."
    },
    "star-counts": {
        "title": "Star counts",
        "fronts": [
            {
                "name": "Number of stars brighter than a magnitude",
                "ask": "How does the number $N(<m)$ of stars brighter than magnitude $m$ depend on $m$ if identical stars fill space uniformly?"
            }
        ],
        "note": "No extinction. Each extra magnitude multiplies the count by $10^{0.6}\\approx4$; in the real Galaxy the growth is slower."
    },
    "thin-lens": {
        "title": "Thin lens",
        "fronts": [
            {
                "name": "Thin lens equation",
                "ask": "How is the focal length $f$ of a thin lens related to the object distance $a$ and image distance $b$?"
            },
            {
                "name": "Linear magnification of a lens",
                "ask": "What is the linear magnification $\\Gamma$ of a lens, including its sign?",
                "given": [
                    "$a$ — distance from lens to object",
                    "$b$ — distance from lens to image"
                ]
            }
        ],
        "note": "For a virtual image $b<0$; for a diverging lens $f<0$. $\\Gamma<0$ means the image is inverted."
    },
    "lensmaker": {
        "title": "Lensmaker's equation",
        "fronts": [
            {
                "name": "Lensmaker's equation",
                "ask": "What is the power $1/f$ of a thin lens in air, given the signed radii of curvature of its surfaces?",
                "given": [
                    "$n$ — refractive index of the glass",
                    "$R_1$, $R_2$ — signed radii of curvature of the surfaces"
                ]
            }
        ],
        "note": "The radii are signed: $R>0$ if the center of curvature lies beyond the surface along the light's path. For a biconvex lens $R_1>0$, $R_2<0$."
    },
    "lenses-contact": {
        "title": "Thin lenses in contact",
        "fronts": [
            {
                "name": "Thin lenses in contact",
                "ask": "How do you find the combined focal length $F$ of several thin lenses in contact?",
                "given": [
                    "$f_i$ — focal lengths of the individual lenses"
                ]
            }
        ]
    },
    "optical-power": {
        "title": "Optical power",
        "fronts": [
            {
                "name": "Optical power of a lens",
                "ask": "What is the optical power $D_{\\rm opt}$ of a lens in diopters?",
                "given": [
                    "$f$ — focal length in meters"
                ]
            }
        ],
        "note": "A diverging lens has negative optical power."
    },
    "telescope-magnification": {
        "title": "Telescope magnification",
        "fronts": [
            {
                "name": "Telescope magnification",
                "ask": "What is the angular magnification $\\Gamma$ of a telescope, ignoring sign?",
                "given": [
                    "$F_{\\rm obj}$ — focal length of the objective",
                    "$f_{\\rm eye}$ — focal length of the eyepiece"
                ]
            }
        ]
    },
    "exit-pupil": {
        "title": "Exit pupil and brightness in a telescope",
        "fronts": [
            {
                "name": "Exit pupil of a telescope",
                "ask": "What is the exit pupil diameter $d'$ of a telescope?",
                "given": [
                    "$D$ — objective diameter",
                    "$\\Gamma$ — telescope magnification"
                ]
            },
            {
                "name": "Nebula brightness: telescope vs eye",
                "ask": "What is the ratio $B_{\\rm tel}/B_{\\rm eye}$ of a nebula's surface brightness with and without a telescope, at any magnification?",
                "given": [
                    "$D$ — objective diameter",
                    "$\\Gamma$ — telescope magnification",
                    "$d_{\\rm eye}$ — diameter of the eye's pupil"
                ]
            },
            {
                "name": "How much brighter a star looks in a telescope",
                "ask": "By what factor $F_{\\rm tel}/F_{\\rm eye}$ does a telescope brighten a star if the whole beam fits into the eye's pupil?",
                "given": [
                    "$D$ — objective diameter",
                    "$d_{\\rm eye}$ — diameter of the eye's pupil"
                ]
            }
        ],
        "note": "No light losses in the optics; a dark-adapted eye has $d_{\\rm eye}\\approx6$–$7$ mm. A telescope never makes an extended object brighter than it is to the naked eye. The lowest useful magnification is $\\Gamma_{\\min}=D/d_{\\rm eye}$; below it some of the starlight misses the pupil."
    },
    "telescope-fov": {
        "title": "Telescope field of view",
        "fronts": [
            {
                "name": "True field of view with an eyepiece",
                "ask": "What is the true field of view $\\Theta_{\\rm true}$ of a telescope with an eyepiece?",
                "given": [
                    "$\\Theta_{\\rm apparent}$ — apparent field of the eyepiece",
                    "$\\Gamma$ — telescope magnification"
                ]
            }
        ]
    },
    "telescope-focal-ratio": {
        "title": "Focal ratio and image brightness",
        "fronts": [
            {
                "name": "Focal ratio (f-number)",
                "ask": "What is the focal ratio $N$ of a lens (the number after \"f/\")?",
                "given": [
                    "$F$ — focal length",
                    "$D$ — objective diameter"
                ]
            },
            {
                "name": "Illuminance of a nebula's image",
                "ask": "What irradiance $E$ does a nebula of radiance $B$ produce on the detector, with the exact numerical factor?",
                "given": [
                    "$B$ — radiance of the object (W·m⁻²·sr⁻¹)",
                    "$D$ — objective diameter",
                    "$F$ — focal length"
                ]
            },
            {
                "name": "Exposure time for a nebula",
                "ask": "How does the exposure time $t$ for an equally bright image of a nebula scale with focal length and objective diameter?",
                "given": [
                    "$F$ — focal length",
                    "$D$ — objective diameter"
                ]
            }
        ],
        "note": "The relative aperture is $D/F$; photographic speed in the strict sense is $(D/F)^2$. The illuminance is for a distant object with no light losses."
    },
    "plate-scale": {
        "title": "Pixel scale",
        "fronts": [
            {
                "name": "Arcseconds per pixel",
                "ask": "How many arcseconds of sky $\\theta_{\\rm pix}$ does one pixel cover?",
                "given": [
                    "$p$ — pixel size",
                    "$F$ — focal length of the telescope"
                ]
            }
        ],
        "note": "$p$ and $F$ in the same units."
    },
    "detector-fov": {
        "title": "Camera field of view",
        "fronts": [
            {
                "name": "Camera field of view",
                "ask": "What is the exact field of view $\\Theta$ of a camera with a detector of size $d$?",
                "given": [
                    "$d$ — detector size",
                    "$F$ — focal length"
                ]
            }
        ],
        "note": "For small angles $\\Theta\\approx d/F$ (in radians)."
    },
    "focal-image-scale": {
        "title": "Image size in the focal plane",
        "fronts": [
            {
                "name": "Image size in the focal plane",
                "ask": "What is the image length $\\ell$ at the focus if the object extends an angle $\\theta$ from the axis, exactly and for small angles?",
                "given": [
                    "$F$ — focal length",
                    "$\\theta$ — angular size of the object, measured from the axis"
                ]
            }
        ]
    },
    "rayleigh": {
        "title": "Rayleigh criterion",
        "fronts": [
            {
                "name": "Telescope resolution (Rayleigh criterion)",
                "ask": "What is the angular resolution $\\theta_{\\rm min}$ of a telescope by the Rayleigh criterion?",
                "given": [
                    "$\\lambda$ — wavelength",
                    "$D$ — objective diameter"
                ]
            }
        ],
        "note": "The angle is in radians."
    },
    "airy-disk": {
        "title": "Airy disk",
        "fronts": [
            {
                "name": "Airy disk radius on the detector",
                "ask": "What is the radius $r_{\\rm Airy}$ of the Airy disk on a telescope's detector?",
                "given": [
                    "$\\lambda$ — wavelength",
                    "$F$ — focal length",
                    "$D$ — objective diameter"
                ]
            }
        ],
        "note": "This is a length on the detector. As an angle the radius is $1.22\\,\\lambda/D$, as in the Rayleigh criterion."
    },
    "grating": {
        "title": "Diffraction grating",
        "fronts": [
            {
                "name": "Diffraction grating maxima",
                "ask": "At normal incidence, what is the condition for a grating maximum of order $m$ at angle $\\theta_m$?",
                "given": [
                    "$d$ — grating period",
                    "$\\lambda$ — wavelength"
                ]
            },
            {
                "name": "Grating at oblique incidence",
                "ask": "State the condition for a grating maximum of order $m$ at incidence angle $\\alpha$ and diffraction angle $\\beta$ (both sign options).",
                "given": [
                    "$d$ — grating period",
                    "$\\lambda$ — wavelength"
                ]
            },
            {
                "name": "Angular dispersion of a grating",
                "ask": "What is the angular dispersion $d\\beta/d\\lambda$ of a grating at diffraction angle $\\beta$?",
                "given": [
                    "$m$ — order of the maximum",
                    "$d$ — grating period"
                ]
            },
            {
                "name": "Linear dispersion of a spectrograph",
                "ask": "What is the linear dispersion $dx/d\\lambda$ of a grating spectrograph?",
                "given": [
                    "$m$ — order of the maximum",
                    "$d$ — grating period",
                    "$\\beta$ — diffraction angle",
                    "$f$ — focal length of the camera"
                ]
            }
        ],
        "note": "At oblique incidence use \"$+$\" if both rays are on the same side of the normal and \"$-$\" if on opposite sides."
    },
    "grating-resolution": {
        "title": "Resolving power of a grating",
        "fronts": [
            {
                "name": "Resolving power of a grating",
                "ask": "What is resolving power $\\mathcal R$, and what does it equal for a diffraction grating?",
                "given": [
                    "$\\lambda$ — wavelength",
                    "$\\Delta\\lambda$ — smallest resolvable wavelength difference",
                    "$m$ — spectral order",
                    "$N$ — total number of grooves"
                ]
            }
        ]
    },
    "grating-central-width": {
        "title": "Width of a grating maximum",
        "fronts": [
            {
                "name": "Angular width of a grating maximum",
                "ask": "What is the full angular width $\\Delta\\theta_{\\rm full}$ of a principal maximum of a grating, from minimum to minimum?",
                "given": [
                    "$\\lambda$ — wavelength",
                    "$\\theta$ — angle of the maximum",
                    "$N$ — number of grooves",
                    "$d$ — grating period",
                    "$L$ — width of the grating"
                ]
            }
        ],
        "note": "$L=Nd$. The more grooves are lit, the thinner the line."
    },
    "spectral-resolution": {
        "title": "Spectral resolution",
        "fronts": [
            {
                "name": "Spectral resolution of an instrument",
                "ask": "How is spectral resolution $\\mathcal R$ found from the smallest resolvable difference in wavelength or radial velocity?",
                "given": [
                    "$\\lambda$ — wavelength",
                    "$\\Delta\\lambda$ — resolvable wavelength difference",
                    "$\\Delta v$ — resolvable radial velocity difference"
                ]
            }
        ]
    },
    "doppler-nonrel": {
        "title": "Doppler effect at low speeds",
        "fronts": [
            {
                "name": "Doppler effect for light",
                "ask": "By what fraction $\\Delta\\lambda/\\lambda_0$ is a spectral line shifted if the source's radial velocity is $v_r\\ll c$?",
                "given": [
                    "$v_r$ — radial velocity of the source, $v_r>0$ when receding"
                ]
            }
        ],
        "note": "For frequency the sign flips: $\\Delta\\nu/\\nu_0=-v_r/c$. In terms of redshift, $v_r=cz$. Valid for $z\\lesssim0.1$; beyond that use the relativistic formulas."
    },
    "doppler-sound": {
        "title": "Doppler effect for sound",
        "fronts": [
            {
                "name": "Doppler effect for sound",
                "ask": "What frequency $\\nu$ does an observer hear when they and the sound source move toward each other?",
                "given": [
                    "$\\nu_0$ — frequency of the source",
                    "$c_s$ — speed of sound",
                    "$v_{\\rm obs}$ — speed of the observer towards the source",
                    "$v_{\\rm src}$ — speed of the source towards the observer"
                ]
            }
        ],
        "note": "Speeds are measured relative to the medium. If the observer or the source is moving away, its speed is taken as negative."
    },
    "interferometer-resolution": {
        "title": "Interference: two telescopes and two slits",
        "fronts": [
            {
                "name": "Angular resolution of an interferometer",
                "ask": "What is the angular resolution $\\Delta\\theta$ of a two-telescope interferometer (the angle between adjacent fringes)?",
                "given": [
                    "$\\lambda$ — wavelength",
                    "$B$ — baseline, the distance between the telescopes"
                ]
            },
            {
                "name": "Fringe width in Young's experiment",
                "ask": "What is the spacing $\\Delta x$ between adjacent bright fringes on a distant screen in Young's experiment?",
                "given": [
                    "$\\lambda$ — wavelength",
                    "$l$ — distance to the screen",
                    "$d$ — slit separation"
                ]
            }
        ],
        "note": "$\\Delta\\theta$ is in radians. The Young fringe width assumes $l\\gg d$."
    },
    "snell": {
        "title": "Refraction of light",
        "fronts": [
            {
                "name": "Snell's law of refraction",
                "ask": "How are a ray's angles from the normal $\\theta_1$, $\\theta_2$ related to the refractive indices $n_1$, $n_2$ of the two media?"
            },
            {
                "name": "Apparent depth of water",
                "ask": "What is the apparent depth $h'$ of a pool when you look straight down?",
                "given": [
                    "$h$ — true depth",
                    "$n$ — refractive index of water"
                ]
            }
        ]
    },
    "achromatic-doublet": {
        "title": "Achromatic doublet",
        "fronts": [
            {
                "name": "Achromatic doublet condition",
                "ask": "How are the powers $\\Phi_1$, $\\Phi_2$ and Abbe numbers $V_1$, $V_2$ of the two lenses in a cemented achromat related?"
            }
        ],
        "note": "A smaller Abbe number means stronger dispersion. The condition is equivalent to equal total optical power for two colors."
    },
    "equivalent-width": {
        "title": "Equivalent width of a line",
        "fronts": [
            {
                "name": "Equivalent width of a line",
                "ask": "How is the equivalent width $W_\\lambda$ of a spectral line defined in wavelength units?",
                "given": [
                    "$F_\\lambda^L$ — flux in the line",
                    "$F_\\lambda^C$ — flux in the nearby continuum"
                ]
            },
            {
                "name": "Equivalent width in frequency units",
                "ask": "How do you convert a line's equivalent width from wavelength units $W_\\lambda$ to frequency units $W_\\nu$?",
                "given": [
                    "$W_\\lambda$ — equivalent width in wavelength",
                    "$\\nu_0$, $\\lambda_0$ — frequency and wavelength of the line"
                ]
            }
        ]
    },
    "radiometer": {
        "title": "Radio telescope noise",
        "fronts": [
            {
                "name": "Radio telescope sensitivity",
                "ask": "What random error $\\Delta T$ does noise cause in a radio telescope's temperature measurement?",
                "given": [
                    "$T_{\\rm sys}$ — system noise temperature",
                    "$\\Delta\\nu$ — bandwidth",
                    "$t$ — integration time"
                ]
            }
        ],
        "note": "For a single ideal receiver with thermal noise; bandwidth in hertz."
    },
    "antenna-flux-power": {
        "title": "Power received by a radio telescope",
        "fronts": [
            {
                "name": "Power received by a radio telescope",
                "ask": "What power $P$ does a radio telescope collect from a source within a bandwidth $\\Delta\\nu$, in both polarizations?",
                "given": [
                    "$S_\\nu$ — spectral flux density",
                    "$A_{\\rm eff}$ — effective area of the antenna",
                    "$\\Delta\\nu$ — bandwidth"
                ]
            }
        ],
        "note": "A simple receiver picks up one polarization, so from an unpolarized source it gets half of this power."
    },
    "ideal-gas": {
        "title": "Ideal gas law",
        "fronts": [
            {
                "name": "Ideal gas law",
                "ask": "How are the pressure $p$, volume $V$ and temperature $T$ of an ideal gas related, in terms of moles and of particles?",
                "given": [
                    "$\\nu$ — number of moles",
                    "$N$ — number of particles",
                    "$R$ — universal gas constant"
                ]
            },
            {
                "name": "Number density and spacing of molecules",
                "ask": "What are the number density $n$ of gas molecules and the approximate distance $\\langle s\\rangle$ between neighbors?",
                "given": [
                    "$p$ — pressure",
                    "$T$ — temperature"
                ]
            }
        ]
    },
    "amount-of-substance": {
        "title": "Amount of substance",
        "fronts": [
            {
                "name": "Amount of substance in moles",
                "ask": "How many moles $\\nu$ are in a sample, given its number of particles or its mass?",
                "given": [
                    "$N$ — number of particles",
                    "$N_A$ — Avogadro's number",
                    "$m$ — total mass of the substance",
                    "$\\mu$ — molar mass"
                ]
            },
            {
                "name": "Mass of one molecule",
                "ask": "What is the mass $m_0$ of one molecule of a substance with a known molar mass?",
                "given": [
                    "$\\mu$ — molar mass",
                    "$N_A$ — Avogadro's number"
                ]
            }
        ]
    },
    "gas-density": {
        "title": "Density of an ideal gas",
        "fronts": [
            {
                "name": "Density of an ideal gas",
                "ask": "What is the density $\\rho$ of an ideal gas at a known pressure and temperature?",
                "given": [
                    "$p$ — pressure",
                    "$T$ — temperature",
                    "$\\mu$ — molar mass",
                    "$m$ — mass of a molecule",
                    "$R$ — universal gas constant"
                ]
            }
        ]
    },
    "mixture-molar-mass": {
        "title": "Mean molar mass of a mixture",
        "fronts": [
            {
                "name": "Molar mass of a mixture from mole fractions",
                "ask": "What is the molar mass $\\bar\\mu$ of a gas mixture, given the mole fractions?",
                "given": [
                    "$x_i$ — mole fractions of the gases",
                    "$\\mu_i$ — their molar masses"
                ]
            },
            {
                "name": "Molar mass of a mixture from mass fractions",
                "ask": "What is the molar mass $\\bar\\mu$ of a gas mixture, given the mass fractions?",
                "given": [
                    "$w_i$ — mass fractions of the gases",
                    "$\\mu_i$ — their molar masses"
                ]
            },
            {
                "name": "Mean particle mass of a neutral gas",
                "ask": "What is the mean particle mass $\\mu$ (in atomic mass units) of a neutral atomic gas with mass fractions $X$, $Y$, $Z$?",
                "given": [
                    "$X$, $Y$, $Z$ — mass fractions of hydrogen, helium and metals",
                    "$\\langle A\\rangle$ — mean atomic mass of the metals"
                ]
            }
        ],
        "note": "For molecular hydrogen $\\rm H_2$ use $X/2$ instead of $X$. A fully ionized gas follows a different formula: $1/\\mu\\simeq2X+3Y/4+Z/2$."
    },
    "monoatomic-energy": {
        "title": "Internal energy of a monatomic gas",
        "fronts": [
            {
                "name": "Internal energy of a monatomic gas",
                "ask": "What is the internal energy $U$ of a monatomic ideal gas?",
                "given": [
                    "$T$ — temperature",
                    "$N$ — number of atoms",
                    "$\\nu$ — number of moles",
                    "$R$ — universal gas constant"
                ]
            }
        ]
    },
    "rms-speed": {
        "title": "RMS speed of molecules",
        "fronts": [
            {
                "name": "RMS speed of molecules",
                "ask": "What is the rms speed $v_{\\rm rms}$ of gas molecules?",
                "given": [
                    "$T$ — temperature",
                    "$m$ — mass of a molecule",
                    "$\\mu$ — molar mass",
                    "$R$ — universal gas constant"
                ]
            }
        ]
    },
    "sound-speed": {
        "title": "Speed of sound",
        "fronts": [
            {
                "name": "Speed of sound in a gas",
                "ask": "What is the speed of sound $c_s$ in an ideal gas?",
                "given": [
                    "$\\gamma$ — adiabatic index",
                    "$T$ — temperature",
                    "$\\mu$ — mass of a molecule in units of $m_u$",
                    "$m_u$ — atomic mass unit",
                    "$\\mu_{\\rm mol}$ — molar mass",
                    "$R$ — universal gas constant"
                ]
            }
        ]
    },
    "barometric": {
        "title": "Barometric formula and scale height",
        "fronts": [
            {
                "name": "Atmospheric pressure at altitude",
                "ask": "What is the pressure $p(h)$ at height $h$ in an isothermal atmosphere with a known scale height?",
                "given": [
                    "$p_0$ — pressure at the surface",
                    "$H$ — scale height"
                ]
            },
            {
                "name": "Atmospheric scale height",
                "ask": "What is the scale height $H$ of an atmosphere at temperature $T$?",
                "given": [
                    "$T$ — temperature",
                    "$g$ — gravitational acceleration",
                    "$m$ — mass of a molecule",
                    "$\\mu$ — molar mass",
                    "$R$ — universal gas constant"
                ]
            }
        ],
        "note": "Temperature, composition and $g$ are taken as the same at all heights."
    },
    "mean-free-path": {
        "title": "Mean free path",
        "fronts": [
            {
                "name": "Mean free path of a molecule",
                "ask": "What is the mean free path $\\ell$ of a gas molecule if the other molecules are moving too?",
                "given": [
                    "$n$ — number density of molecules",
                    "$\\sigma$ — collision cross-section"
                ]
            },
            {
                "name": "Collision cross-section of two balls",
                "ask": "What is the collision cross-section $\\sigma$ of two identical hard-ball molecules of diameter $d$?",
                "given": [
                    "$d$ — diameter of a ball"
                ]
            },
            {
                "name": "Time between molecular collisions",
                "ask": "How do you find the mean time $\\tau$ between a molecule's collisions from its mean free path?",
                "given": [
                    "$\\ell$ — mean free path",
                    "$\\bar v$ — mean speed of the molecules"
                ]
            }
        ],
        "note": "The mean free path accounts for all molecules moving. For fixed targets, such as a photon among atoms, the $\\sqrt2$ is absent."
    },
    "maxwell-1d": {
        "title": "Maxwell distribution along one axis",
        "fronts": [
            {
                "name": "Maxwell distribution along one axis",
                "ask": "State the Maxwell distribution $f(v_x)$ for a single velocity component $v_x$ of the molecules.",
                "given": [
                    "$m$ — mass of a molecule",
                    "$T$ — temperature"
                ]
            }
        ],
        "note": "Normalization: $\\int_{-\\infty}^{\\infty}f(v_x)\\,dv_x=1$."
    },
    "maxwell-speed": {
        "title": "Maxwell distribution of speeds",
        "fronts": [
            {
                "name": "Maxwell distribution of speeds",
                "ask": "State the Maxwell distribution $f(v)$ for the molecular speed $v$.",
                "given": [
                    "$m$ — mass of a molecule",
                    "$T$ — temperature"
                ]
            },
            {
                "name": "Most probable molecular speed",
                "ask": "What is the most probable speed $v_{\\rm mp}$ of gas molecules?",
                "given": [
                    "$T$ — temperature",
                    "$m$ — mass of a molecule"
                ]
            },
            {
                "name": "Mean molecular speed",
                "ask": "What is the arithmetic mean speed $\\langle v\\rangle$ of gas molecules?",
                "given": [
                    "$T$ — temperature",
                    "$m$ — mass of a molecule"
                ]
            }
        ],
        "note": "Order of the speeds: $v_{\\rm mp}<\\langle v\\rangle<v_{\\rm rms}$."
    },
    "boltzmann": {
        "title": "Boltzmann distribution",
        "fronts": [
            {
                "name": "Boltzmann formula for level populations",
                "ask": "What is the population ratio $n_i/n_j$ of two energy levels at temperature $T$?",
                "given": [
                    "$g_i$, $g_j$ — statistical weights of the levels",
                    "$E_i$, $E_j$ — energies of the levels",
                    "$T$ — temperature"
                ]
            }
        ],
        "note": "Holds in thermal equilibrium."
    },
    "adiabat": {
        "title": "Adiabatic process in an ideal gas",
        "fronts": [
            {
                "name": "Adiabatic process: pressure and volume",
                "ask": "How are the pressure $p$ and volume $V$ of an ideal gas related in an adiabatic process?",
                "given": [
                    "$\\gamma$ — adiabatic index"
                ]
            },
            {
                "name": "Adiabatic process: temperature and pressure",
                "ask": "How are the temperature $T$ and pressure $p$ of an ideal gas related in an adiabatic process?",
                "given": [
                    "$\\gamma$ — adiabatic index"
                ]
            },
            {
                "name": "Adiabatic index: definition",
                "ask": "How do you find the adiabatic index $\\gamma$ from a gas's heat capacities?",
                "given": [
                    "$C_p$ — heat capacity at constant pressure",
                    "$C_V$ — heat capacity at constant volume"
                ]
            },
            {
                "name": "Adiabatic index from molecular structure",
                "ask": "What is the adiabatic index $\\gamma$ of a gas whose molecules have $i$ degrees of freedom?",
                "given": [
                    "$i$ — degrees of freedom of a molecule"
                ]
            }
        ],
        "note": "In terms of $T$ and $V$: $TV^{\\gamma-1}={\\rm const}$. Monatomic gas: $i=3$, $\\gamma=5/3$; diatomic without vibrations: $i=5$, $\\gamma=7/5$."
    },
    "photon-energy": {
        "title": "Photon energy",
        "fronts": [
            {
                "name": "Photon energy",
                "ask": "What is the energy $E$ of a photon with a known frequency or wavelength?",
                "given": [
                    "$\\nu$ — frequency",
                    "$\\lambda$ — wavelength"
                ]
            },
            {
                "name": "Photon wavelength in nm from energy in eV",
                "ask": "How do you get a photon's wavelength $\\lambda$ in nanometers from its energy $E$ in electronvolts?",
                "given": [
                    "$E$ — photon energy in eV"
                ]
            }
        ]
    },
    "photon-rate": {
        "title": "Photons per second",
        "fronts": [
            {
                "name": "Photons emitted per second",
                "ask": "How many photons per second $\\dot N$ does a monochromatic source of power $P$ emit?",
                "given": [
                    "$P$ — radiant power",
                    "$\\nu$ — frequency",
                    "$\\lambda$ — wavelength"
                ]
            }
        ]
    },
    "radiation-constant": {
        "title": "Energy density of blackbody radiation",
        "fronts": [
            {
                "name": "Radiation constant",
                "ask": "How is the radiation constant $a$ expressed in terms of $\\sigma$, and in terms of $k_B$, $\\hbar$ and $c$?",
                "given": [
                    "$\\sigma$ — Stefan–Boltzmann constant"
                ]
            },
            {
                "name": "Energy density of blackbody radiation",
                "ask": "What is the energy density $u$ of blackbody radiation at temperature $T$?",
                "given": [
                    "$T$ — temperature",
                    "$a$ — radiation constant"
                ]
            }
        ]
    },
    "photon-gas-pressure": {
        "title": "Pressure of thermal radiation",
        "fronts": [
            {
                "name": "Radiation pressure inside a star",
                "ask": "What pressure $p_{\\rm rad}$ does thermal radiation in equilibrium exert inside a star?",
                "given": [
                    "$u$ — radiation energy density",
                    "$T$ — temperature"
                ]
            }
        ],
        "note": "For a photon gas $p=u/3$, whereas for an ordinary monatomic gas $p=2u/3$."
    },
    "planck-nu": {
        "title": "Planck's law in frequency",
        "fronts": [
            {
                "name": "Planck's law in frequency",
                "ask": "State Planck's law for the blackbody brightness $B_\\nu(T)$ per unit frequency.",
                "given": [
                    "$\\nu$ — frequency",
                    "$T$ — temperature"
                ]
            }
        ]
    },
    "planck-lambda": {
        "title": "Planck's law in wavelength",
        "fronts": [
            {
                "name": "Planck's law in wavelength",
                "ask": "State Planck's law for the blackbody brightness $B_\\lambda(T)$ per unit wavelength.",
                "given": [
                    "$\\lambda$ — wavelength",
                    "$T$ — temperature"
                ]
            }
        ]
    },
    "rayleigh-jeans": {
        "title": "Rayleigh–Jeans approximation",
        "fronts": [
            {
                "name": "Rayleigh–Jeans law in frequency",
                "ask": "What is the blackbody brightness $B_\\nu$ per unit frequency in the Rayleigh–Jeans limit?",
                "given": [
                    "$\\nu$ — frequency",
                    "$T$ — temperature"
                ]
            },
            {
                "name": "Rayleigh–Jeans law in wavelength",
                "ask": "What is the blackbody brightness $B_\\lambda$ per unit wavelength in the Rayleigh–Jeans limit?",
                "given": [
                    "$\\lambda$ — wavelength",
                    "$T$ — temperature"
                ]
            }
        ],
        "note": "In the radio band this approximation almost always holds."
    },
    "brightness-temperature": {
        "title": "Brightness temperature",
        "fronts": [
            {
                "name": "Brightness temperature of a radio source",
                "ask": "What is the brightness temperature $T_b$ of a radio source in the Rayleigh–Jeans limit?",
                "given": [
                    "$I_\\nu$ — specific intensity",
                    "$\\nu$ — frequency"
                ]
            }
        ],
        "note": "Valid for $h\\nu\\ll kT_b$."
    },
    "specific-intensity": {
        "title": "Specific intensity and flux",
        "fronts": [
            {
                "name": "Specific intensity: definition",
                "ask": "How is the specific intensity $I_\\nu$ defined for a beam crossing a small surface at angle $\\theta$ to its normal?",
                "given": [
                    "$dE$ — energy passing through",
                    "$dA$ — area of the surface",
                    "$dt$ — time",
                    "$d\\nu$ — frequency band",
                    "$d\\Omega$ — solid angle of the beam",
                    "$\\theta$ — angle from the normal"
                ]
            },
            {
                "name": "Flux contribution from a bit of sky",
                "ask": "What flux $dF_\\nu$ through a surface comes from a tiny patch of sky at angle $\\theta$ to its normal?",
                "given": [
                    "$I_\\nu$ — intensity of that patch",
                    "$d\\Omega$ — its solid angle",
                    "$\\theta$ — angle from the surface normal"
                ]
            },
            {
                "name": "Flux from a source of small angular size",
                "ask": "What flux $F_\\nu$ does a uniformly bright source of small angular size send onto a surface facing it?",
                "given": [
                    "$I_\\nu$ — intensity of the source",
                    "$\\Omega$ — solid angle of the source"
                ]
            }
        ],
        "note": "In empty space $I_\\nu$ does not change along a ray."
    },
    "optical-depth": {
        "title": "Optical depth and attenuation of light",
        "fronts": [
            {
                "name": "Optical depth",
                "ask": "What is the optical depth $\\tau$ of a layer, in general and for a uniform layer of particles with cross-section $\\sigma$?",
                "given": [
                    "$\\alpha_\\nu$ — absorption coefficient",
                    "$s$ — path along the ray",
                    "$n$ — number density of particles",
                    "$\\sigma$ — absorption cross-section",
                    "$L$ — thickness of the layer"
                ]
            },
            {
                "name": "Attenuation of light in matter",
                "ask": "What is the intensity $I$ of light after a layer that only absorbs and does not glow?",
                "given": [
                    "$I_0$ — intensity before the layer",
                    "$\\tau$ — optical depth"
                ]
            }
        ],
        "note": "$\\alpha_\\nu=n\\sigma$. The medium is transparent for $\\tau\\ll1$ and opaque for $\\tau\\gg1$."
    },
    "column-density": {
        "title": "Column density",
        "fronts": [
            {
                "name": "Column density",
                "ask": "What is the column density $N_{\\rm col}$, in general and for a uniform layer?",
                "given": [
                    "$n$ — number density of particles",
                    "$l$ — path along the ray",
                    "$L$ — thickness of the layer"
                ]
            },
            {
                "name": "Gas mass in a line-of-sight column",
                "ask": "What is the mass $M$ of gas in a line-of-sight column of cross-section $S$, given the column density?",
                "given": [
                    "$N_{\\rm col}$ — number of particles in a column of unit cross-section",
                    "$m$ — mass of a particle"
                ]
            }
        ]
    },
    "radiative-transfer": {
        "title": "Radiative transfer",
        "fronts": [
            {
                "name": "Radiative transfer equation",
                "ask": "How does a ray's intensity change per unit path $dI_\\nu/ds$ in gas that both absorbs and emits?",
                "given": [
                    "$I_\\nu$ — intensity of the ray",
                    "$j_\\nu$ — emission coefficient",
                    "$\\alpha_\\nu$ — absorption coefficient"
                ]
            },
            {
                "name": "Radiative transfer in terms of optical depth",
                "ask": "State the transfer equation for $dI_\\nu/d\\tau_\\nu$ (with $\\tau_\\nu$ growing along the ray) and define the source function $S_\\nu$.",
                "given": [
                    "$I_\\nu$ — intensity of the ray",
                    "$j_\\nu$ — emission coefficient",
                    "$\\alpha_\\nu$ — absorption coefficient"
                ]
            }
        ],
        "note": "If $\\tau$ is counted against the ray, from the observer inwards, the signs on the right flip. Check the direction in the problem statement."
    },
    "uniform-slab": {
        "title": "Emission of a uniform gas slab",
        "fronts": [
            {
                "name": "Gas cloud in front of a bright source",
                "ask": "What intensity $I_\\nu$ emerges from a uniform cloud that dims the background light and glows itself?",
                "given": [
                    "$I_{\\nu,0}$ — background intensity",
                    "$S_\\nu$ — source function, the gas's own brightness",
                    "$\\tau_\\nu$ — optical depth of the cloud"
                ]
            }
        ],
        "note": "With no background $I_\\nu=S_\\nu(1-e^{-\\tau_\\nu})$. In thermal equilibrium $S_\\nu=B_\\nu(T)$."
    },
    "light-pressure": {
        "title": "Radiation pressure",
        "fronts": [
            {
                "name": "Pressure of light on a surface",
                "ask": "What pressure $p$ does light exert on a partly reflecting surface at normal incidence?",
                "given": [
                    "$I$ — radiative flux (W/m²)",
                    "$\\mathcal R$ — reflectivity"
                ]
            },
            {
                "name": "Energy density of a light beam",
                "ask": "What is the energy density $u$ in a parallel beam of light of intensity $I$?",
                "given": [
                    "$I$ — radiative flux (W/m²)"
                ]
            }
        ],
        "note": "Full absorption: $\\mathcal R=0$, $p=I/c$. Perfect mirror: $\\mathcal R=1$, $p=2I/c$. The energy density is for the incident beam alone, without the reflected one."
    },
    "radiation-force": {
        "title": "Radiation pressure force",
        "fronts": [
            {
                "name": "Force of starlight on a solar sail",
                "ask": "With what force $F$ does starlight push a flat, partly reflecting sail that faces the star?",
                "given": [
                    "$p$ — radiation pressure",
                    "$S$ — area of the sail",
                    "$L$ — luminosity of the star",
                    "$r$ — distance to the star",
                    "$\\mathcal R$ — reflectivity"
                ]
            },
            {
                "name": "Dust grain: light pressure vs gravity",
                "ask": "What is the ratio $\\beta$ of radiation pressure to the star's gravity for a spherical dust grain that absorbs all light?",
                "given": [
                    "$L$ — luminosity of the star",
                    "$M$ — mass of the star",
                    "$\\rho$ — density of the grain",
                    "$s$ — radius of the grain"
                ]
            }
        ],
        "note": "$\\beta$ does not depend on the distance to the star: light and gravity both weaken as $1/r^2$. If $\\beta>1$ the grain is blown away."
    },
    "stellar-wind-pressure": {
        "title": "Ram pressure of a stellar wind",
        "fronts": [
            {
                "name": "Ram pressure of a stellar wind",
                "ask": "What ram pressure $p_{\\rm dyn}$ does a stellar wind exert on an obstacle that stops it?",
                "given": [
                    "$v$ — wind speed",
                    "$\\rho$ — density of the wind",
                    "$n$ — number density of particles",
                    "$m$ — mass of a particle"
                ]
            }
        ],
        "note": "This is the momentum flux, so there is no factor of $1/2$ as in Bernoulli's equation."
    },
    "thermal-doppler": {
        "title": "Thermal line broadening",
        "fronts": [
            {
                "name": "Thermal width of a spectral line",
                "ask": "What is the relative full width at half maximum $\\Delta\\lambda_{\\rm FWHM}/\\lambda_0$ of a line broadened only by thermal motion?",
                "given": [
                    "$T$ — gas temperature",
                    "$m$ — mass of the atom"
                ]
            }
        ],
        "note": "The relative width in frequency is the same: $\\Delta\\nu/\\nu_0=\\Delta\\lambda/\\lambda_0$."
    },
    "magnetic-pressure": {
        "title": "Magnetic and thermal pressure of a plasma",
        "fronts": [
            {
                "name": "Magnetic pressure",
                "ask": "What is the magnetic pressure $P_B$ in SI units?",
                "given": [
                    "$B$ — magnetic field",
                    "$\\mu_0$ — vacuum permeability"
                ]
            }
        ],
        "note": "Magnetic pressure is in SI units. If $P_B\\gg P_{\\rm th}$ the plasma moves along the field lines; if $P_B\\ll P_{\\rm th}$ the plasma drags the field along. The thermal pressure is $P_{\\rm th}=nkT$, with $n$ counting both ions and electrons."
    },
    "debye-length": {
        "title": "Debye length",
        "fronts": [
            {
                "name": "Debye length",
                "ask": "What is the Debye length $\\lambda_D$ in a plasma, in SI units?",
                "given": [
                    "$T$ — plasma temperature",
                    "$n_e$ — electron number density",
                    "$e$ — elementary charge",
                    "$\\varepsilon_0$ — vacuum permittivity"
                ]
            }
        ],
        "note": "Only screening by electrons is included."
    },
    "continuity-fluid": {
        "title": "Conservation of mass in a flow",
        "fronts": [
            {
                "name": "Continuity equation",
                "ask": "State the continuity equation for density $\\rho$ and flow velocity $\\vec v$ in differential form.",
                "given": [
                    "$t$ — time"
                ]
            },
            {
                "name": "Mass-loss rate of a stellar wind",
                "ask": "How much mass per unit time $\\dot M$ does a star lose through a steady wind blowing equally in all directions?",
                "given": [
                    "$r$ — distance from the star's center",
                    "$\\rho$ — wind density at that distance",
                    "$v$ — wind speed there"
                ]
            }
        ],
        "note": "For an incompressible fluid $\\nabla\\cdot\\vec v=0$."
    },
    "toomre-q": {
        "title": "Toomre criterion",
        "fronts": [
            {
                "name": "Toomre parameter of a gas disk",
                "ask": "What is the Toomre parameter $Q$ of a thin gas disk?",
                "given": [
                    "$c_s$ — speed of sound",
                    "$\\kappa$ — epicyclic frequency",
                    "$\\Sigma$ — surface density of the disk"
                ]
            }
        ],
        "note": "A gas disk is stable against ring-like perturbations if $Q>1$."
    },
    "snr": {
        "title": "Signal-to-noise ratio",
        "fronts": [
            {
                "name": "CCD signal-to-noise ratio",
                "ask": "What is the signal-to-noise ratio ${\\rm SNR}$ of a star on a CCD, including sky background, dark current and readout noise?",
                "given": [
                    "$N_s$ — electrons from the star over the exposure",
                    "$N_b$ — sky background electrons over all $n_{\\rm pix}$ pixels",
                    "$N_d$ — dark current electrons over all $n_{\\rm pix}$ pixels",
                    "$n_{\\rm pix}$ — number of pixels under the star",
                    "$\\sigma_R$ — readout noise per pixel"
                ]
            }
        ],
        "note": "Noise terms add in quadrature. Problems may leave some of them out."
    },
    "debroglie": {
        "title": "De Broglie wavelength",
        "fronts": [
            {
                "name": "De Broglie wavelength",
                "ask": "What is a particle's de Broglie wavelength $\\lambda$, exactly and at low speed?",
                "given": [
                    "$p$ — momentum of the particle",
                    "$m$ — mass of the particle",
                    "$v$ — speed of the particle"
                ]
            }
        ]
    },
    "bohr-angular": {
        "title": "Bohr's rule for orbits",
        "fronts": [
            {
                "name": "Bohr's quantization rule",
                "ask": "State Bohr's quantization rule for the angular momentum of an electron in an allowed orbit.",
                "given": [
                    "$m_e$ — electron mass",
                    "$v$ — electron speed",
                    "$r$ — orbit radius",
                    "$n$ — orbit number"
                ]
            }
        ]
    },
    "bohr-levels": {
        "title": "Hydrogen atom levels",
        "fronts": [
            {
                "name": "Electron orbit radius in the Bohr atom",
                "ask": "What is the radius $r_n$ of orbit number $n$ in a Bohr atom with nuclear charge $Z$?",
                "given": [
                    "$a_0$ — Bohr radius",
                    "$Z$ — nuclear charge"
                ]
            },
            {
                "name": "Energy level of the hydrogen atom",
                "ask": "What is the energy $E_n$, in eV, of level $n$ in a hydrogen-like ion with nuclear charge $Z$?",
                "given": [
                    "$Z$ — nuclear charge"
                ]
            },
            {
                "name": "Statistical weight of a hydrogen level",
                "ask": "What is the statistical weight $g_n$ of hydrogen level $n$, counting spin?"
            }
        ],
        "note": "A hydrogen-like ion is a nucleus with one electron: $\\rm H$, $\\rm He^+$, $\\rm Li^{2+}$. Energy is measured from a free electron."
    },
    "rydberg": {
        "title": "Rydberg formula",
        "fronts": [
            {
                "name": "Rydberg formula",
                "ask": "State the Rydberg formula for the wavelength $\\lambda$ of a photon emitted by a hydrogen-like ion.",
                "given": [
                    "$R_\\infty$ — Rydberg constant",
                    "$Z$ — nuclear charge",
                    "$n_1$, $n_2$ — numbers of the lower and upper levels"
                ]
            },
            {
                "name": "Wavelength of the 3 to 1 transition",
                "ask": "How do you find the wavelength $\\lambda_{13}$ of the 3–1 transition from those of the 2–1 and 3–2 transitions?",
                "given": [
                    "$\\lambda_{12}$ — wavelength of the transition between 1 and 2",
                    "$\\lambda_{23}$ — wavelength of the transition between 2 and 3"
                ]
            }
        ],
        "note": "$R_\\infty\\approx1.097\\times10^7\\ {\\rm m^{-1}}$. The three-wavelength rule holds for any atom: the photon energies add up."
    },
    "photoelectric": {
        "title": "Photoelectric effect",
        "fronts": [
            {
                "name": "Photoelectric equation",
                "ask": "In the photoelectric effect, how are light frequency $\\nu$, work function $A$ and maximum electron kinetic energy $K_{\\max}$ related?"
            },
            {
                "name": "Stopping voltage",
                "ask": "How is the stopping voltage $U_{\\rm stop}$ related to the maximum kinetic energy $K_{\\max}$ of photoelectrons?",
                "given": [
                    "$e$ — elementary charge"
                ]
            },
            {
                "name": "Photoelectric cutoff wavelength",
                "ask": "What is the cutoff wavelength $\\lambda_{\\rm red}$ for the photoelectric effect?",
                "given": [
                    "$A$ — work function"
                ]
            }
        ],
        "note": "Light with $\\lambda>\\lambda_{\\rm red}$ ejects no electrons, however bright it is."
    },
    "photo-current": {
        "title": "Photocell current",
        "fronts": [
            {
                "name": "Maximum photocell current",
                "ask": "What is the saturation current $I_{\\rm sat}$ of a photocell, given the number of photons hitting the cathode per second?",
                "given": [
                    "$\\dot N_\\gamma$ — incident photons per second",
                    "$\\eta$ — quantum efficiency, electrons per photon",
                    "$e$ — elementary charge"
                ]
            }
        ]
    },
    "radioactive-decay": {
        "title": "Radioactive decay",
        "fronts": [
            {
                "name": "Radioactive decay law",
                "ask": "How many radioactive nuclei $N$ are left at time $t$ if the decay constant is $\\lambda$?",
                "given": [
                    "$N_0$ — initial number of nuclei",
                    "$\\lambda$ — decay constant"
                ]
            },
            {
                "name": "Mean lifetime of a nucleus",
                "ask": "What is the mean lifetime $\\tau$ of a nucleus with decay constant $\\lambda$?",
                "given": [
                    "$\\lambda$ — decay constant"
                ]
            },
            {
                "name": "Half-life",
                "ask": "How do you get the half-life $T_{1/2}$ from the decay constant $\\lambda$?",
                "given": [
                    "$\\lambda$ — decay constant"
                ]
            },
            {
                "name": "Decay through several channels",
                "ask": "What is the total decay constant $\\lambda$ of a nucleus that can decay in several ways?",
                "given": [
                    "$\\lambda_i$ — decay constants of the individual channels"
                ]
            }
        ],
        "note": "In time $\\tau$ the number of nuclei drops by a factor of $e$. $T_{1/2}=\\tau\\ln2\\approx0.69\\,\\tau$."
    },
    "mass-energy": {
        "title": "Nuclear mass and energy",
        "fronts": [
            {
                "name": "Rest energy and nuclear binding energy",
                "ask": "What is a body's rest energy $E$, and what is a nucleus's binding energy $E_{\\rm bind}$ in terms of its mass defect?",
                "given": [
                    "$m$ — mass of the body",
                    "$\\Delta m$ — mass defect of the nucleus"
                ]
            },
            {
                "name": "Mass defect of a nucleus",
                "ask": "What is the mass defect $\\Delta m$ of a nucleus?",
                "given": [
                    "$Z$ — number of protons",
                    "$A$ — mass number",
                    "$m_p$, $m_n$ — proton and neutron masses",
                    "$M_{\\rm nuc}$ — mass of the nucleus"
                ]
            },
            {
                "name": "Atomic mass unit in MeV",
                "ask": "What is the rest energy of one atomic mass unit in MeV?"
            }
        ],
        "note": "$M_{\\rm nuc}$ is the mass of the bare nucleus. If the atomic mass is given, use the hydrogen atom mass instead of $m_p$."
    },
    "alpha-beta": {
        "title": "Nuclear decays",
        "fronts": [
            {
                "name": "Alpha decay",
                "ask": "Write the equation for the alpha decay of a nucleus ${}^A_ZX$.",
                "given": [
                    "$A$ — mass number",
                    "$Z$ — nuclear charge"
                ]
            },
            {
                "name": "Beta-minus decay",
                "ask": "Write the equation for the beta-minus decay of a nucleus ${}^A_ZX$.",
                "given": [
                    "$A$ — mass number",
                    "$Z$ — nuclear charge"
                ]
            },
            {
                "name": "Beta-plus decay",
                "ask": "Write the equation for the beta-plus decay of a nucleus ${}^A_ZX$.",
                "given": [
                    "$A$ — mass number",
                    "$Z$ — nuclear charge"
                ]
            },
            {
                "name": "Electron capture",
                "ask": "Write the equation for electron capture by a nucleus ${}^A_ZX$.",
                "given": [
                    "$A$ — mass number",
                    "$Z$ — nuclear charge"
                ]
            }
        ],
        "note": "Every reaction conserves total $A$ and total charge."
    },
    "quantum-angular-momentum": {
        "title": "Orbital angular momentum and spin",
        "fronts": [
            {
                "name": "Orbital angular momentum of an electron",
                "ask": "In quantum mechanics, what is the magnitude $L$ of an electron's orbital angular momentum?",
                "given": [
                    "$\\ell$ — orbital quantum number"
                ]
            },
            {
                "name": "Orbital angular momentum along an axis",
                "ask": "What values can the $z$ component $L_z$ of an electron's orbital angular momentum take?",
                "given": [
                    "$m_\\ell$ — magnetic quantum number"
                ]
            },
            {
                "name": "Spin of a particle",
                "ask": "What is the magnitude $S$ of the spin angular momentum of a particle with spin quantum number $s$?",
                "given": [
                    "$s$ — spin quantum number"
                ]
            }
        ],
        "note": "$m_\\ell$ is an integer from $-\\ell$ to $\\ell$. For an electron $s=1/2$."
    },
    "compton": {
        "title": "Compton effect",
        "fronts": [
            {
                "name": "Compton effect",
                "ask": "By how much $\\Delta\\lambda$ does a photon's wavelength grow in Compton scattering off an electron at rest?",
                "given": [
                    "$\\varphi$ — scattering angle of the photon",
                    "$m_e$ — electron mass"
                ]
            }
        ],
        "note": "The electron's Compton wavelength is $h/(m_ec)\\approx2.43\\times10^{-12}$ m."
    },
    "einstein-ab": {
        "title": "Einstein coefficients",
        "fronts": [
            {
                "name": "Relation between Einstein coefficients",
                "ask": "How is the Einstein coefficient $A_{21}$ related to $B_{21}$, with $B_{21}$ defined via the energy density $u_\\nu$?",
                "given": [
                    "$B_{21}$ — stimulated emission coefficient",
                    "$\\nu$ — transition frequency"
                ]
            }
        ],
        "note": "$B_{21}$ is defined with the radiation energy density per unit frequency $u_\\nu$. If it is defined with intensity the factor is different: $2h\\nu^3/c^2$."
    },
    "bohr-magneton": {
        "title": "Bohr magneton",
        "fronts": [
            {
                "name": "Bohr magneton",
                "ask": "What is the Bohr magneton $\\mu_B$?",
                "given": [
                    "$e$ — elementary charge",
                    "$m_e$ — electron mass"
                ]
            }
        ],
        "note": "$\\mu_B\\approx9.27\\times10^{-24}$ J/T."
    },
    "orbital-magnetic-moment": {
        "title": "Magnetic moment of a loop and an electron",
        "fronts": [
            {
                "name": "Magnetic moment of a current loop",
                "ask": "What is the magnetic moment $\\mu$ of a flat current loop?",
                "given": [
                    "$I$ — current",
                    "$S$ — area of the loop"
                ]
            },
            {
                "name": "Magnetic moment of an orbiting electron",
                "ask": "What magnetic moment $\\vec\\mu_L$ does an electron with orbital angular momentum $\\vec L$ have?",
                "given": [
                    "$\\vec L$ — orbital angular momentum",
                    "$e$ — elementary charge",
                    "$m_e$ — electron mass"
                ]
            }
        ],
        "note": "SI units. Here $e>0$, so the electron's magnetic moment points opposite to $\\vec L$."
    },
    "zeeman-splitting": {
        "title": "Zeeman effect",
        "fronts": [
            {
                "name": "Zeeman effect",
                "ask": "What is the Zeeman shift of an atomic level in energy, $\\Delta E$, and converted to frequency, $\\Delta\\nu$?",
                "given": [
                    "$B$ — magnetic field",
                    "$\\mu_B$ — Bohr magneton",
                    "$g$ — Landé factor",
                    "$m$ — magnetic quantum number"
                ]
            }
        ],
        "note": "This is the shift of one level. A line shifts by the difference between the upper and lower level shifts, so the pattern depends on the transition."
    },
    "stokes": {
        "title": "Stokes parameters",
        "fronts": [
            {
                "name": "Stokes parameters: full polarization",
                "ask": "How are the Stokes parameters $I$, $Q$, $U$ and $V$ related for fully polarized light?",
                "given": [
                    "$Q$, $U$ — linear polarization",
                    "$V$ — circular polarization"
                ]
            }
        ],
        "note": "For partially polarized light $I^2>Q^2+U^2+V^2$."
    },
    "oscillator-driven": {
        "title": "Atomic electron in a wave's field",
        "fronts": [
            {
                "name": "Electron shaken by a light wave",
                "ask": "What is the displacement $x(t)$ of an elastically bound atomic electron driven by a light wave, with no damping?",
                "given": [
                    "$E(t)$ — field of the wave, oscillating at $\\omega$",
                    "$\\omega$ — angular frequency of the wave",
                    "$\\omega_0$ — natural frequency of the bound electron",
                    "$e$ — electron charge, with its sign",
                    "$m$ — electron mass"
                ]
            }
        ],
        "note": "Classical model of the atom without damping; it fails near resonance, $\\omega\\approx\\omega_0$."
    },
    "coulomb-field": {
        "title": "Field of a point charge",
        "fronts": [
            {
                "name": "Electric field of a point charge",
                "ask": "What is the electric field vector $\\vec E$ of a point charge?",
                "given": [
                    "$q$ — charge",
                    "$\\vec r$ — vector from the charge to the point, $r$ — its length",
                    "$\\varepsilon_0$ — vacuum permittivity"
                ]
            }
        ]
    },
    "moving-charge-b": {
        "title": "Magnetic field of a moving charge",
        "fronts": [
            {
                "name": "Magnetic field of a moving charge",
                "ask": "What magnetic field $\\vec B$ does a point charge moving much slower than light produce?",
                "given": [
                    "$q$ — charge",
                    "$\\vec v$ — velocity of the charge",
                    "$\\vec r$ — vector from the charge to the point, $r$ — its length",
                    "$\\mu_0$ — vacuum permeability"
                ]
            }
        ],
        "note": "Holds for a charge moving without acceleration."
    },
    "biot-savart": {
        "title": "Biot–Savart law",
        "fronts": [
            {
                "name": "Biot–Savart law",
                "ask": "By the Biot–Savart law, what magnetic field $d\\vec B$ does a short piece of current-carrying wire produce?",
                "given": [
                    "$I$ — current",
                    "$d\\vec\\ell$ — piece of wire along the current",
                    "$\\hat r$ — unit vector from the piece to the point",
                    "$r$ — distance to the point",
                    "$\\mu_0$ — vacuum permeability"
                ]
            }
        ]
    },
    "lorentz-force": {
        "title": "Lorentz force",
        "fronts": [
            {
                "name": "Lorentz force",
                "ask": "What force $\\vec F$ acts on a charge moving through both electric and magnetic fields?",
                "given": [
                    "$q$ — charge",
                    "$\\vec v$ — velocity of the charge",
                    "$\\vec E$ — electric field",
                    "$\\vec B$ — magnetic field"
                ]
            },
            {
                "name": "Force on a charge in a magnetic field",
                "ask": "What is the magnitude $F$ of the force on a charge moving at an angle $\\alpha$ to a magnetic field?",
                "given": [
                    "$q$ — charge",
                    "$v$ — speed of the charge",
                    "$B$ — magnetic field",
                    "$\\alpha$ — angle between $\\vec v$ and $\\vec B$"
                ]
            }
        ]
    },
    "larmor-radius": {
        "title": "Larmor radius",
        "fronts": [
            {
                "name": "Larmor radius",
                "ask": "What is the Larmor radius $r_L$ of a charged particle?",
                "given": [
                    "$v_\\perp$, $p_\\perp$ — velocity and momentum across the field",
                    "$m$ — mass of the particle",
                    "$q$ — charge",
                    "$B$ — magnetic field"
                ]
            }
        ],
        "note": "The second form also holds for relativistic particles."
    },
    "cyclotron": {
        "title": "Charge circling in a magnetic field",
        "fronts": [
            {
                "name": "Cyclotron frequency",
                "ask": "What is the cyclotron frequency $\\omega_c$ of a charged particle, in rad/s?",
                "given": [
                    "$q$ — charge",
                    "$B$ — magnetic field",
                    "$m$ — mass of the particle"
                ]
            },
            {
                "name": "Energy of a charge from its orbit radius",
                "ask": "How do you find a nonrelativistic particle's kinetic energy $K$ from the radius of its circle in a magnetic field?",
                "given": [
                    "$r$ — radius of the circle",
                    "$q$ — charge",
                    "$B$ — magnetic field",
                    "$m$ — mass of the particle"
                ]
            }
        ],
        "note": "Valid for $v\\ll c$. The frequency depends on neither speed nor radius."
    },
    "em-wave": {
        "title": "Electromagnetic wave",
        "fronts": [
            {
                "name": "Field amplitudes in a light wave",
                "ask": "How are the electric and magnetic field amplitudes $E_0$ and $B_0$ of a light wave in vacuum related?"
            },
            {
                "name": "Intensity of an electromagnetic wave",
                "ask": "How do you find the mean intensity $I$ of a light wave in vacuum from its field amplitude $E_0$ or $B_0$?",
                "given": [
                    "$E_0$ — electric field amplitude",
                    "$B_0$ — magnetic field amplitude",
                    "$\\varepsilon_0$, $\\mu_0$ — vacuum permittivity and permeability"
                ]
            },
            {
                "name": "Energy density of a light wave",
                "ask": "How do you find the total energy density $u$ of a light wave from the instantaneous field $E$ or $B$?",
                "given": [
                    "$E$ — electric field at that instant",
                    "$B$ — magnetic field at that instant",
                    "$\\varepsilon_0$, $\\mu_0$ — vacuum permittivity and permeability"
                ]
            }
        ],
        "note": "SI units. $\\vec E$, $\\vec B$ and the direction of travel are mutually perpendicular. In vector form $\\vec B=\\frac1c\\,\\vec n\\times\\vec E$, where $\\vec n$ is the direction of travel. For thermal radiation $\\langle E^2\\rangle=u/\\varepsilon_0$."
    },
    "gamma": {
        "title": "Lorentz factor",
        "fronts": [
            {
                "name": "Lorentz factor",
                "ask": "What are the Lorentz factor $\\gamma$ and the dimensionless speed $\\beta$?",
                "given": [
                    "$v$ — speed of the body"
                ]
            }
        ]
    },
    "time-length": {
        "title": "Time dilation and length contraction",
        "fronts": [
            {
                "name": "Time dilation",
                "ask": "How much time $\\Delta t$ passes for us while a moving clock ticks off $\\Delta\\tau$?",
                "given": [
                    "$\\Delta\\tau$ — time on the moving clock (proper time)",
                    "$\\gamma$ — Lorentz factor"
                ]
            },
            {
                "name": "Length contraction",
                "ask": "What length $L$ do we measure for a rod flying along its own axis?",
                "given": [
                    "$L_0$ — length at rest (proper length)",
                    "$\\gamma$ — Lorentz factor"
                ]
            }
        ]
    },
    "lorentz-transform": {
        "title": "Lorentz transformations",
        "fronts": [
            {
                "name": "Lorentz transformation of position",
                "ask": "Write the Lorentz transformation for position $x'$ if the observer moves along the $x$ axis and was at $x=0$ when $t=0$.",
                "given": [
                    "$x$, $t$ — position and time of the event in our frame",
                    "$v$ — speed of the observer",
                    "$\\gamma$ — the observer's Lorentz factor"
                ]
            },
            {
                "name": "Lorentz transformation of time",
                "ask": "Write the Lorentz transformation for time $t'$ if the observer moves along the $x$ axis and was at $x=0$ when $t=0$.",
                "given": [
                    "$t$, $x$ — time and position of the event in our frame",
                    "$v$ — speed of the observer",
                    "$\\gamma$ — the observer's Lorentz factor"
                ]
            }
        ],
        "note": "The primed frame moves along $x$ with speed $v$. For the inverse transformation flip the sign of $v$."
    },
    "rel-energy-momentum": {
        "title": "Energy and momentum in special relativity",
        "fronts": [
            {
                "name": "Relativistic momentum",
                "ask": "What is the momentum $p$ of a particle moving at a speed $v$ close to that of light?",
                "given": [
                    "$m$ — mass of the particle",
                    "$v$ — its speed",
                    "$\\gamma$ — Lorentz factor"
                ]
            },
            {
                "name": "Total energy of a fast particle",
                "ask": "What is the total energy $E$ of a particle with a known speed close to that of light?",
                "given": [
                    "$m$ — mass of the particle",
                    "$\\gamma$ — Lorentz factor"
                ]
            },
            {
                "name": "Kinetic energy of a fast particle",
                "ask": "What is the kinetic energy $K$ of a particle with a known speed close to that of light?",
                "given": [
                    "$m$ — mass of the particle",
                    "$\\gamma$ — Lorentz factor"
                ]
            },
            {
                "name": "Energy–momentum relation",
                "ask": "In special relativity, how are a particle's total energy $E$, momentum $p$ and mass $m$ related?",
                "given": [
                    "$p$ — momentum of the particle",
                    "$m$ — its mass"
                ]
            }
        ],
        "note": "For a photon $m=0$ and $E=pc$."
    },
    "energy-momentum-transform": {
        "title": "Energy and momentum in another frame",
        "fronts": [
            {
                "name": "Particle momentum in a moving frame",
                "ask": "In special relativity, what momentum $p_x'$ does a particle have for an observer moving along the $x$ axis?",
                "given": [
                    "$p_x$, $E$ — momentum and energy of the particle in our frame",
                    "$v$ — speed of the observer",
                    "$\\gamma$ — the observer's Lorentz factor"
                ]
            },
            {
                "name": "Particle energy in a moving frame",
                "ask": "In special relativity, what energy $E'$ does a particle have for an observer moving along the $x$ axis?",
                "given": [
                    "$E$, $p_x$ — energy and momentum of the particle in our frame",
                    "$v$ — speed of the observer",
                    "$\\gamma$ — the observer's Lorentz factor"
                ]
            }
        ],
        "note": "The primed frame moves along $x$ with speed $v$; $p_y$ and $p_z$ do not change."
    },
    "velocity-addition": {
        "title": "Velocity addition in special relativity",
        "fronts": [
            {
                "name": "Relativistic velocity addition: parallel",
                "ask": "In special relativity, what is a body's velocity $u_x'$ along $x$ for an observer moving along the same axis?",
                "given": [
                    "$u_x$ — velocity of the body along $x$ in our frame",
                    "$v$ — speed of the observer"
                ]
            },
            {
                "name": "Relativistic velocity addition: transverse",
                "ask": "In special relativity, what is a body's velocity $u_y'$ along $y$ for an observer moving along the $x$ axis?",
                "given": [
                    "$u_x$, $u_y$ — velocity components of the body in our frame",
                    "$v$ — speed of the observer",
                    "$\\gamma$ — the observer's Lorentz factor"
                ]
            }
        ],
        "note": "For the inverse transformation flip the sign of $v$."
    },
    "rel-doppler": {
        "title": "Relativistic longitudinal Doppler effect",
        "fronts": [
            {
                "name": "Relativistic Doppler effect",
                "ask": "By what factor $\\lambda_{\\rm obs}/\\lambda_0$ is the wavelength stretched if the source recedes from us at close to light speed?",
                "given": [
                    "$\\beta$ — speed of the source as a fraction of $c$"
                ]
            }
        ],
        "note": "For frequency the fraction under the root flips; for an approaching source change the sign of $\\beta$."
    },
    "transverse-doppler": {
        "title": "Transverse Doppler effect",
        "fronts": [
            {
                "name": "Transverse Doppler effect",
                "ask": "What frequency $\\nu_{\\rm obs}$ do we receive in the transverse Doppler effect?",
                "given": [
                    "$\\nu_0$ — frequency in the source's frame",
                    "$\\gamma$ — Lorentz factor of the source",
                    "$\\beta$ — its speed as a fraction of $c$"
                ]
            }
        ],
        "note": "A purely relativistic effect: classical physics predicts no shift here."
    },
    "redshift-beta": {
        "title": "Speed from a large redshift",
        "fronts": [
            {
                "name": "Speed from a large redshift",
                "ask": "How do you find a source's recession speed $\\beta$, as a fraction of $c$, from a large redshift $z$?",
                "given": [
                    "$z$ — redshift"
                ]
            }
        ],
        "note": "For Doppler shifts only; a cosmological redshift needs an expansion model."
    },
    "schwarzschild": {
        "title": "Schwarzschild radius",
        "fronts": [
            {
                "name": "Schwarzschild radius",
                "ask": "What is the Schwarzschild radius $r_s$ of a black hole?",
                "given": [
                    "$M$ — mass of the black hole"
                ]
            }
        ],
        "note": "For one solar mass it is about 3 km."
    },
    "isco": {
        "title": "Innermost stable circular orbit (ISCO)",
        "fronts": [
            {
                "name": "Innermost stable circular orbit (ISCO)",
                "ask": "What is the radius $r_{\\rm ISCO}$ of the innermost stable circular orbit around a nonrotating black hole?",
                "given": [
                    "$M$ — mass of the black hole",
                    "$r_s$ — its Schwarzschild radius"
                ]
            }
        ]
    },
    "grav-redshift": {
        "title": "Gravitational redshift",
        "fronts": [
            {
                "name": "Gravitational redshift",
                "ask": "By what factor $1+z$ is the wavelength of light stretched when it escapes a strong gravitational field?",
                "given": [
                    "$M$ — mass of the body",
                    "$r$ — distance from its center to the point of emission"
                ]
            },
            {
                "name": "Weak-field gravitational redshift",
                "ask": "What is the gravitational redshift $z$ in a weak field, for example for sunlight?",
                "given": [
                    "$M$ — mass of the body",
                    "$r$ — distance from its center to the point of emission"
                ]
            }
        ],
        "note": "The source is at rest and the observer is far away."
    },
    "light-deflection": {
        "title": "Deflection of light by a mass",
        "fronts": [
            {
                "name": "Deflection of light by a mass",
                "ask": "By what angle $\\alpha$ is a light ray deflected as it passes a massive body such as the Sun?",
                "given": [
                    "$M$ — mass of the deflecting body",
                    "$b$ — impact parameter of the ray"
                ]
            }
        ],
        "note": "The angle is in radians and the field is weak ($b\\gg r_s$). At the Sun's limb it is $1.75''$."
    },
    "hawking": {
        "title": "Hawking temperature",
        "fronts": [
            {
                "name": "Hawking temperature",
                "ask": "What is the Hawking temperature $T_H$ of a black hole?",
                "given": [
                    "$M$ — mass of the black hole",
                    "$\\hbar$ — reduced Planck constant",
                    "$k_B$ — Boltzmann constant"
                ]
            }
        ],
        "note": "The more massive the black hole, the colder it is."
    },
    "hubble-law": {
        "title": "Hubble's law",
        "fronts": [
            {
                "name": "Hubble's law",
                "ask": "At what speed $v$ does a nearby galaxy recede from us, according to Hubble's law?",
                "given": [
                    "$H_0$ — Hubble constant",
                    "$d$ — distance to the galaxy"
                ]
            }
        ],
        "note": "Valid for $z\\ll1$; then $z\\approx H_0d/c$."
    },
    "redshift-definition": {
        "title": "Redshift",
        "fronts": [
            {
                "name": "Redshift",
                "ask": "How do you find the redshift $z$ and the factor $1+z$ from the wavelengths of a spectral line?",
                "given": [
                    "$\\lambda_{\\rm obs}$ — observed wavelength",
                    "$\\lambda_0$ — emitted wavelength"
                ]
            }
        ]
    },
    "critical-density": {
        "title": "Critical density of the Universe",
        "fronts": [
            {
                "name": "Critical density of the Universe",
                "ask": "What is the critical density $\\rho_c$ of the Universe?",
                "given": [
                    "$H$ — Hubble parameter"
                ]
            }
        ]
    },
    "friedmann": {
        "title": "First Friedmann equation",
        "fronts": [
            {
                "name": "First Friedmann equation",
                "ask": "Write the first Friedmann equation for $H^2$, including the cosmological constant.",
                "given": [
                    "$a$ — scale factor",
                    "$\\dot a$ — its rate of change",
                    "$\\rho$ — density of matter and radiation",
                    "$\\Lambda$ — cosmological constant",
                    "$k$ — curvature of space"
                ]
            }
        ]
    },
    "omega-parameters": {
        "title": "Density parameters",
        "fronts": [
            {
                "name": "Density parameter",
                "ask": "What is the density parameter $\\Omega_i$ of one component of the Universe?",
                "given": [
                    "$\\rho_i$ — density of that component",
                    "$\\rho_c$ — critical density"
                ]
            },
            {
                "name": "Sum of the density parameters",
                "ask": "What do the density parameters of radiation, matter, dark energy, and curvature add up to?",
                "given": [
                    "$\\Omega_r$ — radiation",
                    "$\\Omega_m$ — matter",
                    "$\\Omega_\\Lambda$ — dark energy",
                    "$\\Omega_k$ — curvature"
                ]
            }
        ]
    },
    "cosmic-density-scaling": {
        "title": "How densities change with expansion",
        "fronts": [
            {
                "name": "Radiation density during expansion",
                "ask": "How does the radiation density $\\rho_r$ depend on the scale factor $a$?",
                "given": [
                    "$a$ — scale factor"
                ]
            },
            {
                "name": "Matter density during expansion",
                "ask": "How does the matter density $\\rho_m$ depend on the scale factor $a$?",
                "given": [
                    "$a$ — scale factor"
                ]
            },
            {
                "name": "Dark energy density during expansion",
                "ask": "How does the density $\\rho_\\Lambda$ of dark energy (a cosmological constant) depend on the scale factor $a$?",
                "given": [
                    "$a$ — scale factor"
                ]
            }
        ]
    },
    "scale-factor-eras": {
        "title": "How the Universe expanded in different eras",
        "fronts": [
            {
                "name": "Expansion in the radiation era",
                "ask": "How did the scale factor $a(t)$ grow with time in the radiation era?",
                "given": [
                    "$t$ — time since the Big Bang"
                ]
            },
            {
                "name": "Expansion in the matter era",
                "ask": "How did the scale factor $a(t)$ grow with time in the matter era?",
                "given": [
                    "$t$ — time since the Big Bang"
                ]
            },
            {
                "name": "Expansion in the dark energy era",
                "ask": "How does the scale factor $a(t)$ grow with time when dark energy dominates the Universe?",
                "given": [
                    "$t$ — time",
                    "$H$ — Hubble parameter, constant in this era"
                ]
            }
        ],
        "note": "For a flat Universe with a single dominant component in each era."
    },
    "redshift-scale-factor": {
        "title": "Redshift and scale factor",
        "fronts": [
            {
                "name": "Redshift and the expansion of the Universe",
                "ask": "How is the redshift $z$ related to the scale factor today ($a_0$) and at emission ($a$)?",
                "given": [
                    "$a_0$ — scale factor today",
                    "$a$ — scale factor when the light was emitted"
                ]
            }
        ]
    },
    "cmb-temperature": {
        "title": "CMB temperature",
        "fronts": [
            {
                "name": "Past temperature of the CMB",
                "ask": "What was the temperature $T_{\\rm CMB}$ of the cosmic microwave background at redshift $z$?",
                "given": [
                    "$T_0$ — temperature today"
                ]
            }
        ],
        "note": "Today $T_0\\approx2.73$ K."
    },
    "cosmo-distances": {
        "title": "Cosmological distances",
        "fronts": [
            {
                "name": "Luminosity distance",
                "ask": "How is the luminosity distance $D_L$ related to the transverse comoving distance $D_M$?",
                "given": [
                    "$D_M$ — transverse comoving distance",
                    "$z$ — redshift"
                ]
            },
            {
                "name": "Luminosity and angular diameter distances",
                "ask": "How is the luminosity distance $D_L$ related to the angular diameter distance $D_A$?",
                "given": [
                    "$D_A$ — angular diameter distance",
                    "$z$ — redshift"
                ]
            }
        ],
        "note": "In a flat Universe $D_M$ is simply the distance to the object today."
    },
    "rotation-mass": {
        "title": "Galaxy mass and circular speed",
        "fronts": [
            {
                "name": "Galaxy mass from the rotation curve",
                "ask": "How much of a galaxy's mass $M(<r)$ lies inside a circular orbit of radius $r$, given the orbital speed?",
                "given": [
                    "$v_c$ — circular speed on that orbit",
                    "$r$ — orbital radius"
                ]
            },
            {
                "name": "Circular speed from the potential",
                "ask": "How do you find the circular speed $v_c$ at radius $r$ from the gravitational potential $\\Phi(r)$?",
                "given": [
                    "$r$ — orbital radius",
                    "$\\Phi(r)$ — gravitational potential"
                ]
            }
        ],
        "note": "The mass distribution is spherically symmetric."
    },
    "galactic-rotation": {
        "title": "Galactic rotation: velocities of stars and gas",
        "fronts": [
            {
                "name": "Radial velocity of a star in the Galaxy",
                "ask": "How do you find a star's radial velocity $v_r$ from its and the Sun's angular velocities around the Galactic Center?",
                "given": [
                    "$R_0$ — distance from the Sun to the Galactic Center",
                    "$\\Omega$ — angular velocity of the star",
                    "$\\Omega_0$ — angular velocity of the Sun",
                    "$l$ — galactic longitude of the star"
                ]
            },
            {
                "name": "Tangential velocity of a star in the Galaxy",
                "ask": "How do you find a star's tangential velocity $v_t$ from its and the Sun's angular velocities around the Galactic Center?",
                "given": [
                    "$R_0$ — distance from the Sun to the Galactic Center",
                    "$\\Omega$ — angular velocity of the star",
                    "$\\Omega_0$ — angular velocity of the Sun",
                    "$l$ — galactic longitude of the star",
                    "$d$ — distance to the star"
                ]
            },
            {
                "name": "Tangent-point method",
                "ask": "What are the smallest orbital radius $R_{\\min}$ and highest radial velocity $v_{r,\\max}$ of gas along a line of sight at galactic longitude $l$?",
                "given": [
                    "$R_0$ — distance from the Sun to the Galactic Center",
                    "$l$ — galactic longitude, $0<l<90^\\circ$",
                    "$v_c(R)$ — rotation curve",
                    "$v_0$ — orbital speed of the Sun"
                ]
            },
            {
                "name": "Oort formulas",
                "ask": "Write the Oort formulas for the radial velocity $v_r$ and tangential velocity $v_t$ of a nearby star.",
                "given": [
                    "$A$, $B$ — Oort constants",
                    "$d$ — distance to the star",
                    "$l$ — its galactic longitude"
                ]
            }
        ],
        "note": "Orbits are circular and lie in the Galactic plane ($b=0$); $\\Omega=v_c(R)/R$, $\\Omega_0=v_0/R_0$. The Oort constants are $A\\approx15$, $B\\approx-12$ km/s/kpc."
    },
    "corotation": {
        "title": "Corotation radius",
        "fronts": [
            {
                "name": "Angular speed of the spiral pattern",
                "ask": "At what angular speed $\\Omega_p$ does a galaxy's spiral pattern rotate, given the corotation radius?",
                "given": [
                    "$R_{\\rm cor}$ — corotation radius",
                    "$v_c(R_{\\rm cor})$ — circular speed of the stars there"
                ]
            }
        ]
    },
    "poisson-gravity": {
        "title": "Poisson's equation for gravity",
        "fronts": [
            {
                "name": "Poisson's equation for gravity",
                "ask": "Write Poisson's equation for the gravitational potential $\\Phi$.",
                "given": [
                    "$\\rho$ — density of the matter"
                ]
            },
            {
                "name": "Laplacian of a spherical potential",
                "ask": "What is the Laplacian $\\nabla^2\\Phi$ if the potential depends only on the distance $r$ from the center?",
                "given": [
                    "$r$ — distance from the center",
                    "$\\Phi(r)$ — gravitational potential"
                ]
            }
        ]
    },
    "density-power-law": {
        "title": "Mass for a power-law density profile",
        "fronts": [
            {
                "name": "Mass for a power-law density profile",
                "ask": "What mass $M(<r)$ lies inside a sphere of radius $r$ if the density falls off as $\\rho=\\rho_0(r_0/r)^\\alpha$?",
                "given": [
                    "$\\rho_0$ — density at radius $r_0$",
                    "$r_0$ — reference radius",
                    "$\\alpha$ — slope of the profile"
                ]
            }
        ],
        "note": "Only for $\\alpha<3$; otherwise the mass near the center diverges."
    },
    "plummer": {
        "title": "Plummer sphere",
        "fronts": [
            {
                "name": "Potential of a Plummer sphere",
                "ask": "What is the gravitational potential $\\Phi(r)$ of a Plummer sphere?",
                "given": [
                    "$M$ — total mass",
                    "$b$ — characteristic core size"
                ]
            },
            {
                "name": "Density of a Plummer sphere",
                "ask": "What is the density $\\rho(r)$ of a Plummer sphere at distance $r$ from the center?",
                "given": [
                    "$M$ — total mass",
                    "$b$ — characteristic core size"
                ]
            }
        ]
    },
    "nfw-potential": {
        "title": "Dark matter halo: NFW potential",
        "fronts": [
            {
                "name": "Potential of a dark matter halo (NFW)",
                "ask": "What is the gravitational potential $\\Phi(r)$ of a Navarro–Frenk–White halo with characteristic mass $M_h=4\\pi\\rho_0r_s^3$?",
                "given": [
                    "$M_h$ — characteristic mass, $M_h=4\\pi\\rho_0r_s^3$",
                    "$r_s$ — scale radius of the halo"
                ]
            }
        ],
        "note": "$M_h$ is not the total halo mass. The density profile is $\\rho=\\rho_0/[(r/r_s)(1+r/r_s)^2]$."
    },
    "faber-jackson": {
        "title": "Faber–Jackson relation",
        "fronts": [
            {
                "name": "Faber–Jackson relation",
                "ask": "How does the luminosity $L$ of an elliptical galaxy depend on its stellar velocity dispersion $\\sigma$?",
                "given": [
                    "$\\sigma$ — velocity dispersion of the stars"
                ]
            }
        ]
    },
    "mbh-sigma": {
        "title": "Black hole mass and stellar velocities (M–σ)",
        "fronts": [
            {
                "name": "Black hole mass and star speeds (M–σ)",
                "ask": "How does the central black hole mass $M_{\\rm BH}$ scale with the bulge velocity dispersion $\\sigma$, and what is the exponent $\\alpha$?",
                "given": [
                    "$\\sigma$ — velocity dispersion of the bulge stars"
                ]
            }
        ],
        "note": "The prefactor and exponent depend on the calibration."
    },
    "einstein-ring": {
        "title": "Einstein ring",
        "fronts": [
            {
                "name": "Einstein ring",
                "ask": "What is the angular radius $\\theta_E$ of an Einstein ring?",
                "given": [
                    "$M$ — mass of the lens",
                    "$D_l$ — distance to the lens",
                    "$D_s$ — distance to the source",
                    "$D_{ls}$ — distance from lens to source"
                ]
            }
        ]
    },
    "galactic-coordinates": {
        "title": "Galactic coordinates",
        "fronts": [
            {
                "name": "Galactic latitude of a star",
                "ask": "How do you find a star's galactic latitude $b$ from its equatorial coordinates?",
                "given": [
                    "$\\alpha$, $\\delta$ — right ascension and declination of the star",
                    "$\\alpha_G$, $\\delta_G$ — coordinates of the North Galactic Pole"
                ]
            },
            {
                "name": "Star's distance from the Galactic Center",
                "ask": "What is a star's distance $R$ from the Galactic Center in projection onto the Galactic plane?",
                "given": [
                    "$R_0$ — distance from the Sun to the Galactic Center",
                    "$d$ — distance from the Sun to the star",
                    "$l$ — galactic longitude of the star",
                    "$b$ — its galactic latitude"
                ]
            },
            {
                "name": "Height above the Galactic plane",
                "ask": "How high $z$ above the Galactic plane is a star?",
                "given": [
                    "$d$ — distance from the Sun to the star",
                    "$b$ — galactic latitude of the star"
                ]
            }
        ],
        "note": "North Galactic Pole: $\\alpha_G=12^{\\rm h}51^{\\rm m}$, $\\delta_G=+27.1^\\circ$."
    },
    "orbital-resonance": {
        "title": "Orbital resonance",
        "fronts": [
            {
                "name": "Orbital resonance",
                "ask": "What are the ratios of periods $P_1/P_2$ and semi-major axes $a_1/a_2$ if the first body makes $q$ orbits while the second makes $p$?",
                "given": [
                    "$p$, $q$ — small integers"
                ]
            }
        ],
        "note": "Both bodies orbit the same mass, which is much larger than their own. Example: for Pluto and Neptune $P_1/P_2=3/2$."
    },
    "planet-phase": {
        "title": "Phase of a planet and the Moon",
        "fronts": [
            {
                "name": "Phase of a planet",
                "ask": "What fraction $\\Phi$ of a planet's visible disk is lit at phase angle $\\alpha$?",
                "given": [
                    "$\\alpha$ — phase angle"
                ]
            },
            {
                "name": "Moon's phase from time since new moon",
                "ask": "Roughly what are the Moon's angle $\\psi$ from the Sun and its lit disk fraction $\\Phi$ at time $t$ if new moon was at $t_{\\rm new}$?",
                "given": [
                    "$t$ — time of observation",
                    "$t_{\\rm new}$ — time of new moon"
                ]
            }
        ],
        "note": "The link between $\\psi$ and time is approximate, since the Moon moves unevenly across the sky."
    },
    "greatest-elongation": {
        "title": "Elongation, phase angle and quadrature",
        "fronts": [
            {
                "name": "Greatest elongation of an inner planet",
                "ask": "What is the greatest elongation $\\varepsilon_{\\max}$ of an inner planet, assuming circular orbits?",
                "given": [
                    "$r_{\\rm inner}$ — orbital radius of the inner planet",
                    "$r_{\\rm observer}$ — orbital radius of the observer's planet"
                ]
            },
            {
                "name": "Greatest phase angle of an outer planet",
                "ask": "What is the greatest phase angle $\\alpha_{\\max}$ of an outer planet seen from Earth, assuming circular orbits?",
                "given": [
                    "$a_\\oplus$ — orbital radius of the Earth",
                    "$a$ — orbital radius of the planet"
                ]
            }
        ],
        "note": "The orbits are assumed circular and coplanar. The phase angle is greatest at quadrature; the angle at the Sun is then $90^\\circ-\\alpha_{\\max}$."
    },
    "solar-incidence": {
        "title": "Starlight on a horizontal surface",
        "fronts": [
            {
                "name": "Light power on a horizontal panel",
                "ask": "What light power $P$ does a horizontal panel receive from a star that may also be below the horizon?",
                "given": [
                    "$S$ — area of the panel",
                    "$F_\\star$ — flux from the star",
                    "$h_\\star$ — altitude of the star above the horizon"
                ]
            }
        ]
    },
    "first-vertical": {
        "title": "Object on the prime vertical",
        "fronts": [
            {
                "name": "Altitude when due east or due west",
                "ask": "At what altitude $h$ is an object when it is due east or due west, on the prime vertical?",
                "given": [
                    "$\\delta$ — declination of the object",
                    "$\\varphi$ — latitude of the site"
                ]
            }
        ],
        "note": "In the northern hemisphere this happens above the horizon only if $0<\\delta<\\varphi$."
    },
    "rise-azimuth": {
        "title": "Azimuth of rising and setting",
        "fronts": [
            {
                "name": "Azimuth of the rising and setting points",
                "ask": "At what azimuth $A_0$, measured from north, does an object rise and set, ignoring refraction?",
                "given": [
                    "$\\delta$ — declination of the object",
                    "$\\varphi$ — latitude of the site"
                ]
            }
        ],
        "note": "Rising is $A_0$ east of north, setting is the same angle west of north. If azimuth is measured from south, the right-hand side changes sign."
    },
    "expectation": {
        "title": "Probability density and expected value",
        "fronts": [
            {
                "name": "Normalization of a probability density",
                "ask": "What normalization condition must a probability density $f(x)$ satisfy?"
            },
            {
                "name": "Expected value",
                "ask": "What is the expected value $\\mathbb E[X]$ of a continuous random variable $X$?",
                "given": [
                    "$f(x)$ — probability density"
                ]
            }
        ],
        "note": "The integrals run over all possible values of $x$."
    },
    "mean-variance": {
        "title": "Mean, variance, standard deviation",
        "fronts": [
            {
                "name": "Arithmetic mean",
                "ask": "What is the arithmetic mean $\\bar x$ of a set of $N$ numbers?",
                "given": [
                    "$x_i$ — individual values",
                    "$N$ — how many there are"
                ]
            },
            {
                "name": "Variance of a complete data set",
                "ask": "What is the variance $D$ of a complete set of $N$ values, not a sample?",
                "given": [
                    "$x_i$ — individual values",
                    "$\\bar x$ — their mean",
                    "$N$ — how many there are"
                ]
            },
            {
                "name": "Sample standard deviation",
                "ask": "How do you estimate the standard deviation $s$ from a sample of $N$ measurements, using Bessel's correction?",
                "given": [
                    "$x_i$ — measured values",
                    "$\\bar x$ — their mean",
                    "$N$ — number of measurements"
                ]
            }
        ]
    },
    "median": {
        "title": "Median",
        "fronts": [
            {
                "name": "Median",
                "ask": "What is the median ${\\rm Me}$ of a set of $N$ numbers for odd and for even $N$?",
                "given": [
                    "$N$ — number of values",
                    "$x_{(j)}$ — value number $j$ in ascending order"
                ]
            }
        ],
        "note": "Unlike the mean, the median is barely affected by rare outliers."
    },
    "probability-basics": {
        "title": "Probability: independent events and Bayes' theorem",
        "fronts": [
            {
                "name": "At least one of several independent events",
                "ask": "What is the probability $P$ that at least one of several independent events happens?",
                "given": [
                    "$p_i$ — probability of each independent event"
                ]
            },
            {
                "name": "Conditional probability",
                "ask": "How is the conditional probability $P(A\\mid B)$ defined?",
                "given": [
                    "$P(AB)$ — probability that both happen",
                    "$P(B)$ — probability of $B$"
                ]
            },
            {
                "name": "Bayes' theorem",
                "ask": "Write Bayes' theorem for the probability $P(A\\mid B)$.",
                "given": [
                    "$P(B\\mid A)$ — probability of $B$ if $A$ is true",
                    "$P(A)$ — probability of $A$ before the observation",
                    "$P(B)$ — total probability of $B$"
                ]
            }
        ]
    },
    "poisson-counting": {
        "title": "Photon counting noise",
        "fronts": [
            {
                "name": "Photon counting noise",
                "ask": "What is the standard deviation $\\sigma_N$ of the counts if $N$ photons are detected on average?",
                "given": [
                    "$N$ — mean number of counts"
                ]
            }
        ],
        "note": "Hence the signal-to-noise ratio is $N/\\sigma_N=\\sqrt N$ if there is no other noise."
    },
    "error-propagation": {
        "title": "Error of a calculated quantity",
        "fronts": [
            {
                "name": "Error of a function of several quantities",
                "ask": "What is the error $\\sigma_f$ of a quantity $f(x_1,x_2,\\dots)$ calculated from independent measurements?",
                "given": [
                    "$x_i$ — measured quantities",
                    "$\\sigma_{x_i}$ — their errors"
                ]
            }
        ],
        "note": "The errors must be small enough for $f$ to be nearly linear within them."
    },
    "relative-error-power": {
        "title": "Error of a product of powers",
        "fronts": [
            {
                "name": "Error of a product of powers",
                "ask": "What is the relative error $\\sigma_f/f$ of $f=x^ay^b\\cdots$ if $x$, $y$, … are measured independently?",
                "given": [
                    "$\\sigma_x$, $\\sigma_y$ — errors of $x$ and $y$",
                    "$a$, $b$ — exponents"
                ]
            }
        ]
    },
    "power-law-log": {
        "title": "Power law in logarithms",
        "fronts": [
            {
                "name": "Power law on a log–log plot",
                "ask": "What does the power law $y=Ax^B$ become when you take base-10 logarithms?",
                "given": [
                    "$A$ — prefactor",
                    "$B$ — exponent",
                    "$x$ — argument"
                ]
            }
        ],
        "note": "The slope of the line on such a plot gives the exponent directly."
    },
    "fourier-series": {
        "title": "Fourier series",
        "fronts": [
            {
                "name": "Fourier series",
                "ask": "Write the Fourier series of a function $f(x)$ with period $2\\pi$.",
                "given": [
                    "$a_0$, $a_n$ — cosine coefficients ($a_0$ comes from the general formula for $a_n$ at $n=0$)",
                    "$b_n$ — sine coefficients"
                ]
            },
            {
                "name": "Fourier coefficients",
                "ask": "What are the Fourier cosine coefficients $a_n$ and sine coefficients $b_n$ of a function $f(x)$ with period $2\\pi$?",
                "given": [
                    "$f(x)$ — the function itself",
                    "$n$ — harmonic number"
                ]
            }
        ],
        "note": "For even $f$ all $b_n=0$; for odd $f$ all $a_n=0$."
    },
    "rotation-2d": {
        "title": "Rotation in the plane",
        "fronts": [
            {
                "name": "Rotation matrix in the plane",
                "ask": "Which matrix $R(\\theta)$ rotates a vector in the plane counterclockwise by an angle $\\theta$?",
                "given": [
                    "$\\theta$ — rotation angle"
                ]
            }
        ],
        "note": "If you rotate the axes instead of the vector, the sign of $\\theta$ flips."
    },
    "rotation-3d": {
        "title": "Rotation about the coordinate axes",
        "fronts": [
            {
                "name": "Rotation matrix about the $x$ axis",
                "ask": "Which matrix $R_x(\\theta)$ rotates a vector about the $x$ axis by an angle $\\theta$, following the right-hand rule?",
                "given": [
                    "$\\theta$ — rotation angle"
                ]
            },
            {
                "name": "Rotation matrix about the $y$ axis",
                "ask": "Which matrix $R_y(\\theta)$ rotates a vector about the $y$ axis by an angle $\\theta$, following the right-hand rule?",
                "given": [
                    "$\\theta$ — rotation angle"
                ]
            }
        ],
        "note": "For several rotations about fixed axes, the first matrix stands on the right, next to the vector: $R_1$ first, then $R_2$ gives $R_2R_1\\vec r$."
    },
    "vector-products": {
        "title": "Dot and cross products",
        "fronts": [
            {
                "name": "Dot product from lengths and angle",
                "ask": "How do you find the dot product $\\vec a\\cdot\\vec b$ from the vectors' lengths and the angle between them?",
                "given": [
                    "$a$, $b$ — lengths of the vectors",
                    "$\\theta$ — angle between them"
                ]
            },
            {
                "name": "Magnitude of the cross product",
                "ask": "What is the magnitude of the cross product $|\\vec a\\times\\vec b|$?",
                "given": [
                    "$a$, $b$ — lengths of the vectors",
                    "$\\theta$ — angle between them"
                ]
            },
            {
                "name": "Dot product from components",
                "ask": "How do you find the dot product $\\vec a\\cdot\\vec b$ from the components of two 3D vectors?",
                "given": [
                    "$a_x$, $a_y$, $a_z$ — components of $\\vec a$",
                    "$b_x$, $b_y$, $b_z$ — components of $\\vec b$"
                ]
            },
            {
                "name": "Cross product from components",
                "ask": "What are the components of the cross product $\\vec a\\times\\vec b$?",
                "given": [
                    "$a_x$, $a_y$, $a_z$ — components of $\\vec a$",
                    "$b_x$, $b_y$, $b_z$ — components of $\\vec b$"
                ]
            }
        ]
    },
    "line-integral": {
        "title": "Integral along a curve",
        "fronts": [
            {
                "name": "Integral along a curve",
                "ask": "How do you turn the arc-length integral $\\int_C f\\,ds$ along a curve $y(x)$ into an integral over $x$?",
                "given": [
                    "$f(x,y)$ — function being integrated",
                    "$x_1$, $x_2$ — start and end of the curve along the $x$ axis"
                ]
            }
        ]
    },
    "simple-odes": {
        "title": "Three simple differential equations",
        "fronts": [
            {
                "name": "Decay equation",
                "ask": "What is the general solution $x(t)$ of $\\dot x+ax=0$?",
                "given": [
                    "$a$ — constant in the equation",
                    "$t$ — time",
                    "$C$ — arbitrary constant"
                ]
            },
            {
                "name": "Harmonic oscillator equation",
                "ask": "Write the general solution $x(t)$ of $\\ddot x+\\omega^2x=0$ as a single cosine.",
                "given": [
                    "$\\omega$ — angular frequency",
                    "$t$ — time",
                    "$A$ — amplitude",
                    "$\\phi$ — initial phase"
                ]
            },
            {
                "name": "Unstable equilibrium equation",
                "ask": "What is the general solution $x(t)$ of $\\ddot x-a^2x=0$?",
                "given": [
                    "$a$ — constant in the equation",
                    "$t$ — time",
                    "$C_1$, $C_2$ — arbitrary constants"
                ]
            }
        ],
        "note": "The constants come from the initial conditions."
    },
    "triangle-laws": {
        "title": "Laws of cosines and sines",
        "fronts": [
            {
                "name": "Law of cosines",
                "ask": "How do you find side $c$ of a plane triangle from the other two sides and the angle between them?",
                "given": [
                    "$a$, $b$ — the two known sides",
                    "$C$ — angle between them"
                ]
            },
            {
                "name": "Law of sines",
                "ask": "Write the law of sines for a plane triangle.",
                "given": [
                    "$a$, $b$, $c$ — sides",
                    "$A$, $B$, $C$ — opposite angles"
                ]
            }
        ]
    },
    "circle-overlap": {
        "title": "Overlap area of two circles",
        "fronts": [
            {
                "name": "Overlap area of two circles",
                "ask": "What is the overlap area $S$ of two equal circles, given the distance between their centers?",
                "given": [
                    "$R$ — radius of each circle",
                    "$d$ — distance between the centers"
                ]
            }
        ],
        "note": "For $0\\le d\\le2R$. In an eclipse with equal disks the covered fraction is $S/(\\pi R^2)$."
    },
    "sphere-geometry": {
        "title": "Sphere and spherical cap",
        "fronts": [
            {
                "name": "Surface area of a sphere",
                "ask": "What is the surface area $S$ of a sphere?",
                "given": [
                    "$R$ — radius"
                ]
            },
            {
                "name": "Area of a spherical cap",
                "ask": "What is the area $S_{\\rm cap}$ of a spherical cap of height $h$, not counting its flat base?",
                "given": [
                    "$R$ — radius of the sphere",
                    "$h$ — height of the cap"
                ]
            },
            {
                "name": "Volume of a spherical cap",
                "ask": "What is the volume $V_{\\rm cap}$ of a spherical cap of height $h$?",
                "given": [
                    "$R$ — radius of the ball",
                    "$h$ — height of the sliced piece"
                ]
            }
        ]
    },
    "rotating-effective-g": {
        "title": "Gravity and speed on a rotating planet",
        "fronts": [
            {
                "name": "Gravity at the equator of a rotating planet",
                "ask": "What is the effective gravitational acceleration $g_{\\rm eff}$ at the equator of a rotating planet?",
                "given": [
                    "$g$ — acceleration without rotation",
                    "$\\omega$ — angular speed of the planet",
                    "$R$ — its radius"
                ]
            },
            {
                "name": "Surface rotation speed at a given latitude",
                "ask": "At what speed $v$ does a planet's rotation carry an observer at latitude $\\varphi$?",
                "given": [
                    "$R$ — radius of the planet",
                    "$\\varphi$ — latitude",
                    "$T_{\\rm sid}$ — sidereal rotation period"
                ]
            }
        ],
        "note": "The planet is treated as a sphere, ignoring its flattening."
    },
    "vertical-launch": {
        "title": "Launch to a great height",
        "fronts": [
            {
                "name": "Launch speed to reach a great height",
                "ask": "At what speed $v_0$ must a body be thrown upward to reach a height $h$ comparable to the planet's radius?",
                "given": [
                    "$M$ — mass of the planet",
                    "$R$ — its radius",
                    "$h$ — maximum height above the surface"
                ]
            }
        ],
        "note": "Ignoring air drag and the planet's rotation. For $h\\ll R$ it reduces to $v_0=\\sqrt{2gh}$."
    },
    "kozai-integral": {
        "title": "Lidov–Kozai integral",
        "fronts": [
            {
                "name": "Lidov–Kozai integral",
                "ask": "What combination of eccentricity $e$ and inclination $i$ is conserved in the Lidov–Kozai mechanism?",
                "given": [
                    "$i$ — inclination to the orbital plane of the third body"
                ]
            }
        ],
        "note": "The third body is distant and its effect is averaged over the orbits. The more elongated the orbit becomes, the closer it lies to the third body's plane."
    },
    "basic-kinematics": {
        "title": "Uniformly accelerated motion",
        "fronts": [
            {
                "name": "Velocity at constant acceleration",
                "ask": "What is a body's velocity $v$ after time $t$ at constant acceleration?",
                "given": [
                    "$v_0$ — initial velocity",
                    "$a$ — acceleration"
                ]
            },
            {
                "name": "Position at constant acceleration",
                "ask": "What is a body's position $x$ after time $t$ at constant acceleration?",
                "given": [
                    "$x_0$ — initial position",
                    "$v_0$ — initial velocity",
                    "$a$ — acceleration"
                ]
            },
            {
                "name": "Speed and displacement without time",
                "ask": "At constant acceleration, how is the change in squared speed $v^2-v_0^2$ related to the displacement?",
                "given": [
                    "$a$ — acceleration",
                    "$x_0$, $x$ — initial and final positions"
                ]
            }
        ]
    },
    "momentum-conservation": {
        "title": "Momentum and its conservation",
        "fronts": [
            {
                "name": "Momentum of a body",
                "ask": "What is the momentum $\\vec p$ of a body?",
                "given": [
                    "$m$ — mass",
                    "$\\vec v$ — velocity"
                ]
            },
            {
                "name": "Impulse of a force",
                "ask": "What change in momentum $\\Delta\\vec p$ does a time-varying force $\\vec F$ give a body?",
                "given": [
                    "$\\vec F$ — force",
                    "$t$ — time"
                ]
            },
            {
                "name": "Conservation of momentum",
                "ask": "Write the law of conservation of momentum for bodies with no external forces.",
                "given": [
                    "$\\vec p_{\\rm before}$ — momenta of the bodies before",
                    "$\\vec p_{\\rm after}$ — momenta of the bodies after"
                ]
            },
            {
                "name": "Perfectly inelastic collision",
                "ask": "With what common velocity $\\vec v$ do two bodies move after a perfectly inelastic collision?",
                "given": [
                    "$m_1$, $m_2$ — masses of the bodies",
                    "$\\vec v_1$, $\\vec v_2$ — their velocities before the collision"
                ]
            }
        ]
    },
    "center-of-mass": {
        "title": "Center of mass",
        "fronts": [
            {
                "name": "Center of mass of a system",
                "ask": "What is the position vector $\\vec r_c$ of the center of mass of a system of bodies?",
                "given": [
                    "$m_i$ — masses of the bodies",
                    "$\\vec r_i$ — their position vectors"
                ]
            }
        ],
        "note": "With no external forces the center of mass moves uniformly in a straight line. When a shell bursts in flight, its fragments' center of mass follows the original parabola."
    },
    "kinetic-work-energy": {
        "title": "Energy and work",
        "fronts": [
            {
                "name": "Kinetic energy",
                "ask": "What is the kinetic energy $K$ of a body moving much slower than light?",
                "given": [
                    "$m$ — mass of the body",
                    "$v$ — its speed"
                ]
            },
            {
                "name": "Work–energy theorem",
                "ask": "By the work–energy theorem, what is the net work $A_{\\rm net}$ done on a body by all forces?",
                "given": [
                    "$K$ — kinetic energy of the body"
                ]
            },
            {
                "name": "Conservation of mechanical energy",
                "ask": "Write the conservation law for the mechanical energy $E$ when only conservative forces do work.",
                "given": [
                    "$K$ — kinetic energy",
                    "$U$ — potential energy"
                ]
            },
            {
                "name": "Work done against a field",
                "ask": "What work $A_{\\rm ext}$ is needed to move a body very slowly to another point of a potential field?",
                "given": [
                    "$U$ — potential energy of the body in the field"
                ]
            }
        ]
    },
    "archimedes-force": {
        "title": "Buoyancy and liquid pressure",
        "fronts": [
            {
                "name": "Buoyant force",
                "ask": "What buoyant force $F_A$ acts on a body in a liquid or gas?",
                "given": [
                    "$\\rho_{\\rm fluid}$ — density of the fluid",
                    "$g$ — gravitational acceleration",
                    "$V_{\\rm displaced}$ — volume of the immersed part"
                ]
            },
            {
                "name": "Pressure at depth",
                "ask": "What is the total pressure $p$ in a liquid at depth $h$?",
                "given": [
                    "$p_0$ — pressure at the surface",
                    "$\\rho$ — density of the liquid",
                    "$g$ — gravitational acceleration"
                ]
            }
        ]
    },
    "polar-acceleration": {
        "title": "Motion in polar coordinates",
        "fronts": [
            {
                "name": "Radial acceleration in polar coordinates",
                "ask": "What is the radial acceleration $a_r$ in polar coordinates?",
                "given": [
                    "$r$ — distance from the center",
                    "$\\varphi$ — polar angle"
                ]
            },
            {
                "name": "Transverse acceleration in polar coordinates",
                "ask": "What is the transverse acceleration $a_\\varphi$ in polar coordinates?",
                "given": [
                    "$r$ — distance from the center",
                    "$\\varphi$ — polar angle"
                ]
            },
            {
                "name": "From polar to Cartesian coordinates",
                "ask": "How do you find a point's Cartesian coordinates $x$ and $y$ from its polar coordinates?",
                "given": [
                    "$r$ — distance from the origin",
                    "$\\varphi$ — polar angle"
                ]
            }
        ]
    },
    "spherical-jacobian": {
        "title": "Volume element in spherical coordinates",
        "fronts": [
            {
                "name": "Volume element in spherical coordinates",
                "ask": "What is the volume element $dV$ in spherical coordinates, with $\\theta$ measured from the $z$ axis?",
                "given": [
                    "$r$ — distance from the center",
                    "$\\theta$ — polar angle",
                    "$dr$, $d\\theta$, $d\\varphi$ — small steps in radius, polar angle and longitude"
                ]
            }
        ],
        "note": "If you use the latitude $b$ instead of $\\theta$, $\\sin\\theta$ becomes $\\cos b$."
    },
    "convection-gradient": {
        "title": "Convection and the adiabatic gradient",
        "fronts": [
            {
                "name": "Cooling of rising air",
                "ask": "By how many degrees per meter $\\left|dT/dz\\right|_{\\rm ad}$ does dry air cool as it rises without exchanging heat?",
                "given": [
                    "$\\gamma$ — adiabatic index",
                    "$\\bar m$ — mean mass of a molecule",
                    "$g$ — gravitational acceleration"
                ]
            },
            {
                "name": "When convection starts",
                "ask": "At what temperature gradient $\\left|dT/dz\\right|$ does convection start in a gas?",
                "given": [
                    "$\\left|dT/dz\\right|$ — actual gradient",
                    "$\\left|dT/dz\\right|_{\\rm ad}$ — adiabatic gradient"
                ]
            },
            {
                "name": "Temperature gradient in a convection zone",
                "ask": "What is the temperature gradient $dT/dr$ in a star's convection zone, given the pressure gradient?",
                "given": [
                    "$\\gamma$ — adiabatic index",
                    "$T$ — temperature",
                    "$P$ — pressure",
                    "$dP/dr$ — pressure gradient"
                ]
            }
        ],
        "note": "The forms for an atmosphere and for a star are equivalent in hydrostatic equilibrium with constant composition."
    },
    "stellar-eos-gas-radiation": {
        "title": "Pressure inside a star",
        "fronts": [
            {
                "name": "Pressure inside a star",
                "ask": "What is the total pressure $P$ of gas and radiation inside a star?",
                "given": [
                    "$\\rho$ — density",
                    "$T$ — temperature",
                    "$\\bar m$ — mean particle mass",
                    "$a$ — radiation constant"
                ]
            }
        ]
    },
    "planck-units": {
        "title": "Planck units",
        "fronts": [
            {
                "name": "Planck mass",
                "ask": "What is the Planck mass $m_{\\rm P}$ in terms of fundamental constants?"
            },
            {
                "name": "Planck density",
                "ask": "What is the Planck density $\\rho_{\\rm P}$ in terms of fundamental constants?"
            },
            {
                "name": "Planck length",
                "ask": "What is the Planck length $l_{\\rm P}$ in terms of fundamental constants, and how many meters is it?"
            },
            {
                "name": "Planck time",
                "ask": "What is the Planck time $t_{\\rm P}$ in terms of the Planck length, and how many seconds is it?",
                "given": [
                    "$l_{\\rm P}$ — Planck length"
                ]
            }
        ],
        "note": "All the units follow from the dimensions of $\\hbar$, $c$ and $G$. The Planck pressure is $P_{\\rm P}=\\rho_{\\rm P}c^2$."
    },
    "blackbody-photon-number": {
        "title": "Number of blackbody photons",
        "fronts": [
            {
                "name": "Number density of blackbody photons",
                "ask": "What is the number density $n_\\gamma$ of blackbody photons at temperature $T$, with the exact coefficient?",
                "given": [
                    "$T$ — radiation temperature",
                    "$\\zeta(3)$ — a number, about 1.2"
                ]
            },
            {
                "name": "Photons emitted by a blackbody surface",
                "ask": "How is the photon flux $\\dot N_\\gamma/S$ from a blackbody's surface related to the photon density $n_\\gamma$, and how does it scale with $T$?",
                "given": [
                    "$n_\\gamma$ — number density of blackbody photons",
                    "$T$ — temperature of the body"
                ]
            }
        ],
        "note": "$\\zeta(3)\\approx1.202$. Handy form: $n_\\gamma\\approx20.3\\,T^3$ photons per cm³ with $T$ in kelvins."
    },
    "rayleigh-scattering": {
        "title": "Rayleigh scattering",
        "fronts": [
            {
                "name": "Why the sky is blue",
                "ask": "How does the intensity $I_{\\rm scat}$ of Rayleigh scattering depend on wavelength?",
                "given": [
                    "$\\lambda$ — wavelength"
                ]
            }
        ],
        "note": "Valid when the particles are much smaller than the wavelength, like air molecules."
    },
    "brewster-critical-angle": {
        "title": "Light at a boundary between media",
        "fronts": [
            {
                "name": "Speed of light in a medium",
                "ask": "What is the speed of light $v$ in a transparent medium?",
                "given": [
                    "$n$ — refractive index"
                ]
            },
            {
                "name": "Critical angle for total internal reflection",
                "ask": "What is the critical angle $\\theta_c$ for total internal reflection of light going from medium $n_1$ toward medium $n_2$?",
                "given": [
                    "$n_1$ — refractive index of the medium the light is in",
                    "$n_2$ — refractive index beyond the boundary"
                ]
            },
            {
                "name": "Brewster angle",
                "ask": "What is the Brewster angle $\\theta_B$ for light going from medium $n_1$ into medium $n_2$?",
                "given": [
                    "$n_1$ — refractive index of the medium the light comes from",
                    "$n_2$ — refractive index of the reflecting medium"
                ]
            }
        ],
        "note": "Angles are measured from the normal. At the Brewster angle the reflected and refracted rays are perpendicular."
    },
    "accretion-luminosity": {
        "title": "Accretion luminosity",
        "fronts": [
            {
                "name": "Accretion luminosity from efficiency",
                "ask": "What is the luminosity $L$ of accretion with a known efficiency?",
                "given": [
                    "$\\eta$ — accretion efficiency",
                    "$\\dot M$ — mass falling in per second"
                ]
            },
            {
                "name": "Accretion luminosity at a star's surface",
                "ask": "What is the accretion luminosity $L_{\\rm acc}$ when matter falls from far away onto a star's surface?",
                "given": [
                    "$M$ — mass of the star",
                    "$R$ — its radius",
                    "$\\dot M$ — mass falling in per second"
                ]
            }
        ]
    },
    "tisserand-parameter": {
        "title": "Tisserand parameter",
        "fronts": [
            {
                "name": "Tisserand parameter",
                "ask": "What is the Tisserand parameter $T$ of a comet with respect to a planet?",
                "given": [
                    "$a$ — semi-major axis of the comet's orbit",
                    "$e$ — its eccentricity",
                    "$i$ — inclination to the planet's orbit",
                    "$a_p$ — semi-major axis of the planet's orbit"
                ]
            }
        ],
        "note": "The planet's mass is negligible compared with the Sun's, and its orbit is circular."
    },
    "titius-bode": {
        "title": "Titius–Bode law",
        "fronts": [
            {
                "name": "Titius–Bode law",
                "ask": "By the Titius–Bode law, what is the semi-major axis $a$ in AU of planet number $n$, counting Venus as $n=0$?",
                "given": [
                    "$n$ — index: Venus 0, Earth 1, Mars 2 and so on"
                ]
            }
        ],
        "details": [
            "$n=-\\infty$ for Mercury, $n=0$ for Venus, then $n=1,2,3,\\dots$ ($n=3$ is the asteroid belt).",
            "The rule has no physical basis and fails for Neptune."
        ]
    },
    "laplace-runge-lenz": {
        "title": "Eccentricity vector",
        "fronts": [
            {
                "name": "Eccentricity vector",
                "ask": "How is the eccentricity vector $\\vec e$ expressed through the body's velocity, position, and specific angular momentum?",
                "given": [
                    "$\\vec v$ — velocity of the body",
                    "$\\vec r$ — its position vector",
                    "$\\vec h$ — angular momentum per unit mass",
                    "$M$ — mass of the central body"
                ]
            }
        ],
        "note": "The Laplace–Runge–Lenz vector is the same vector on a different scale: $\\vec A=\\vec p\\times(\\vec r\\times\\vec p)-GMm^2\\,\\vec r/r=GMm^2\\,\\vec e$."
    },
    "pulsar-braking-index": {
        "title": "Pulsar braking index",
        "fronts": [
            {
                "name": "Pulsar braking index",
                "ask": "What is a pulsar's braking index $n$?",
                "given": [
                    "$\\omega$ — angular velocity of rotation",
                    "$\\dot\\omega$ — its first time derivative",
                    "$\\ddot\\omega$ — its second derivative"
                ]
            }
        ],
        "note": "If the pulsar loses energy only through magnetic dipole radiation, $n=3$."
    },
    "pulsar-dispersion": {
        "title": "Pulsar signal dispersion",
        "fronts": [
            {
                "name": "Pulsar dispersion measure",
                "ask": "What is the dispersion measure $DM$ of a pulsar at distance $d$?",
                "given": [
                    "$n_e$ — electron number density",
                    "$d$ — distance to the pulsar",
                    "$l$ — path along the line of sight"
                ]
            },
            {
                "name": "Pulse delay between two frequencies",
                "ask": "By how many milliseconds $\\Delta t$ does a pulsar's pulse at frequency $\\nu_1$ lag the one at a higher $\\nu_2$ (both in GHz)?",
                "given": [
                    "$DM$ — dispersion measure in pc/cm³",
                    "$\\nu_1$, $\\nu_2$ — frequencies in GHz, $\\nu_1<\\nu_2$"
                ]
            }
        ],
        "note": "$DM$ is measured in pc/cm³. With $\\langle n_e\\rangle$ in the Galaxy known, $DM$ gives an estimate of the pulsar's distance."
    },
    "fundamental-plane": {
        "title": "Fundamental plane",
        "fronts": [
            {
                "name": "Fundamental plane of galaxies",
                "ask": "Write the fundamental plane equation with numbers: effective radius $R_e$ from velocity dispersion $\\sigma_0$ and surface brightness $\\mu_B$.",
                "given": [
                    "$\\sigma_0$ — central velocity dispersion",
                    "$\\mu_B$ — mean surface brightness in the $B$ band, in magnitudes per sq. arcsec"
                ]
            }
        ],
        "note": "The coefficients are empirical and vary slightly between sources."
    },
    "specific-sfr": {
        "title": "Specific star formation rate",
        "fronts": [
            {
                "name": "Specific star formation rate",
                "ask": "What is the specific star formation rate ${\\rm sSFR}$ of a galaxy?",
                "given": [
                    "${\\rm SFR}$ — mass of stars formed per year",
                    "$M_*$ — mass of all the stars in the galaxy"
                ]
            }
        ],
        "note": "The inverse, $1/{\\rm sSFR}$, is the time the galaxy would need to form its stars at the present rate."
    },
    "primordial-helium": {
        "title": "Primordial helium",
        "fronts": [
            {
                "name": "Neutrons and protons in the early Universe",
                "ask": "What was the neutron-to-proton ratio $n/p$ at freeze-out in the early Universe, and what is their rest energy difference $\\Delta mc^2$ in MeV?",
                "given": [
                    "$T$ — temperature at which the ratio froze"
                ]
            },
            {
                "name": "Primordial helium fraction",
                "ask": "How does the primordial helium mass fraction $Y_p$ depend on the neutron-to-proton ratio $n/p$, and what are both values?"
            }
        ],
        "note": "Before nucleosynthesis starts, some neutrons decay and $n/p$ drops from about $1/6$ to $1/7$. Almost all the remaining neutrons end up in $^4{\\rm He}$ nuclei."
    },
    "stellar-imf": {
        "title": "Initial mass function of stars",
        "fronts": [
            {
                "name": "Salpeter mass function",
                "ask": "State the Salpeter mass function $\\xi(M)$ for the number of stars per unit mass interval.",
                "given": [
                    "$M$ — mass of the star"
                ]
            },
            {
                "name": "Kroupa mass function",
                "ask": "State the Kroupa mass function $\\xi(m)$ per unit mass interval and its exponent $\\alpha$ in the three mass ranges.",
                "given": [
                    "$m$ — mass of the star in solar masses"
                ]
            }
        ],
        "note": "The exponents and mass boundaries vary slightly between authors."
    },
    "mass-luminosity-function-transform": {
        "title": "From the mass function to the luminosity function",
        "fronts": [
            {
                "name": "Luminosity function from the mass function",
                "ask": "How do you get the luminosity function $\\Phi(L)$ from the mass function $\\xi(M)$?",
                "given": [
                    "$\\xi(M)$ — number of stars per unit mass interval",
                    "$M(L)$ — stellar mass as a function of luminosity"
                ]
            }
        ],
        "note": "Matching intervals hold the same number of stars: $\\Phi(L)\\,dL=\\xi(M)\\,dM$."
    },
    "disk-mass-surface-density": {
        "title": "Mass of a galactic disk",
        "fronts": [
            {
                "name": "Mass of a galactic disk within a radius",
                "ask": "How do you find the mass $M(<R)$ of a thin disk within radius $R$ from its surface density $\\Sigma(r)$?",
                "given": [
                    "$\\Sigma(r)$ — mass per unit area of the disk at distance $r$ from the center"
                ]
            },
            {
                "name": "Mass of an exponential disk",
                "ask": "What are the surface density $\\Sigma(r)$ and total mass $M_{\\rm tot}$ of an exponential galactic disk?",
                "given": [
                    "$\\Sigma_0$ — surface density at the center",
                    "$r_d$ — scale length of the disk"
                ]
            }
        ]
    },
    "isothermal-sheet": {
        "title": "Isothermal disk seen edge-on",
        "fronts": [
            {
                "name": "Brightness of an edge-on galactic disk",
                "ask": "How does the brightness $I(z)$ of an edge-on isothermal disk vary with height $z$ above its midplane?",
                "given": [
                    "$I_0$ — brightness in the midplane",
                    "$z_0$ — characteristic thickness of the sheet"
                ]
            }
        ]
    },
    "sphere-moving-triad": {
        "title": "Moving basis on the celestial sphere",
        "fronts": [
            {
                "name": "Unit vector along a parallel",
                "ask": "What is the unit vector $\\mathbf l^0$ toward increasing longitude in terms of the unit vectors to the pole and to the point itself?",
                "given": [
                    "$\\mathbf z^0$ — unit vector towards the pole",
                    "$\\mathbf r^0$ — unit vector towards the given point",
                    "$b$ — latitude of the point"
                ]
            },
            {
                "name": "Unit vector along a meridian",
                "ask": "What is the unit vector $\\mathbf b^0$ toward increasing latitude in terms of the unit vectors to the pole and to the point itself?",
                "given": [
                    "$\\mathbf z^0$ — unit vector towards the pole",
                    "$\\mathbf r^0$ — unit vector towards the given point",
                    "$b$ — latitude of the point"
                ]
            }
        ],
        "note": "The vectors $\\mathbf l^0$, $\\mathbf b^0$, $\\mathbf r^0$ are mutually perpendicular and form a right-handed set. The basis is undefined at the poles."
    },
    "first-law-thermodynamics": {
        "title": "First law of thermodynamics",
        "fronts": [
            {
                "name": "First law of thermodynamics",
                "ask": "State the first law of thermodynamics for a small change $dU$ in a gas's internal energy.",
                "given": [
                    "$\\delta Q$ — heat added",
                    "$p$ — pressure",
                    "$dV$ — change in volume"
                ]
            },
            {
                "name": "Work done by a gas",
                "ask": "What work $A$ does a gas do as it expands, if its pressure may vary?",
                "given": [
                    "$p$ — pressure",
                    "$V$ — volume"
                ]
            },
            {
                "name": "Energy and work over a closed cycle",
                "ask": "What are the change in internal energy $\\Delta U_{\\rm cycle}$ and the work $A_{\\rm cycle}$ done by a gas over a closed cycle?",
                "given": [
                    "$Q_{\\rm net}$ — heat received minus heat given off per cycle"
                ]
            }
        ],
        "note": "$\\delta Q>0$ when heat is added to the gas; $A>0$ when the gas expands. On a $p$–$V$ diagram the work per cycle is the enclosed area."
    },
    "heat-engine-efficiency": {
        "title": "Heat engine efficiency",
        "fronts": [
            {
                "name": "Heat engine efficiency",
                "ask": "What is the efficiency $\\eta$ of a heat engine?",
                "given": [
                    "$A$ — work per cycle",
                    "$Q_{\\rm hot}$ — heat taken from the hot reservoir",
                    "$Q_{\\rm cold}$ — heat given to the cold reservoir"
                ]
            }
        ],
        "note": "$Q_{\\rm cold}$ is taken as a positive amount."
    },
    "particle-current-density": {
        "title": "Current density of particles",
        "fronts": [
            {
                "name": "Current density of a particle stream",
                "ask": "What is the electric current density $\\vec j$ in a stream of identical charged particles?",
                "given": [
                    "$n$ — number density of particles",
                    "$q$ — charge of one particle",
                    "$\\vec v$ — velocity of the flow"
                ]
            }
        ],
        "note": "$\\Phi_N=nv$ is the number of particles crossing unit area per second. In terms of it, $j=q\\Phi_N$."
    },
    "radar-equation-scaling": {
        "title": "Radar",
        "fronts": [
            {
                "name": "Radar echo power",
                "ask": "What echo power $P_r$ does a radar receive from an asteroid it sent a signal to?",
                "given": [
                    "$P_t$ — transmitter power",
                    "$G$ — antenna gain",
                    "$\\lambda$ — wavelength",
                    "$\\sigma_{\\rm radar}$ — radar cross-section of the target",
                    "$R$ — distance to the target"
                ]
            }
        ],
        "note": "The same antenna transmits and receives. The signal weakens twice: on the way out and on the way back."
    },
    "const-spectral-atomic": {
        "title": "Spectral lines and molar masses",
        "fronts": [
            {
                "name": "Lyman-alpha line",
                "ask": "What is the wavelength $\\lambda_{{\\rm Ly}\\alpha}$ of the Lyman-alpha line in nanometers?"
            },
            {
                "name": "Balmer lines $\\rm H\\alpha$, $\\rm H\\beta$, $\\rm H\\gamma$",
                "ask": "What are the wavelengths of the Balmer lines $\\rm H\\alpha$, $\\rm H\\beta$ and $\\rm H\\gamma$ in nanometers?"
            },
            {
                "name": "Balmer series limit",
                "ask": "At what wavelength $\\lambda_\\infty$, in nanometers, is the Balmer series limit?"
            },
            {
                "name": "Hydrogen 21 cm radio line",
                "ask": "What is the frequency $\\nu_{21}$ of the hydrogen 21 cm line in megahertz?"
            },
            {
                "name": "One electronvolt in kelvins",
                "ask": "At what temperature in kelvins does $k_BT$ equal 1 eV?"
            },
            {
                "name": "Molar masses of $\\rm H_2$, $\\rm He$ and $\\rm H_2O$",
                "ask": "What are the molar masses of $\\rm H_2$, $\\rm He$ and $\\rm H_2O$ in g/mol?"
            },
            {
                "name": "Molar masses of $\\rm N_2$, $\\rm O_2$, $\\rm CO_2$ and air",
                "ask": "What are the molar masses of $\\rm N_2$, $\\rm O_2$, $\\rm CO_2$ and air in g/mol?"
            }
        ],
        "note": "These values are not in the reference data of the selection round."
    },
    "const-astro-extra": {
        "title": "Astronomical numbers to memorize",
        "fronts": [
            {
                "name": "1 AU per year in km/s",
                "ask": "How many km/s is 1 AU per year?"
            },
            {
                "name": "Solid angle of the whole sky",
                "ask": "What is the solid angle of the whole sky in steradians and in square degrees?"
            },
            {
                "name": "Temperatures of O, B and A stars",
                "ask": "What are the surface temperature ranges of O, B and A stars?"
            },
            {
                "name": "Temperatures of F, G, K and M stars",
                "ask": "What are the surface temperature ranges of F, G, K and M stars?"
            },
            {
                "name": "Mass of the Milky Way's central black hole",
                "ask": "What is the mass $M_{\\rm Sgr\\,A^*}$ of the Milky Way's central black hole in solar masses?"
            },
            {
                "name": "Distance to the Large Magellanic Cloud",
                "ask": "What is the distance $d_{\\rm LMC}$ to the Large Magellanic Cloud in kiloparsecs?"
            },
            {
                "name": "Temperature of the CMB today",
                "ask": "What is the temperature $T_0$ of the CMB today?"
            },
            {
                "name": "Age of the Universe",
                "ask": "What is the age of the Universe $t_0$ in billions of years?"
            },
            {
                "name": "Redshift of recombination",
                "ask": "At what redshift $z_{\\rm rec}$ did cosmic recombination occur?"
            }
        ],
        "note": "These values are not in the reference data of the selection round."
    }
}
