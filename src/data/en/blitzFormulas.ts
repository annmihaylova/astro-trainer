import type { BlitzFormulaText } from '../blitzFormulas'


/*
 * English text for the blitz cards, keyed by card id.
 * Formulas (tex) are shared with the Russian version;
 * labels follow the order of the card's formulas,
 * null where the formula has no label.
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
        "labels": [
            "Force"
        ]
    },
    "sphere-volume": {
        "title": "Volume of a sphere",
        "labels": [
            null,
            "Mean density",
            "Number density"
        ]
    },
    "ellipse-geometry": {
        "title": "Ellipse geometry",
        "labels": [
            "Focal distance",
            "Semi-minor axis",
            "Semi-latus rectum",
            "Sum of focal radii",
            "Area"
        ],
        "note": "r_p, r_a are the distances from the focus to the near and far vertices (see periapo)."
    },
    "surface-gravity": {
        "title": "Gravitational acceleration",
        "labels": [
            "At the surface",
            "From the mean density"
        ]
    },
    "gravity-potential": {
        "title": "Gravitational potential and energy",
        "labels": [
            "Potential",
            "Potential energy"
        ]
    },
    "circular-orbit": {
        "title": "Circular orbit",
        "labels": [
            "Speed",
            "Angular velocity",
            "Period"
        ]
    },
    "kepler-third": {
        "title": "Kepler's third law",
        "labels": [
            null,
            "Years, AU, solar masses"
        ]
    },
    "vis-viva": {
        "title": "Vis-viva equation",
        "labels": [
            null,
            "Small tangential impulse"
        ]
    },
    "orbital-energy": {
        "title": "Total energy of a Keplerian orbit"
    },
    "periapo": {
        "title": "Periapsis and apoapsis of an ellipse",
        "labels": [
            "Distances",
            "Speed ratio",
            "Speed at periapsis",
            "Eccentricity"
        ]
    },
    "conic-polar": {
        "title": "Orbit in polar coordinates",
        "labels": [
            "Conic section",
            "Ellipse",
            "Hyperbola"
        ]
    },
    "orbital-elements": {
        "title": "Orbital elements",
        "labels": [
            "Argument of latitude",
            "Longitude of periapsis",
            "Nodes in terms of true anomaly",
            "Inclination from the vectors r, v"
        ],
        "note": "Ω is the longitude of the ascending node, ω the argument of periapsis (measured from the node), i the inclination, ν the true anomaly."
    },
    "angular-momentum": {
        "title": "Specific orbital angular momentum",
        "labels": [
            "Definition",
            "Keplerian orbit",
            "From the semi-latus rectum"
        ]
    },
    "areal-velocity": {
        "title": "Areal velocity"
    },
    "orbital-components": {
        "title": "Radial and transverse velocity on an ellipse",
        "labels": [
            "Radial",
            "Transverse",
            "Angle between r and v",
            "Angle to the transverse direction",
            "Hodograph (x axis towards periapsis)"
        ]
    },
    "escape-speed": {
        "title": "Escape velocity",
        "labels": [
            null,
            "Relation to the speed at infinity"
        ]
    },
    "radial-fall": {
        "title": "Fall from rest onto a point mass",
        "labels": [
            "To the center from r₀"
        ],
        "note": "Equivalent to half the period of a degenerate ellipse with a=r₀/2."
    },
    "freefall-time": {
        "title": "Free-fall time of a uniform cloud"
    },
    "uniform-sphere-field": {
        "title": "Field inside a uniform sphere",
        "labels": [
            "Mass within r",
            "Acceleration",
            "Circular speed"
        ]
    },
    "shell-theorem": {
        "title": "Shell theorem",
        "labels": [
            "Inside a uniform shell",
            "Outside"
        ],
        "note": "Outside, a spherically symmetric body attracts like a point mass at its center."
    },
    "uniform-sphere-potential": {
        "title": "Potential of a uniform sphere",
        "labels": [
            "Inside R"
        ]
    },
    "gravity-tunnel": {
        "title": "Fall through a tunnel in a uniform sphere",
        "labels": [
            "Angular frequency",
            "Period",
            "Surface → center"
        ]
    },
    "binding-sphere": {
        "title": "Gravitational energy of a uniform sphere",
        "labels": [
            null,
            "General form"
        ]
    },
    "virial-theorem": {
        "title": "Virial theorem",
        "labels": [
            "System in equilibrium",
            "Total energy"
        ]
    },
    "moment-inertia": {
        "title": "Moments of inertia of a sphere and a shell",
        "labels": [
            "Solid sphere",
            "Thin spherical shell"
        ]
    },
    "rotation-energy": {
        "title": "Rigid-body rotation",
        "labels": [
            "Angular momentum",
            "Kinetic energy",
            "Relation to the period",
            "Rotational energy loss (pulsar)"
        ]
    },
    "centripetal": {
        "title": "Centripetal acceleration"
    },
    "breakup-period": {
        "title": "Breakup rotation of a spherical body",
        "labels": [
            "At the equator",
            "Period"
        ]
    },
    "pendulum": {
        "title": "Simple pendulum",
        "labels": [
            null,
            "Potential energy at angle α"
        ]
    },
    "rocket-tsiolkovsky": {
        "title": "Tsiolkovsky rocket equation",
        "labels": [
            null,
            "Vertical launch in a field g"
        ]
    },
    "meshchersky": {
        "title": "Meshchersky equation"
    },
    "hohmann": {
        "title": "Hohmann transfer",
        "labels": [
            "Semi-major axis of the transfer orbit",
            "Transfer time",
            "First burn",
            "Second burn"
        ]
    },
    "plane-change": {
        "title": "Impulse for an orbital plane change",
        "labels": [
            null,
            "Impulse perpendicular to the velocity"
        ],
        "note": "For an instantaneous pure rotation of the velocity vector without changing its magnitude."
    },
    "synodic-period": {
        "title": "Synodic period",
        "labels": [
            null,
            "Opposite directions of motion",
            "From the mean motions"
        ]
    },
    "hill-sphere": {
        "title": "Hill sphere",
        "note": "For a circular orbit e=0."
    },
    "reduced-mass": {
        "title": "Reduced mass",
        "labels": [
            null,
            "Energy and angular momentum of the relative motion",
            "Rydberg constant for a nucleus of mass M"
        ],
        "note": "The two-body problem reduces to the motion of one body of mass μ about a fixed center; v and r are relative."
    },
    "sphere-of-influence": {
        "title": "Sphere of influence (Laplace)",
        "note": "Not to be confused with the Hill sphere a(m/3M)^{1/3}: test questions ask specifically for the “radius of the sphere of influence”."
    },
    "roche-limit": {
        "title": "Roche limit",
        "labels": [
            "From the densities",
            "Rough point-mass estimate"
        ],
        "note": "The coefficient depends on the satellite model; 2.44 is for a fluid synchronous satellite."
    },
    "lagrange-l1l2": {
        "title": "Distance to L₁ and L₂ for m≪M",
        "labels": [
            null,
            "L₃ (beyond M, opposite m)",
            "L₄ and L₅"
        ]
    },
    "tidal-acceleration": {
        "title": "Tidal acceleration"
    },
    "kepler-ellipse-anomalies": {
        "title": "Anomalies of an elliptical orbit",
        "labels": [
            "Kepler's equation",
            "Mean anomaly",
            "True ↔ eccentric",
            "Radius from E",
            "Coordinates from E"
        ]
    },
    "kepler-hyperbola": {
        "title": "Anomalies of a hyperbolic orbit",
        "labels": [
            "Kepler's equation",
            "Mean anomaly",
            "True ↔ hyperbolic"
        ]
    },
    "barker": {
        "title": "Parabolic orbit: Barker's equation",
        "labels": [
            "Barker variable",
            "Time"
        ]
    },
    "hyperbola-geometry": {
        "title": "Hyperbolic orbit geometry",
        "labels": [
            "Semi-latus rectum",
            "Impact parameter",
            "Speed at infinity",
            "Angular momentum",
            "Periapsis",
            "Eccentricity from v∞"
        ]
    },
    "hyperbola-deflection": {
        "title": "Gravitational scattering on a hyperbola",
        "labels": [
            "Asymptotic true anomaly",
            "Deflection angle of the velocity"
        ]
    },
    "relative-speed": {
        "title": "Relative speed of two bodies"
    },
    "conservative-mass-transfer": {
        "title": "Conservative mass transfer in a circular binary",
        "labels": [
            "Orbital angular momentum",
            "For constant J and M₁+M₂"
        ]
    },
    "hour-angle": {
        "title": "Hour angle",
        "note": "At upper culmination t=0."
    },
    "sidereal-longitude": {
        "title": "Sidereal time and longitude"
    },
    "sidereal-time-ut": {
        "title": "Sidereal time from Universal Time",
        "labels": [
            "Local sidereal time",
            "Shift of S₀ over D days",
            "Reference values of S₀"
        ],
        "note": "S₀ is Greenwich sidereal time at 0ʰ UT; around 22 September S₀ ≈ 0ʰ."
    },
    "horizontal-altitude": {
        "title": "Altitude of an object from φ, δ and the hour angle"
    },
    "horizontal-azimuth": {
        "title": "Azimuth of an object",
        "labels": [
            "From h",
            "Also"
        ],
        "note": "The sign and origin of A depend on the astronomical convention adopted."
    },
    "altitude-rate": {
        "title": "Rate of change of altitude",
        "labels": [
            "General form",
            "At the horizon"
        ],
        "note": "A is measured from the south point towards the west; ω⊕ = 15°/h of sidereal time (7.29·10⁻⁵ rad/s)."
    },
    "rise-set": {
        "title": "Hour angle of rising and setting",
        "labels": [
            null,
            "Including refraction"
        ],
        "note": "For the geometric horizon h=0; with refraction, substitute the effective altitude of the horizon."
    },
    "culmination": {
        "title": "Altitude at upper culmination",
        "labels": [
            null,
            "Lower culmination",
            "Circumpolar objects",
            "Never-rising objects"
        ]
    },
    "above-horizon-time": {
        "title": "Time an object spends above the horizon"
    },
    "angular-distance": {
        "title": "Angular distance between two points on the sky"
    },
    "spherical-trig": {
        "title": "Spherical laws of cosines and sines",
        "labels": [
            "For sides",
            "For angles",
            "Sines",
            "Area of a spherical triangle"
        ]
    },
    "sphere-cartesian": {
        "title": "Coordinates of a point on a sphere"
    },
    "great-circle": {
        "title": "Great circle from the coordinates of its pole",
        "labels": [
            null,
            "From the node and inclination"
        ]
    },
    "arc-length": {
        "title": "Length of a great-circle arc",
        "labels": [
            null,
            "Arc of a parallel",
            "Chord"
        ]
    },
    "ecliptic-equatorial": {
        "title": "Ecliptic → equatorial coordinates",
        "labels": [
            "Declination",
            "Right ascension",
            "Angle between the ecliptic and the horizon"
        ],
        "note": "Use atan2 to get the correct quadrant of α."
    },
    "equatorial-ecliptic": {
        "title": "Equatorial → ecliptic coordinates",
        "labels": [
            "Latitude",
            "Longitude"
        ],
        "note": "Use atan2 to get the correct quadrant of λ."
    },
    "sun-coordinates": {
        "title": "Coordinates of the Sun from its ecliptic longitude",
        "labels": [
            "Declination",
            "Right ascension"
        ]
    },
    "horizontal-parallax": {
        "title": "Horizontal parallax",
        "labels": [
            "Exact",
            "Small angle"
        ]
    },
    "annual-parallax": {
        "title": "Annual parallax"
    },
    "proper-motion": {
        "title": "Tangential velocity from proper motion",
        "labels": [
            null,
            "Total proper motion"
        ]
    },
    "closest-approach": {
        "title": "Closest approach of a star to the Sun",
        "labels": [
            "Minimum distance",
            "Distance ratio",
            "Time of closest approach",
            "Proper motion at that moment"
        ],
        "note": "Uniform straight-line motion; v_r>0 means the star is receding and the closest approach was in the past. μ in ″/yr, v in km/s, d in pc."
    },
    "annual-aberration": {
        "title": "Annual aberration",
        "note": "The maximum for the Earth is ≈20.5″."
    },
    "refraction": {
        "title": "Atmospheric refraction",
        "labels": [
            "Rough estimate under standard conditions",
            "Dependence on atmospheric conditions"
        ],
        "note": "Valid away from the horizon itself; T is the absolute temperature."
    },
    "sidereal-solar-day": {
        "title": "Sidereal and solar day",
        "labels": [
            "Prograde rotation",
            "Retrograde rotation"
        ]
    },
    "precession": {
        "title": "Precession of the Earth's axis",
        "labels": [
            "Period and rate",
            "Tropical and sidereal year"
        ],
        "note": "The celestial pole traces a circle of radius ε ≈ 23.4° around the ecliptic pole; the vernal equinox moves westward, towards the Sun."
    },
    "equation-of-time": {
        "title": "Equation of time: approximation",
        "note": "Approximate formula from the lecture notes; the sign of E depends on the convention, “apparent − mean” or the reverse."
    },
    "solar-time": {
        "title": "Solar time: apparent, local, universal, zone",
        "labels": [
            "Apparent solar time",
            "From sidereal time",
            "Local and universal",
            "Zone time"
        ],
        "note": "λ is the east longitude in hours. Mean and apparent solar time differ by the equation of time (equation-of-time). Daylight saving time: another +1ʰ."
    },
    "sun-annual-approx": {
        "title": "Rough coordinates of the Sun from the date",
        "labels": [
            "Ecliptic longitude",
            "Then"
        ]
    },
    "satellite-slant-range": {
        "title": "Satellite: range and apparent altitude",
        "labels": [
            "Range",
            "Altitude"
        ],
        "note": "r=R+H is the satellite's distance from the planet's center; ψ is the central angle between the observer and the sub-satellite point."
    },
    "satellite-visible-cap": {
        "title": "How much of the surface is visible from a satellite",
        "labels": [
            "Angle to the horizon",
            "Area of the cap",
            "Fraction of the whole surface"
        ]
    },
    "solid-angle": {
        "title": "Solid angle of a disk or sphere",
        "labels": [
            "Angular radius",
            "Solid angle"
        ]
    },
    "small-angle": {
        "title": "Small-angle formula",
        "labels": [
            null,
            "In AU and parsecs",
            "Radians → arcseconds"
        ],
        "note": "θ in radians."
    },
    "horizon-dip": {
        "title": "Distance to the horizon and dip of the horizon",
        "labels": [
            "Geometry",
            "Dip angle"
        ],
        "note": "For h≪R."
    },
    "meteor-angular-speed": {
        "title": "Angular speed of an object"
    },
    "star-drift": {
        "title": "Drift of a star across the field of view",
        "labels": [
            "Speed along a parallel",
            "Field from the crossing time"
        ]
    },
    "eclipse-limit": {
        "title": "Eclipse limits",
        "labels": [
            "Solar eclipse (geocentric)",
            "Radius of the Earth's shadow at the Moon's distance",
            "Lunar eclipse",
            "Distance from the node"
        ],
        "note": "β is the ecliptic latitude of the Moon at new/full moon, ρ the angular radii, p the horizontal parallaxes, i ≈ 5.15°. Limits: ≈ 15.4°–18.5° from the node for solar eclipses, ≈ 9.5°–12.2° for lunar."
    },
    "obliquity-declination": {
        "title": "Seasonal declination of a star for an observer on a planet",
        "note": "For a star lying in the orbital plane, at zero ecliptic latitude; L is the seasonal orbital phase."
    },
    "inverse-square-flux": {
        "title": "Luminosity and flux"
    },
    "pogson": {
        "title": "Pogson's relation",
        "labels": [
            "Magnitude difference",
            "Flux ratio"
        ]
    },
    "combined-magnitude": {
        "title": "Combined magnitude"
    },
    "distance-modulus": {
        "title": "Distance modulus",
        "labels": [
            "Without extinction",
            "With extinction",
            "Distance uncertainty",
            "Extinction growing with distance"
        ]
    },
    "luminosity-magnitude": {
        "title": "Absolute magnitude and luminosity",
        "labels": [
            null,
            "Relative to the Sun"
        ]
    },
    "bolometric-correction": {
        "title": "Bolometric correction"
    },
    "color-excess": {
        "title": "Color excess and extinction",
        "labels": [
            "Color excess",
            "Standard value for the Milky Way"
        ]
    },
    "extinction-airmass": {
        "title": "Atmospheric extinction and airmass",
        "labels": [
            "Approximately",
            "In magnitudes",
            "From the optical depth"
        ]
    },
    "surface-brightness": {
        "title": "Surface brightness and integrated magnitude",
        "labels": [
            null,
            "From L☉/pc²"
        ],
        "note": "For uniform surface brightness, μ in mag/arcsec²."
    },
    "stefan-boltzmann": {
        "title": "Stefan–Boltzmann law",
        "labels": [
            "Surface flux",
            "Stellar luminosity",
            "Relative to the Sun",
            "Flux at the observer"
        ]
    },
    "wien": {
        "title": "Wien's displacement law"
    },
    "mass-luminosity": {
        "title": "Main-sequence mass–luminosity relation",
        "labels": [
            "M<0.43M☉",
            "0.43–2 M☉",
            "2–55 M☉",
            "M>55M☉"
        ],
        "note": "Approximate piecewise relation; the coefficients depend on the calibration chosen."
    },
    "main-sequence-lifetime": {
        "title": "Main-sequence lifetime",
        "labels": [
            "Estimate",
            "If L∝Mᵅ",
            "Nuclear timescale"
        ]
    },
    "kelvin-helmholtz": {
        "title": "Kelvin–Helmholtz timescale",
        "note": "The exact coefficient of order unity depends on the model of the internal structure."
    },
    "limb-darkening": {
        "title": "Limb darkening",
        "labels": [
            "Linear law",
            "Point on the disk at distance r from the center",
            "Mean brightness of the disk"
        ],
        "note": "θ is the angle between the line of sight and the surface normal. For the Sun in visible light u ≈ 0.6."
    },
    "eddington": {
        "title": "Eddington limit",
        "labels": [
            null,
            "Numerically"
        ],
        "note": "For fully ionized hydrogen and Thomson scattering."
    },
    "thomson": {
        "title": "Thomson cross-section",
        "labels": [
            "From the classical electron radius",
            "Classical radius"
        ]
    },
    "asteroid-H": {
        "title": "Asteroid diameter, albedo and absolute magnitude",
        "labels": [
            null,
            "Apparent magnitude"
        ],
        "note": "Standard photometric estimate for the geometric albedo p_V."
    },
    "metallicity": {
        "title": "Metallicity",
        "labels": [
            null,
            "Adding abundance ratios"
        ]
    },
    "tully-fisher": {
        "title": "Tully–Fisher relation",
        "labels": [
            null,
            "In magnitudes"
        ],
        "note": "The exponent α depends on the photometric band and the calibration."
    },
    "cepheid-pl": {
        "title": "Cepheids: period–luminosity relation",
        "labels": [
            null,
            "Example calibration (OWAO)"
        ],
        "note": "The coefficients a and b depend on the band and the particular calibration; problems may give them."
    },
    "phillips": {
        "title": "Type Ia supernovae: Phillips relation",
        "note": "Empirical form; the numerical coefficients depend on the calibration."
    },
    "transit-depth": {
        "title": "Exoplanet transit depth",
        "labels": [
            "In flux",
            "In magnitudes"
        ],
        "note": "For a central transit and a uniform stellar disk."
    },
    "transit-duration": {
        "title": "Duration of a central transit",
        "labels": [
            "Rough estimate",
            "Small angle",
            "Impact parameter",
            "Total duration for b ≠ 0"
        ],
        "note": "For a circular orbit, i≈90° and a central transit."
    },
    "planet-equilibrium-temp": {
        "title": "Equilibrium temperature of a planet",
        "labels": [
            null,
            "From the stellar luminosity",
            "Numerically"
        ],
        "note": "For full heat redistribution and unit emissivity."
    },
    "rv-semiamplitude": {
        "title": "Radial velocity of a star due to a planet"
    },
    "binary-mass-function": {
        "title": "Mass function of a spectroscopic binary"
    },
    "binary-rv-ratio": {
        "title": "Binary: velocity and mass ratios"
    },
    "binary-relative-orbit": {
        "title": "Binary: mass from the relative orbit"
    },
    "binary-barycenter": {
        "title": "Binary: orbits of the components about the center of mass",
        "labels": [
            "Lever arms",
            "Orbit of a component",
            "Speed of a component",
            "From the radial velocity curve",
            "Total mass from K₁ and K₂ (e=0)"
        ],
        "note": "a is the semi-major axis of the relative orbit; v_rel is the speed of one star relative to the other."
    },
    "stellar-jeans": {
        "title": "Jeans mass",
        "labels": [
            "Scaling",
            "One of the standard forms"
        ]
    },
    "hydrostatic": {
        "title": "Hydrostatic equilibrium of a star",
        "labels": [
            "In radius",
            "In mass"
        ]
    },
    "stellar-continuity": {
        "title": "Mass continuity equation in a star"
    },
    "stellar-energy": {
        "title": "Luminosity equation in a star"
    },
    "hydrogen-burning": {
        "title": "Hydrogen burning: pp chain and CNO cycle",
        "labels": [
            "pp-I, step 1",
            "pp-I, step 2",
            "pp-I, step 3",
            "CNO, first half",
            "CNO, second half",
            "Net result",
            "Temperature dependence",
            "Triple-alpha process"
        ],
        "note": "CNO dominates for M ≳ 1.3 M☉ (T_c ≳ 1.7·10⁷ K); carbon acts as a catalyst in the cycle."
    },
    "radiative-gradient": {
        "title": "Radiative energy transport in a star",
        "note": "a=4σ/c is the radiation constant."
    },
    "opacity-mfp": {
        "title": "Opacity and photon mean free path",
        "labels": [
            null,
            "Photon random walk"
        ]
    },
    "wolf-number": {
        "title": "Wolf number",
        "note": "g is the number of sunspot groups, s the number of individual spots, k the observer's coefficient."
    },
    "mean-molecular-weight": {
        "title": "Mean molecular weight of a fully ionized gas",
        "labels": [
            "General form",
            "H/He/Z mixture"
        ]
    },
    "degenerate-pressure": {
        "title": "Pressure of a degenerate electron gas",
        "labels": [
            "Non-relativistic",
            "Ultra-relativistic"
        ]
    },
    "chandrasekhar": {
        "title": "Chandrasekhar limit"
    },
    "stellar-radius-hr": {
        "title": "Lines of constant radius on the H–R diagram"
    },
    "star-counts": {
        "title": "Star counts (uniform distribution)",
        "labels": [
            "Number of stars brighter than m",
            "Per magnitude"
        ],
        "note": "Stars of equal luminosity, uniformly distributed in space, no extinction. The sky covers 41 253 sq. deg."
    },
    "thin-lens": {
        "title": "Thin lens equation",
        "labels": [
            null,
            "Linear magnification"
        ]
    },
    "lensmaker": {
        "title": "Lensmaker's equation",
        "note": "For a thin lens in air."
    },
    "lenses-contact": {
        "title": "Thin lenses in contact"
    },
    "optical-power": {
        "title": "Optical power",
        "note": "The unit is the dioptre."
    },
    "telescope-magnification": {
        "title": "Angular magnification of a telescope"
    },
    "exit-pupil": {
        "title": "Exit pupil and brightness in a telescope",
        "labels": [
            "Exit pupil",
            "Extended object",
            "Point source",
            "Minimum magnification (exit pupil = eye pupil)"
        ],
        "note": "No light losses in the optics; the dark-adapted eye pupil is d_eye ≈ 6–7 mm. A telescope cannot make an extended object brighter than it appears to the naked eye."
    },
    "telescope-fov": {
        "title": "True field of view of a telescope"
    },
    "telescope-focal-ratio": {
        "title": "Relative aperture and image illuminance",
        "labels": [
            "Focal ratio f/N",
            "Image illuminance for an extended object",
            "Exposure time for an extended object"
        ],
        "note": "B is the radiance of the object (W·m⁻²·sr⁻¹). The relative aperture is D/F; the photographic speed in the strict sense is (D/F)²."
    },
    "plate-scale": {
        "title": "Pixel scale",
        "labels": [
            "In radians",
            "In arcseconds"
        ],
        "note": "p and F in the same units."
    },
    "detector-fov": {
        "title": "Field of view of a detector",
        "labels": [
            "Exact",
            "Small angle"
        ]
    },
    "focal-image-scale": {
        "title": "Image size in the focal plane"
    },
    "rayleigh": {
        "title": "Rayleigh criterion"
    },
    "airy-disk": {
        "title": "Airy disk in the focal plane",
        "labels": [
            "Radius to the first minimum",
            "Diameter"
        ]
    },
    "grating": {
        "title": "Diffraction grating",
        "labels": [
            null,
            "Oblique incidence",
            "Angular dispersion",
            "Linear dispersion"
        ]
    },
    "grating-resolution": {
        "title": "Resolving power of a diffraction grating"
    },
    "grating-central-width": {
        "title": "Width of the central grating maximum",
        "note": "Full angular width between the adjacent first minima."
    },
    "spectral-resolution": {
        "title": "Spectral resolution and velocity"
    },
    "doppler-nonrel": {
        "title": "Doppler effect for v ≪ c",
        "labels": [
            "In wavelength",
            "From the redshift",
            "In frequency"
        ],
        "note": "v_r>0 means recession. Valid for z≲0.1; for higher speeds see redshift-beta / rel-doppler."
    },
    "doppler-sound": {
        "title": "Doppler effect for sound",
        "note": "c_s is the speed of sound in the medium; speeds are measured relative to the medium and are positive when the observer and the source move towards each other."
    },
    "interferometer-resolution": {
        "title": "Interferometer: angular scale",
        "labels": [
            "Fringe spacing",
            "Half-fringe shift",
            "Young's experiment: fringe width"
        ]
    },
    "snell": {
        "title": "Snell's law",
        "labels": [
            null,
            "Apparent depth (paraxial)"
        ]
    },
    "achromatic-doublet": {
        "title": "Achromatic doublet of two thin lenses",
        "labels": [
            "Total power",
            "Achromatism condition"
        ],
        "note": "V is the Abbe number; if a problem gives n for two colors, the condition is equivalent to equal total optical power for those colors."
    },
    "equivalent-width": {
        "title": "Equivalent width of a spectral line",
        "labels": [
            "In wavelength",
            "In frequency",
            "Relation"
        ]
    },
    "radiometer": {
        "title": "Radiometer equation",
        "note": "Basic form for the thermal noise of a radio receiver."
    },
    "antenna-flux-power": {
        "title": "Flux and power received by a radio telescope"
    },
    "ideal-gas": {
        "title": "Ideal gas law",
        "labels": [
            null,
            "Number density and mean separation"
        ]
    },
    "amount-of-substance": {
        "title": "Amount of substance",
        "labels": [
            "Moles",
            "Mass of one particle"
        ],
        "note": "μ is the molar mass (as in rms-speed and gas-density)."
    },
    "gas-density": {
        "title": "Density of an ideal gas"
    },
    "mixture-molar-mass": {
        "title": "Mean molar mass of a mixture",
        "labels": [
            "From mole fractions",
            "From mass fractions",
            "Neutral atomic gas"
        ],
        "note": "For molecular hydrogen H₂, use X/2 instead of X. For ionized gas, see the mean-molecular-weight card."
    },
    "monoatomic-energy": {
        "title": "Internal energy of a monatomic ideal gas"
    },
    "rms-speed": {
        "title": "Root-mean-square speed of molecules"
    },
    "sound-speed": {
        "title": "Speed of sound"
    },
    "barometric": {
        "title": "Barometric formula and scale height",
        "labels": [
            "Pressure",
            "Scale height"
        ]
    },
    "mean-free-path": {
        "title": "Mean free path",
        "labels": [
            null,
            "Hard-sphere cross-section",
            "Time between collisions"
        ]
    },
    "maxwell-1d": {
        "title": "One-dimensional Maxwell distribution"
    },
    "maxwell-speed": {
        "title": "Maxwell distribution of speeds",
        "labels": [
            "Speed distribution",
            "Most probable speed",
            "Mean speed",
            "Root-mean-square speed"
        ]
    },
    "boltzmann": {
        "title": "Boltzmann distribution over energy levels"
    },
    "adiabat": {
        "title": "Adiabatic process in an ideal gas",
        "labels": [
            "Poisson's equation",
            "T–V",
            "T–p",
            "Adiabatic index",
            "From the number of degrees of freedom"
        ]
    },
    "photon-energy": {
        "title": "Photon energy",
        "labels": [
            null,
            "Handy form"
        ]
    },
    "photon-rate": {
        "title": "Photon rate from power"
    },
    "radiation-constant": {
        "title": "Energy density of blackbody radiation",
        "labels": [
            "Radiation constant",
            "Energy density"
        ]
    },
    "photon-gas-pressure": {
        "title": "Pressure of a photon gas"
    },
    "planck-nu": {
        "title": "Planck's law in frequency"
    },
    "planck-lambda": {
        "title": "Planck's law in wavelength"
    },
    "rayleigh-jeans": {
        "title": "Rayleigh–Jeans approximation",
        "labels": [
            "In frequency",
            "In wavelength"
        ],
        "note": "For hν≪kT."
    },
    "brightness-temperature": {
        "title": "Brightness temperature in the Rayleigh–Jeans approximation",
        "labels": [
            "From Iν",
            "From Iλ"
        ]
    },
    "specific-intensity": {
        "title": "Specific intensity and flux",
        "labels": [
            "Definition",
            "Flux",
            "Small uniform source"
        ]
    },
    "optical-depth": {
        "title": "Optical depth and the Beer–Lambert law",
        "labels": [
            "Optical depth",
            "Attenuation"
        ]
    },
    "column-density": {
        "title": "Column density",
        "labels": [
            "Definition",
            "Mass in a column of cross-section S",
            "Relation to optical depth"
        ]
    },
    "radiative-transfer": {
        "title": "Radiative transfer equation",
        "labels": [
            "Standard form",
            "In terms of τ"
        ],
        "note": "The sign in the τ form depends on the direction in which τ increases; check this convention against the problem statement."
    },
    "uniform-slab": {
        "title": "Uniform isothermal slab",
        "note": "With no background: Iν=Sν(1−e^(−τν))."
    },
    "light-pressure": {
        "title": "Radiation pressure on a surface",
        "labels": [
            "Absorption",
            "Perfect reflection",
            "Partial reflection",
            "Energy density of a parallel beam"
        ],
        "note": "I is the radiative flux density (W/m²), at normal incidence."
    },
    "radiation-force": {
        "title": "Radiation pressure force",
        "labels": [
            null,
            "Dust grain: ratio to gravity"
        ]
    },
    "stellar-wind-pressure": {
        "title": "Ram pressure of a stellar wind"
    },
    "thermal-doppler": {
        "title": "Thermal Doppler broadening",
        "labels": [
            null,
            "In wavelength"
        ]
    },
    "magnetic-pressure": {
        "title": "Magnetic and thermal pressure of a plasma",
        "labels": [
            "Magnetic",
            "Thermal"
        ]
    },
    "debye-length": {
        "title": "Debye length"
    },
    "continuity-fluid": {
        "title": "Continuity equation",
        "labels": [
            null,
            "Steady spherical flow"
        ]
    },
    "toomre-q": {
        "title": "Toomre criterion for a gas disk",
        "note": "Local axisymmetric stability of a gas disk: Q>1."
    },
    "snr": {
        "title": "Signal-to-noise ratio in photometry",
        "note": "The exact form depends on the adopted model of the background, dark current and readout noise."
    },
    "debroglie": {
        "title": "De Broglie wavelength"
    },
    "bohr-angular": {
        "title": "Angular momentum quantization in the Bohr model"
    },
    "bohr-levels": {
        "title": "Hydrogen atom: level radii and energies",
        "labels": [
            "Radius",
            "Energy",
            "Statistical weight of a level"
        ]
    },
    "rydberg": {
        "title": "Rydberg formula",
        "labels": [
            null,
            "Ritz combination principle"
        ]
    },
    "photoelectric": {
        "title": "Photoelectric effect",
        "labels": [
            "Einstein's equation",
            "Stopping voltage",
            "Cutoff wavelength"
        ]
    },
    "photo-current": {
        "title": "Saturation photocurrent",
        "labels": [
            "Photon rate",
            "For quantum efficiency η"
        ]
    },
    "radioactive-decay": {
        "title": "Radioactive decay",
        "labels": [
            "Decay law",
            "Mean lifetime",
            "Half-life",
            "Several decay channels",
            "Probability of decay within t"
        ]
    },
    "mass-energy": {
        "title": "Mass defect and binding energy",
        "labels": [
            null,
            "Mass defect",
            "Atomic mass unit"
        ]
    },
    "alpha-beta": {
        "title": "Nuclear transformations",
        "labels": [
            "α decay",
            "β⁻",
            "β⁺",
            "Electron capture"
        ]
    },
    "quantum-angular-momentum": {
        "title": "Orbital angular momentum and spin",
        "labels": [
            "Orbital angular momentum",
            "Projection",
            "Spin"
        ]
    },
    "compton": {
        "title": "Compton scattering"
    },
    "einstein-ab": {
        "title": "Einstein A and B coefficients",
        "note": "Written in terms of the spectral energy density per unit frequency."
    },
    "bohr-magneton": {
        "title": "Bohr magneton"
    },
    "orbital-magnetic-moment": {
        "title": "Magnetic moment of a current loop",
        "labels": [
            "SI",
            "Orbiting electron"
        ]
    },
    "zeeman-splitting": {
        "title": "Zeeman effect: energy scale",
        "note": "g is the Landé factor; the exact pattern of components depends on the transition."
    },
    "stokes": {
        "title": "Stokes parameters",
        "labels": [
            "For a fully polarized wave"
        ]
    },
    "oscillator-driven": {
        "title": "Bound electron in a harmonic field",
        "note": "Without damping; the formula was used in a problem on the classical model of the atom."
    },
    "coulomb-field": {
        "title": "Field of a point charge"
    },
    "moving-charge-b": {
        "title": "Magnetic field of a moving charge"
    },
    "biot-savart": {
        "title": "Biot–Savart law"
    },
    "lorentz-force": {
        "title": "Lorentz force",
        "labels": [
            null,
            "Magnetic field only"
        ]
    },
    "larmor-radius": {
        "title": "Larmor radius"
    },
    "cyclotron": {
        "title": "Cyclotron frequency and energy",
        "labels": [
            "Angular frequency",
            "Radius",
            "Energy from r and B"
        ],
        "note": "Non-relativistic limit."
    },
    "em-wave": {
        "title": "Plane electromagnetic wave",
        "labels": [
            "Amplitudes",
            "Intensity",
            "Energy density",
            "Direction of B"
        ]
    },
    "blackbody-electric-field": {
        "title": "Electric field of thermal radiation",
        "labels": [
            "Mean energy density",
            "Mean field"
        ]
    },
    "gamma": {
        "title": "Lorentz factor"
    },
    "time-length": {
        "title": "Time dilation and length contraction",
        "labels": [
            "Time",
            "Length"
        ]
    },
    "lorentz-transform": {
        "title": "Lorentz transformations",
        "labels": [
            "Coordinate",
            "Time"
        ]
    },
    "rel-energy-momentum": {
        "title": "Energy and momentum in special relativity",
        "labels": [
            "Momentum",
            "Energy",
            "Kinetic energy",
            "Invariant"
        ]
    },
    "energy-momentum-transform": {
        "title": "Transformation of energy and momentum",
        "labels": [
            "Momentum",
            "Energy"
        ]
    },
    "velocity-addition": {
        "title": "Velocity addition",
        "labels": [
            "Longitudinal",
            "Transverse"
        ]
    },
    "rel-doppler": {
        "title": "Relativistic longitudinal Doppler effect",
        "labels": [
            "Frequency, receding source",
            "Wavelength, receding source"
        ]
    },
    "transverse-doppler": {
        "title": "Transverse relativistic Doppler effect"
    },
    "redshift-beta": {
        "title": "Redshift and relativistic velocity",
        "labels": [
            "Definition",
            "Velocity"
        ]
    },
    "schwarzschild": {
        "title": "Schwarzschild radius"
    },
    "isco": {
        "title": "ISCO of a non-rotating black hole"
    },
    "grav-redshift": {
        "title": "Gravitational redshift",
        "labels": [
            "Schwarzschild",
            "Weak field"
        ]
    },
    "light-deflection": {
        "title": "Deflection of light in a weak field"
    },
    "hawking": {
        "title": "Hawking temperature"
    },
    "hubble-law": {
        "title": "Hubble's law",
        "labels": [
            "Small z",
            "Redshift"
        ]
    },
    "redshift-definition": {
        "title": "Redshift"
    },
    "critical-density": {
        "title": "Critical density of the Universe"
    },
    "friedmann": {
        "title": "First Friedmann equation"
    },
    "omega-parameters": {
        "title": "Density parameters",
        "labels": [
            "Definition",
            "Sum"
        ]
    },
    "cosmic-density-scaling": {
        "title": "How densities scale with the scale factor",
        "labels": [
            "Radiation",
            "Matter",
            "Dark energy"
        ]
    },
    "scale-factor-eras": {
        "title": "Scale factor in the main eras",
        "labels": [
            "Radiation era",
            "Matter era",
            "Λ domination"
        ]
    },
    "redshift-scale-factor": {
        "title": "Redshift and scale factor"
    },
    "cmb-temperature": {
        "title": "CMB temperature"
    },
    "cosmo-distances": {
        "title": "Cosmological distances",
        "labels": [
            "Luminosity ↔ transverse comoving",
            "Luminosity ↔ angular diameter"
        ]
    },
    "rotation-mass": {
        "title": "Mass from the rotation curve",
        "labels": [
            null,
            "From the potential"
        ],
        "note": "For a spherically symmetric mass distribution."
    },
    "galactic-rotation": {
        "title": "Galactic rotation: velocities of stars and gas",
        "labels": [
            "Radial velocity",
            "Tangential velocity",
            "Tangent point (|l|<90°)",
            "Near the Sun (Oort)"
        ],
        "note": "b=0; Ω = v_c(R)/R, Ω₀ = v₀/R₀. A ≈ 15, B ≈ −12 km/s/kpc."
    },
    "corotation": {
        "title": "Corotation radius"
    },
    "poisson-gravity": {
        "title": "Poisson's equation for the gravitational potential",
        "labels": [
            "Usual convention",
            "Spherical symmetry"
        ]
    },
    "density-power-law": {
        "title": "Power-law density profile",
        "labels": [
            "If ρ=ρ₀(r₀/r)^α",
            "Circular speed"
        ],
        "note": "For α<3."
    },
    "plummer": {
        "title": "Plummer potential and density",
        "labels": [
            "Potential",
            "Density"
        ]
    },
    "nfw-potential": {
        "title": "NFW potential",
        "note": "The parametrization used in the tests; the normalization of M_h depends on the definition."
    },
    "faber-jackson": {
        "title": "Faber–Jackson relation"
    },
    "mbh-sigma": {
        "title": "Supermassive black hole mass and velocity dispersion",
        "note": "The exact normalization and exponent depend on the calibration."
    },
    "einstein-ring": {
        "title": "Einstein ring",
        "labels": [
            "Angular radius",
            "Linear radius in the lens plane"
        ]
    },
    "galactic-coordinates": {
        "title": "Galactic coordinates",
        "labels": [
            "Galactic latitude",
            "Distance from the Galactic Center",
            "Height above the plane"
        ],
        "note": "North Galactic Pole: α_G = 12ʰ51ᵐ, δ_G = +27.1°."
    },
    "orbital-resonance": {
        "title": "Orbital resonance and semi-major axes",
        "labels": [
            "Period resonance",
            "From the semi-major axes"
        ],
        "note": "For bodies orbiting the same dominant mass."
    },
    "planet-phase": {
        "title": "Illuminated fraction of a planet or asteroid",
        "labels": [
            null,
            "Moon from the elongation ψ"
        ],
        "note": "α is the phase angle “light source – object – observer”."
    },
    "greatest-elongation": {
        "title": "Greatest elongation of an inner body",
        "labels": [
            null,
            "Outer planet: maximum phase angle",
            "Quadrature"
        ],
        "note": "For circular coplanar orbits."
    },
    "solar-incidence": {
        "title": "Flux on a horizontal surface",
        "labels": [
            "Flux at the planet",
            "On the surface"
        ]
    },
    "first-vertical": {
        "title": "Object on the prime vertical",
        "note": "For the astronomical azimuth A=±90°."
    },
    "rise-azimuth": {
        "title": "Azimuth of rising and setting",
        "note": "For h=0; the sign and exact value of A depend on how azimuth is measured."
    },
    "expectation": {
        "title": "Probability density and expected value",
        "labels": [
            "Normalization",
            "Expected value"
        ]
    },
    "mean-variance": {
        "title": "Mean, variance, standard deviation",
        "labels": [
            "Mean",
            "Variance",
            "Sample σ"
        ]
    },
    "median": {
        "title": "Sample median",
        "labels": [
            "N odd",
            "N even"
        ],
        "note": "x₍ₖ₎ is the k-th element of the sample sorted in ascending order."
    },
    "probability-basics": {
        "title": "Probability: independent events and Bayes' theorem",
        "labels": [
            "At least one of several independent events",
            "Conditional probability",
            "Bayes' theorem"
        ]
    },
    "poisson-counting": {
        "title": "Poisson counting statistics",
        "labels": [
            "Standard deviation",
            "Relative error"
        ]
    },
    "error-propagation": {
        "title": "Propagation of independent errors"
    },
    "relative-error-power": {
        "title": "Relative error of a power law",
        "labels": [
            "For f=xᵃyᵇ…"
        ]
    },
    "power-law-log": {
        "title": "Power law on logarithmic axes",
        "labels": [
            "Linearization",
            "Exponent from the graph"
        ]
    },
    "fourier-series": {
        "title": "Fourier series",
        "labels": [
            "Expansion",
            "Coefficients"
        ],
        "note": "Even f ⇒ bₙ=0; odd f ⇒ aₙ=0."
    },
    "rotation-2d": {
        "title": "Rotation matrix in the plane"
    },
    "rotation-3d": {
        "title": "Rotation matrices about the axes",
        "labels": [
            "About x",
            "About y",
            "About z"
        ],
        "note": "For successive rotations, the matrices are multiplied in the order they are applied to the vector."
    },
    "vector-products": {
        "title": "Dot and cross products",
        "labels": [
            "Dot product",
            "Cross product",
            "Dot product in components",
            "Cross product in components"
        ]
    },
    "line-integral": {
        "title": "Line integral of the first kind",
        "labels": [
            "Along a graph y(x)"
        ]
    },
    "simple-odes": {
        "title": "Three basic differential equations",
        "labels": [
            "Exponential decay",
            "Harmonic oscillations",
            "Exponentials"
        ]
    },
    "triangle-laws": {
        "title": "Plane triangle",
        "labels": [
            "Law of cosines",
            "Law of sines"
        ]
    },
    "circle-overlap": {
        "title": "Overlap area of two equal circles",
        "note": "Useful for partial eclipses; d is the distance between the disk centers."
    },
    "sphere-geometry": {
        "title": "Sphere and spherical cap",
        "labels": [
            "Surface area of a sphere",
            "Volume of a sphere",
            "Area of a cap",
            "Volume of a cap"
        ]
    },
    "rotating-effective-g": {
        "title": "Effective gravity on a rotating body",
        "labels": [
            "At the equator",
            "At latitude φ",
            "Linear speed at latitude φ"
        ],
        "note": "Spherical model, ignoring oblateness."
    },
    "vertical-launch": {
        "title": "Vertical launch to a given height"
    },
    "kozai-integral": {
        "title": "Lidov–Kozai integral",
        "note": "Quadrupole approximation in a hierarchical triple system."
    },
    "basic-kinematics": {
        "title": "Uniformly accelerated motion",
        "labels": [
            "Velocity",
            "Position",
            "Without time"
        ]
    },
    "momentum-conservation": {
        "title": "Momentum and its conservation",
        "labels": [
            "Momentum",
            "Impulse",
            "Closed system",
            "Perfectly inelastic collision"
        ]
    },
    "center-of-mass": {
        "title": "Center of mass",
        "labels": [
            "Position",
            "Velocity"
        ],
        "note": "With no external forces the center of mass moves uniformly; in a uniform field g it moves like a single point (a shell breaking up in flight)."
    },
    "kinetic-work-energy": {
        "title": "Kinetic energy and work",
        "labels": [
            "Kinetic energy",
            "Work–energy theorem",
            "Conservative system",
            "Slow displacement in an external field"
        ]
    },
    "archimedes-force": {
        "title": "Buoyant force",
        "labels": [
            null,
            "Pressure of a liquid column"
        ]
    },
    "polar-acceleration": {
        "title": "Acceleration in polar coordinates",
        "labels": [
            "Radial component",
            "Transverse component",
            "Relation to Cartesian coordinates"
        ]
    },
    "spherical-jacobian": {
        "title": "Jacobian of spherical coordinates",
        "labels": [
            "Jacobian",
            "Volume element"
        ],
        "note": "Here θ is the polar angle (or zenith distance)."
    },
    "convection-gradient": {
        "title": "Convection criterion in an atmosphere",
        "labels": [
            "Adiabatic lapse rate",
            "Convective instability",
            "Adiabatic gradient in a star"
        ]
    },
    "stellar-eos-gas-radiation": {
        "title": "Equation of state in a stellar interior",
        "labels": [
            null,
            "Radiation constant"
        ]
    },
    "planck-units": {
        "title": "Planck units",
        "labels": [
            "Mass",
            "Momentum",
            "Density",
            "Pressure",
            "Length",
            "Time"
        ]
    },
    "blackbody-photon-number": {
        "title": "Number of blackbody photons",
        "labels": [
            "Photon number density",
            "Photon flux from a blackbody surface"
        ]
    },
    "rayleigh-scattering": {
        "title": "Rayleigh scattering",
        "note": "Short wavelengths are scattered much more strongly than long ones."
    },
    "brewster-critical-angle": {
        "title": "Brewster angle and total internal reflection",
        "labels": [
            "Speed of light in a medium",
            "Critical angle, n₁>n₂",
            "Brewster angle"
        ]
    },
    "accretion-luminosity": {
        "title": "Accretion luminosity",
        "labels": [
            "From the efficiency",
            "Newtonian estimate",
            "Efficiency in the Newtonian estimate"
        ]
    },
    "tisserand-parameter": {
        "title": "Tisserand parameter",
        "labels": [
            "With respect to the perturbing planet",
            "If mₚ≪M☉"
        ]
    },
    "titius-bode": {
        "title": "Titius–Bode law",
        "details": [
            "n = −∞ for Mercury, n = 0 for Venus, then n = 1, 2, 3, …",
            "This is a historical empirical rule with no physical basis."
        ]
    },
    "laplace-runge-lenz": {
        "title": "Laplace–Runge–Lenz vector",
        "labels": [
            "In terms of the momentum p=m v",
            "Eccentricity vector"
        ]
    },
    "pulsar-braking-index": {
        "title": "Pulsar braking index",
        "labels": [
            "If I=const and ω̇=−Kωⁿ"
        ]
    },
    "pulsar-dispersion": {
        "title": "Pulsar dispersion measure",
        "labels": [
            "Dispersion measure",
            "Delay between frequencies ν₁ < ν₂"
        ],
        "note": "DM in pc/cm³. Lower frequencies arrive later: the delay is ∝ DM/ν²."
    },
    "fundamental-plane": {
        "title": "Fundamental plane of elliptical galaxies",
        "note": "Empirical calibration in the form used in OWAO."
    },
    "specific-sfr": {
        "title": "Specific star formation rate",
        "labels": [
            null,
            "In logarithms",
            "Stellar mass build-up time"
        ]
    },
    "primordial-helium": {
        "title": "Primordial helium",
        "labels": [
            "n/p ratio at freeze-out",
            "Helium mass fraction"
        ],
        "note": "Almost all neutrons end up in ⁴He nuclei by the start of nucleosynthesis."
    },
    "stellar-imf": {
        "title": "Initial mass function of stars",
        "labels": [
            "Salpeter",
            "Kroupa"
        ],
        "note": "The mass m is in M☉; the boundaries and exponents are in the form used in OWAO."
    },
    "mass-luminosity-function-transform": {
        "title": "From the mass function to the luminosity function",
        "labels": [
            "Equal numbers of stars",
            "Through the derivative dM/dL"
        ]
    },
    "disk-mass-surface-density": {
        "title": "Mass of an axisymmetric disk",
        "labels": [
            null,
            "Exponential disk out to infinity"
        ]
    },
    "isothermal-sheet": {
        "title": "Self-gravitating isothermal sheet"
    },
    "sphere-moving-triad": {
        "title": "Moving basis on the celestial sphere",
        "labels": [
            "Along a parallel",
            "Along a meridian"
        ]
    },
    "first-law-thermodynamics": {
        "title": "First law of thermodynamics",
        "labels": [
            "Convention: work done by the gas",
            "Work done by the gas",
            "Closed cycle"
        ]
    },
    "heat-engine-efficiency": {
        "title": "Efficiency of a heat engine cycle"
    },
    "particle-current-density": {
        "title": "Current density of a particle flow",
        "labels": [
            "From the number density and velocity",
            "From the particle flux ΦN"
        ]
    },
    "radar-equation-scaling": {
        "title": "Radar: inverse fourth-power law",
        "labels": [
            "Monostatic radar",
            "All else being equal"
        ]
    },
    "const-spectral-atomic": {
        "title": "Spectral lines and atomic data",
        "labels": [
            "Lyman-alpha",
            "Balmer lines Hα, Hβ, Hγ",
            "Balmer series limit",
            "21 cm line",
            "hc in handy units",
            "Electronvolt in kelvins",
            "Molar masses of H₂, He, H₂O",
            "Molar masses of N₂, O₂, CO₂, air"
        ],
        "note": "These values are not in the reference data of the selection round."
    },
    "const-astro-extra": {
        "title": "Astronomical data not in the reference sheet",
        "labels": [
            "Speed of 1 AU/yr",
            "Area of the whole sky",
            "Temperatures of classes O / B / A",
            "Temperatures of classes F / G / K / M",
            "Mass of Sgr A*",
            "Distance to the Large Magellanic Cloud",
            "CMB temperature today",
            "Age of the Universe",
            "Redshift of recombination"
        ],
        "note": "These values are not in the reference data of the selection round."
    }
}
