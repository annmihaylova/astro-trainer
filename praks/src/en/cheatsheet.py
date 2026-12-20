# %% [markdown]
# # Python cheat sheet for the practical rounds
#
# Techniques and functions that have come up in the practical rounds. The examples need no data files:
# copy the imports cell, then any card after it. If a card continues another one,
# run the card it refers to first.

# %% [markdown]
# ## Getting started
#
# ### All imports
#
# One cell for the whole round: paste it first, and imports are no longer a concern.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"

import astropy.units as u
import astropy.constants as const
from astropy.time import Time
from astropy.coordinates import SkyCoord, EarthLocation, AltAz, FK5, get_sun
from astropy.timeseries import LombScargle
from astropy.stats import sigma_clipped_stats
from astropy.io import fits

from scipy.optimize import curve_fit, minimize, differential_evolution, brentq
from scipy.integrate import quad, cumulative_trapezoid, solve_ivp
from scipy.signal import savgol_filter, find_peaks
from scipy.stats import gaussian_kde, spearmanr
from scipy.spatial import cKDTree
import scipy.ndimage as ndi

# %% [markdown]
# ### What to use when
#
# | Task | Tool |
# |---|---|
# | Fit a straight line or a parabola | `np.polyfit` |
# | Fit a formula $y = f(x)$ to points | `curve_fit` |
# | Fit something that can't be written as $y = f(x)$ | `minimize` |
# | Same, but `minimize` gets stuck in the wrong place | `differential_evolution` |
# | Solve an equation $f(x) = 0$ | `brentq` |
# | Find a period | `LombScargle` |
# | Integrate a formula | `quad` |
# | Integrate tabulated points | `np.trapezoid` |
# | Solve a differential equation | `solve_ivp` |
# | Convert coordinates | `SkyCoord` |
# | Convert a date | `Time` |
# | Convert units | `astropy.units` and `.to()` |
# | Value between table points | `np.interp` |
# | Find nearest neighbors | `cKDTree` |

# %% [markdown]
# ### Printing the answer
#
# `round(x, n)` keeps $n$ digits after the decimal point. For very large and very small numbers
# scientific notation is more convenient.

# %%
P, dP, M = 27.3217, 0.0184, 5.97219e24

print("P =", round(P, 2), "±", round(dP, 2), "d")
print("M =", np.format_float_scientific(M, 2), "kg")

# %% [markdown]
# ## Tables: pandas
#
# ### Reading a file
#
# First open the file in a text editor and check what separates the columns, whether there is a header and how comment lines start.
#
# | File | How to read it |
# |---|---|
# | ordinary comma-separated `.csv` | `pd.read_csv("a.csv")` |
# | tab-separated (`.tsv`) | `pd.read_csv("a.tsv", sep="\t")` |
# | semicolon-separated | `pd.read_csv("a.txt", sep=";")` |
# | any number of spaces | `pd.read_csv("a.dat", sep=r"\s+")` |
# | no header | add `header=None, names=["t", "v"]` |
# | lines starting with `#` | add `comment="#"` |
# | extra line under the header | add `skiprows=[1]` |
# | decimal comma | add `decimal=","` |
# | Excel | `pd.read_excel("a.xlsx")` |
# | numbers only, no header | `x, y = np.loadtxt("a.txt", unpack=True)` |
# | journal catalog (`mrt`) | `Table.read("a.txt", format="ascii.mrt").to_pandas()`, with `Table` from `astropy.table` |

# %%
from io import StringIO

# text instead of a file, to keep the example self-contained
file = StringIO("""# radial velocities
2450001.5  12.1  0.4
2450003.2  -3.7  0.5
2450007.9   8.8  0.4
""")

df = pd.read_csv(file, sep=r"\s+", comment="#", names=["JD", "v", "dv"])
df

# %% [markdown]
# **Seen in:** almost every round; Excel in Q23S1 D13, `loadtxt` in Q24S3 D3, Q26S3 D1, `mrt` in Q26S1 D2.
#
# ### Looking inside
#
# We make a small star catalog and use it for the rest of the table examples.

# %%
df = pd.DataFrame({
    "name": ["a", "b", "c", "d", "e"],
    "plx": [10.0, 4.0, np.nan, 2.0, 8.0],
    "G": [9.1, 11.4, 12.0, 13.2, 8.7],
    "type": ["K", "G", "K", "M", "G"],
})

print(len(df), "rows, missing in plx:", df.plx.isna().sum())
print(df.type.value_counts().to_string())
df.describe().round(2)

# %% [markdown]
# ### Selecting rows
#
# *Continued from the card "Looking inside".*
#
# The condition goes in square brackets. Several conditions are joined with `&` (and) or `|` (or),
# and each one **must be in its own parentheses**.

# %%
near = df[(df.plx > 3) & (df.G < 12)]
print(near.name.tolist())

print(df[df.type.isin(["G", "K"])].name.tolist())  # one of the listed values
print(df[~df.plx.isna()].name.tolist())            # ~ means "not"

# %% [markdown]
# **Common mistake.** `and` and `or` don't work with tables; use `&` and `|`.
#
# ### New column, sorting, missing values
#
# *Continued from the card "Looking inside".*

# %%
df = df.dropna(subset=["plx"])              # drop rows without parallax
df["d"] = 1000 / df.plx                     # plx in mas, d in pc
df["MG"] = df.G + 5 - 5 * np.log10(df.d)    # absolute magnitude

df.sort_values("MG").reset_index(drop=True).round(2)

# %% [markdown]
# If a column was read as text (it contains `~` or spaces), convert it to numbers like this:
# `pd.to_numeric(df["B"], errors="coerce")`. Anything that is not a number becomes `NaN`.
#
# ### Row with the largest value, and groups
#
# *Continued from the card "New column, sorting, missing values".*

# %%
print("brightest:", df.name[df.MG.idxmin()])
print(df.groupby("type").MG.mean().round(2).to_string())  # mean for each type

# %% [markdown]
# **Seen in:** `groupby` in Q23S1 D14, Q27S1 D3; `to_numeric` in Q24S2 D1, Q25S3 D3, Q26S3 D2.

# %% [markdown]
# ## Arrays and vectors: numpy
#
# ### Creating an array

# %%
print(np.linspace(0, 1, 5))      # 5 points, both ends included
print(np.arange(0, 1, 0.25))     # step 0.25, right end excluded
print(np.logspace(0, 3, 4))      # 10^0 ... 10^3
print(np.zeros(3), np.ones(3))

# %% [markdown]
# ### Operations on a whole array
#
# A loop is almost never needed: the formula is applied to every element on its own.

# %%
m = np.array([4.2, 1.1, 6.7, 3.0])
F = 10 ** (-0.4 * m)                    # flux from magnitude

print("brightest: index", np.argmin(m), ", m =", m.min())
print("brighter than 4 mag:", m[m < 4], ", count", (m < 4).sum())
print("sorted:", m[np.argsort(m)])
print("total magnitude:", round(-2.5 * np.log10(F.sum()), 2))
print(np.where(m < 4, "bright", "faint"))   # if-else for arrays

# %% [markdown]
# ### Angles
#
# `np.sin`, `np.cos`, `np.tan` expect **radians**, and the inverse functions also return radians.
#
# An angle from two legs is easier to find with `np.arctan2(y, x)`: unlike `np.arctan(y / x)`,
# it picks the right quadrant itself and does not break at $x = 0$.

# %%
h = np.radians(30)
print("sin 30° =", round(np.sin(h), 3))
print("arcsin 0.5 =", round(np.degrees(np.arcsin(0.5)), 1))

x, y = -1, -1
print("arctan2:", np.degrees(np.arctan2(y, x)))
print("arctan:", round(np.degrees(np.arctan(y / x)), 1), "(wrong quadrant)")
print("from 0 to 360:", np.degrees(np.arctan2(y, x)) % 360)

# %% [markdown]
# **Seen in:** Q24S1 D2, Q25S1 D1, Q25S2 D1, Q25S2 D2, Q27S1 D2.
#
# ### Vectors
#
# Many vectors at once are stored as a table where each row is a vector and the columns are $x, y, z$.
# It is built from the columns with `np.column_stack`.

# %%
x = np.array([1, 0, 3])
y = np.array([2, 1, 0])
z = np.array([2, 0, 4])
r = np.column_stack([x, y, z])          # 3 vectors, one per row

print("lengths:", np.linalg.norm(r, axis=1))          # axis=1: along each row
print("r0 · r2 =", r[0] @ r[2])                     # dot product of two vectors
print("row by row:", np.sum(r * r[::-1], axis=1))   # pairwise dot products
print("r0 × r2 =", np.cross(r[0], r[2]))            # cross product

# angle between two vectors
cosg = r[0] @ r[2] / np.linalg.norm(r[0]) / np.linalg.norm(r[2])
print("angle:", round(np.degrees(np.arccos(cosg)), 1), "°")

# %% [markdown]
# The length of a vector in the plane is shorter to write as `np.hypot(x, y)`.
#
# **Seen in:** Q24S1 D3, Q24S3 D3, Q26S2 D2.
#
# ### Matrices and rotation
#
# `@` multiplies matrices, `.T` transposes, and the plain asterisk `*` multiplies element by element.
#
# $$R_z(\varphi) = \begin{pmatrix}\cos\varphi & -\sin\varphi & 0\\ \sin\varphi & \cos\varphi & 0\\ 0 & 0 & 1\end{pmatrix}$$

# %%
def Rz(f):
    return np.array([[np.cos(f), -np.sin(f), 0],
                     [np.sin(f), np.cos(f), 0],
                     [0, 0, 1]])


print((Rz(np.radians(90)) @ [1, 0, 0]).round(3))     # one vector

# many vectors stored as rows: transpose before and after
r = np.array([[1, 2, 2], [0, 1, 0], [3, 0, 4]])
print((Rz(np.radians(90)) @ r.T).T.round(3))

# system of linear equations: 2x + y = 5, x - y = 1
print(np.linalg.solve([[2, 1], [1, -1]], [5, 1]))

# %% [markdown]
# **Seen in:** Q25S3 D1, Q27S1 D2.
#
# ### Value between table points
#
# `np.interp(where, x, y)` joins the points with straight segments, and the array `x` must be **increasing**.

# %%
R = np.array([0, 2, 4, 8, 12])            # kpc
V = np.array([0, 190, 220, 230, 228])     # km/s

print("V(5 kpc) =", np.interp(5, R, V), "km/s")

# inverse problem: where V reaches 200 (V grows here)
print("V = 200 at R =", round(np.interp(200, V[:4], R[:4]), 2), "kpc")

# %% [markdown]
# **Seen in:** Q25S2 D1, Q25S3 D3, Q26S2 D1, Q27S1 D3.

# %% [markdown]
# ## Units and constants: astropy
#
# ### Quantity with units
#
# Once a number is multiplied by a unit, astropy keeps track of the dimensions from then on.
#
# - `.to(u.km)` converts;
# - `.value` leaves the bare number;
# - `.decompose()` converts to SI and cancels whatever cancels.

# %%
d = 4.2 * u.lyr
print(d.to(u.pc).round(2), "|", d.to(u.au).round(), "|", round(d.to(u.m).value, -14))

v = 30 * u.km / u.s
t = (1 * u.au / v).to(u.day)
print("1 AU in", t.round(1))

# wrong dimensions give an error instead of a wrong answer
try:
    d + v
except u.UnitConversionError as err:
    print("error:", err)

# %% [markdown]
# An array is multiplied the same way: `df["plx"].values * u.mas`. Without `.values` a table column
# stays an ordinary column, and the unit is silently lost.
#
# ### Constants
#
# | In code | What it is |
# |---|---|
# | `const.G`, `const.c`, `const.h`, `const.k_B` | gravitational, speed of light, Planck, Boltzmann |
# | `const.sigma_sb`, `const.b_wien` | Stefan–Boltzmann, Wien |
# | `const.m_p`, `const.m_e`, `const.e.si` | proton and electron masses, charge |
# | `const.M_sun`, `const.R_sun`, `const.L_sun` | Sun |
# | `const.M_earth`, `const.R_earth`, `const.M_jup`, `const.R_jup` | Earth and Jupiter |
# | `const.au`, `const.pc` | AU and parsec |
#
# We compute the mass of the Sun from Kepler's third law, and the temperature of the Sun.

# %%
a, P = 1 * u.au, 1 * u.yr
M = 4 * np.pi**2 * a**3 / (const.G * P**2)
print("M =", np.format_float_scientific(M.to(u.kg).value, 2), "kg")
print("M =", round(M.to(u.M_sun).value, 3), "solar masses")

T = (const.L_sun / (4 * np.pi * const.R_sun**2 * const.sigma_sb)) ** 0.25
print("T =", T.to(u.K).round())

# %% [markdown]
# **Seen in:** Q23S3 D2, Q24S1 D3, Q24S3 D1, Q26S1 D1, Q26S1 D3, Q26S2 D2, Q27S1 D2.
#
# ### Logarithms, sines and traps
#
# Under a logarithm and in an exponent there must be a dimensionless number, so the quantity is divided
# by a unit. On the other hand, `np.sin` understands degrees if they carry a unit.

# %%
d = 250 * u.pc
print("distance modulus:", round(5 * np.log10(d / (10 * u.pc)).value, 2))
print("sin 30° =", np.sin(30 * u.deg).round(3), ", without a unit:", round(np.sin(30), 3))

# a ratio keeps "km / pc" until it is reduced
ratio = (1000 * u.km) / (1 * u.pc)
print(ratio, "→", np.format_float_scientific(ratio.decompose().value, 2))

# %% [markdown]
# ### Parallax, wavelength, small angles
#
# Parallax and distance, wavelength and frequency have different dimensions, so a plain `.to()`
# will not work, and the conversion formula has to be given with `equivalencies=...`.

# %%
print((5 * u.mas).to(u.pc, equivalencies=u.parallax()).round(1))
print((21.106 * u.cm).to(u.MHz, equivalencies=u.spectral()).round(1))
print((6563 * u.AA).to(u.eV, equivalencies=u.spectral()).round(2))

# small angle: size = distance * angle in radians
size = 8 * u.kpc * (1 * u.arcsec).to(u.rad).value
print("1″ at 8 kpc:", size.to(u.au).round())

# tangential velocity from proper motion
mu, d = 10 * u.mas / u.yr, 500 * u.pc
print("v_t =", (mu * d).to(u.km / u.s, equivalencies=u.dimensionless_angles()).round(1))

# %% [markdown]
# The last one is the same formula $v_t = 4.74\,\mu\,d$, with $\mu$ in ″/yr and $d$ in pc.

# %% [markdown]
# ## Coordinates: SkyCoord
#
# ### Setting coordinates
#
# The system is set with `frame`; without it you get `icrs`, that is, ordinary equatorial coordinates (J2000).

# %%
# three ways to set the same point
c = SkyCoord(ra=10.625 * u.deg, dec=41.2 * u.deg)
c = SkyCoord("00h42m30s", "+41d12m00s")
c = SkyCoord("00 42 30", "+41 12 00", unit=(u.hourangle, u.deg))

print(c.ra.deg.round(3), c.dec.deg.round(3))
print(c.ra.hour.round(4))            # right ascension in hours
print(c.to_string("hmsdms"))

# %% [markdown]
# Table columns are passed whole:
# `SkyCoord(df["RA"].values * u.deg, df["Dec"].values * u.deg)`, and strings like `08 51 23.0`
# with `df["RA"].tolist()` and `unit=(u.hourangle, u.deg)`.
#
# **Common mistake.** Right ascension in hours read as degrees. If every value in the column is below 24,
# it is almost certainly hours.
#
# **Seen in:** Q23S2 D4, Q24S2 D1, Q24S3 D1, Q26S3 D2.
#
# ### Converting to another system
#
# `.transform_to("name")`, and for galactic coordinates there is the shortcut `.galactic`.
#
# | System | Name | How to get the coordinates |
# |---|---|---|
# | equatorial J2000 | `"icrs"`, `"fk5"` | `.ra`, `.dec` |
# | equatorial for another epoch | `FK5(equinox="J2025")` | `.ra`, `.dec` |
# | galactic | `"galactic"` | `.l`, `.b` |
# | ecliptic | `"geocentrictrueecliptic"` | `.lon`, `.lat` |
# | supergalactic | `"supergalactic"` | `.sgl`, `.sgb` |
# | from the Galactic center, needs distance | `"galactocentric"` | `.x`, `.y`, `.z` |
# | horizontal | `AltAz(...)`, see the card below | `.alt`, `.az` |

# %%
c = SkyCoord("00h42m30s", "+41d12m00s")
print("l, b =", c.galactic.l.deg.round(2), c.galactic.b.deg.round(2))

ecl = c.transform_to("geocentrictrueecliptic")
print("λ, β =", ecl.lon.deg.round(2), ecl.lat.deg.round(2))

# the other way round: from galactic to equatorial
center = SkyCoord(l=0 * u.deg, b=0 * u.deg, frame="galactic")
print("Galactic center:", center.icrs.to_string("hmsdms", precision=0))

# %% [markdown]
# **Seen in:** Q23S1 D13, Q23S2 D4, Q24S3 D1.
#
# ### Precession
#
# `icrs` and `fk5` are coordinates for J2000. To get coordinates for a given date,
# specify the equinox.

# %%
polaris = SkyCoord("02h31m49s", "+89d15m51s")
now = polaris.transform_to(FK5(equinox="J2025"))
print("declination of Polaris:")
print("J2000:", polaris.dec.deg.round(3), ", J2025:", now.dec.deg.round(3))

# %% [markdown]
# **Seen in:** Q23S2 D2.
#
# ### Horizontal coordinates
#
# You need a place, `EarthLocation`, and a time, `Time`. The azimuth in astropy is **geographic**, from north
# through east, and it differs by 180° from the astronomical azimuth (from south through west).
#
# Time is given as universal time, UTC; Moscow time is 3 hours ahead: 21:00 in Moscow is 18:00 UTC.

# %%
place = EarthLocation(lat=55.7 * u.deg, lon=37.6 * u.deg, height=150 * u.m)
time = Time("2024-03-20 18:00:00")                    # UTC, not local time
horizon = AltAz(obstime=time, location=place)

# equatorial -> horizontal
sirius = SkyCoord("06h45m09s", "-16d42m58s")
s = sirius.transform_to(horizon)
print("Sirius: h =", s.alt.deg.round(1), ", A =", s.az.deg.round(1))

# horizontal -> equatorial
obs = SkyCoord(alt=40 * u.deg, az=120 * u.deg, frame=horizon)
print(obs.icrs.to_string("hmsdms", precision=0))

# %% [markdown]
# **Seen in:** Q25S1 D2 (there whole columns are passed as `lat`, `lon` and the time).
#
# ### Angle and distance between objects

# %%
a = SkyCoord(ra=10 * u.deg, dec=9 * u.deg, distance=10 * u.pc)
b = SkyCoord(ra=11 * u.deg, dec=10 * u.deg, distance=11.5 * u.pc)

sep = a.separation(b)
print("angle:", sep.deg.round(3), "° =", sep.arcmin.round(1), "′")
print("in space:", a.separation_3d(b).round(2))

# distance from every star to the cluster centre, then keep the near ones
stars = SkyCoord([10.1, 10.9, 14] * u.deg, [9.2, 9.8, 9] * u.deg)
near = stars.separation(a) < 1.5 * u.deg
print(near)

# %% [markdown]
# **Seen in:** Q23S1 D13, Q24S2 D1.
#
# ### Cartesian coordinates
#
# When the distance is known, $x, y, z$ can be taken straight from `SkyCoord`.

# %%
star = SkyCoord(l=90 * u.deg, b=0 * u.deg, distance=2 * u.kpc, frame="galactic")
xyz = star.cartesian.xyz                      # the Sun is at the origin
print("from the Sun:", xyz.round(2))

g = star.transform_to("galactocentric")       # the Galactic centre is at the origin
print("from the Galactic center: R =", np.hypot(g.x, g.y).to(u.kpc).round(2))

# and back: from x, y, z to angles
p = SkyCoord(x=1, y=2, z=3, unit="kpc", representation_type="cartesian").spherical
print("α, δ =", p.lon.deg.round(1), p.lat.deg.round(1), ", d =", p.distance.round(2))

# %% [markdown]
# ### Where the Sun is

# %%
dec = get_sun(Time("2025-01-01") + np.arange(365) * u.day).dec.deg
print("declination of the Sun over the year: from", dec.min().round(2), "to", dec.max().round(2))

# %% [markdown]
# **Seen in:** Q25S2 D3.

# %% [markdown]
# ## Time: Time
#
# ### Converting dates
#
# | Notation | Format |
# |---|---|
# | `2024-03-20 12:00:00` | `"iso"`, detected automatically |
# | Julian date 2460390.0 | `"jd"` |
# | modified Julian date 60389.5 | `"mjd"`, that is JD − 2400000.5 |
# | 2024.22 | `"decimalyear"` |

# %%
t = Time("2024-03-20 12:00:00")
print(t.jd, t.mjd, round(t.decimalyear, 3))

print(Time(59941.27, format="mjd").iso)
print(Time(2016.0, format="decimalyear").iso[:10])     # the date only

# dates can be subtracted and shifted
dt = Time("2024-12-21") - Time("2024-03-20")
print(dt.to(u.day), "|", (t + 10.5 * u.day).iso)

# %% [markdown]
# A column of dates: `Time(df["date"].tolist())` or `Time(df["MJD"].values, format="mjd")`.
#
# **Seen in:** Q23S2 D2, Q23S2 D4, Q25S1 D2, Q25S2 D2, Q26S2 D1, Q26S3 D3.
#
# ### Sidereal time

# %%
t = Time("2024-03-20 12:00:00")
print("at Greenwich:", t.sidereal_time("mean", "greenwich").to_string(precision=0))

lst = t.sidereal_time("mean", longitude=37.6 * u.deg)
print("in Moscow:", lst.to_string(precision=0))

# hour angle of a star
sirius = SkyCoord("06h45m09s", "-16d42m58s")
ha = (lst - sirius.ra).wrap_at(180 * u.deg)
print("hour angle of Sirius:", ha.hour.round(2), "h")

# %% [markdown]
# **Seen in:** Q23S2 D2, Q26S3 D3.

# %% [markdown]
# ## Fitting: least squares and curve_fit
#
# ### Line and polynomial
#
# `np.polyfit(x, y, n)` returns the coefficients starting from the highest power.

# %%
np.random.seed(3)
x = np.linspace(0, 10, 20)
y = 2.5 * x + 1 + np.random.normal(0, 1, 20)

(k, b), cov = np.polyfit(x, y, 1, cov=True)
dk, db = np.sqrt(np.diag(cov))
print("k =", round(k, 2), "±", round(dk, 2), ", b =", round(b, 2), "±", round(db, 2))

# value of the fitted polynomial at any point
print("y(12) =", round(np.polyval([k, b], 12), 1))

# %% [markdown]
# A power law $y = C x^n$ becomes a straight line in logarithms: fit `np.log10(y)`
# against `np.log10(x)`, and the slope equals $n$.
#
# If the line must pass through zero, $y = kx$ (Hubble's law), the least-squares formula is enough:
# `k = np.sum(x * y) / np.sum(x**2)`.
#
# **Seen in:** Q23S2 D4, Q24S3 D1, Q24S3 D3, Q26S1 D3, Q27S1 D3.
#
# ### curve_fit: any formula
#
# 1. Write a function: `x` first, then the parameters.
# 2. Give an initial guess `p0`, estimated from the plot.
# 3. Get the parameters `popt` and the covariance matrix `pcov`; the uncertainties are the square roots of its diagonal.

# %%
def f(t, A, P, phi, v0):
    return A * np.sin(2 * np.pi * t / P + phi) + v0


# noisy radial velocities
t = np.sort(np.random.uniform(0, 30, 40))
v = f(t, 12, 8, 1, 5) + np.random.normal(0, 1.5, 40)

popt, pcov = curve_fit(f, t, v, p0=[10, 8.3, 0, 0])
A, P, phi, v0 = popt
dA, dP, dphi, dv0 = np.sqrt(np.diag(pcov))
print("P =", round(P, 2), "±", round(dP, 2), "d")
print("A =", round(A, 1), "±", round(dA, 1), "km/s")

tt = np.linspace(0, 30, 500)
plt.figure(figsize=(8, 3))
plt.plot(t, v, "o", ms=4, label="data")
plt.plot(tt, f(tt, *popt), "r", label="fit")      # *popt puts all parameters
plt.xlabel("$t$, d")
plt.ylabel("$V_r$, km/s")
plt.legend()
plt.show()

# %% [markdown]
# **Seen in:** 19 of the 41 problems, for example Q23S1 D11, Q24S1 D1, Q24S1 D2, Q25S1 D2, Q26S3 D1.
#
# ### If curve_fit does not converge
#
# *Continued from the card "curve_fit: any formula".*
#
# - It is almost always `p0`. For a sine wave the period matters most: find it first
#   with Lomb–Scargle, then refine it.
# - Check the guess by eye by plotting `f(tt, *p0)` over the points.
# - Bring the numbers to sensible scales: fit a mass in solar masses instead of $2\cdot10^{30}$ kg,
#   and use time since the first point, `t - t.min()`, instead of JD.
# - You can set bounds: `bounds=([0, 5, -7, -50], [50, 12, 7, 50])`, all the lower ones first, then all the upper ones.

# %%
bad, _ = curve_fit(f, t, v, p0=[10, 3, 0, 0])      # wrong period
print("p0 with P = 3:  P =", round(bad[1], 2))
limits = ([0, 5, -7, -50], [50, 12, 7, 50])
good, _ = curve_fit(f, t, v, p0=[10, 7, 0, 0], bounds=limits)
print("with bounds:    P =", round(good[1], 2))

# %% [markdown]
# ### Points with uncertainties and χ²
#
# *Continued from the card "curve_fit: any formula".*
#
# Uncertainties are passed in `sigma`, and if they are real ones, in the same units as `y`,
# you also need `absolute_sigma=True`.
#
# The quality of the fit is shown by $\chi^2$ per degree of freedom: about 1 is good, much more than 1 means
# the model does not fit or the uncertainties are underestimated.
#
# $$\chi^2 = \sum\left(\frac{y_i - f(x_i)}{\sigma_i}\right)^2$$

# %%
dv = np.full(40, 1.5)
popt, pcov = curve_fit(f, t, v, p0=[10, 8.3, 0, 0], sigma=dv, absolute_sigma=True)

chi2 = np.sum(((v - f(t, *popt)) / dv) ** 2)
print("χ²/dof =", round(chi2 / (len(t) - len(popt)), 2))

# %% [markdown]
# **Seen in:** Q25S2 D2, Q26S1 D1, Q26S1 D3, Q26S3 D2, Q27S1 D3.
#
# ### Overdetermined linear system
#
# *Continued from the card "curve_fit: any formula".*
#
# If the unknowns enter linearly, no initial guess is needed: build a matrix where each column is the factor
# of one unknown, and `np.linalg.lstsq` gives the least-squares solution at once. We find the amplitude of a sine wave
# with a known period: $v = a\sin\omega t + b\cos\omega t + c$.

# %%
w = 2 * np.pi / 8
M = np.column_stack([np.sin(w * t), np.cos(w * t), np.ones(len(t))])
a, b, c0 = np.linalg.lstsq(M, v, rcond=None)[0]
print("A =", round(np.hypot(a, b), 1), ", v0 =", round(c0, 1))

# %% [markdown]
# **Seen in:** Q27S1 D2.

# %% [markdown]
# ## Minima and equations: scipy.optimize
#
# ### minimize
#
# Used when the model can't be written as $y = f(x)$. We write a function that takes a set of parameters
# and returns one number, a measure of how bad everything is, and `minimize` looks for the parameters where it is smallest.
#
# For example, a circle through points can't be written as $y(x)$, but it is easy to compute how
# far each point is from it.

# %%
fi = np.random.uniform(0, 2 * np.pi, 60)
x = 3 + 5 * np.cos(fi) + np.random.normal(0, 0.2, 60)
y = -1 + 5 * np.sin(fi) + np.random.normal(0, 0.2, 60)


def loss(p):
    x0, y0, R = p
    return np.sum((np.hypot(x - x0, y - y0) - R) ** 2)


res = minimize(loss, [x.mean(), y.mean(), 4])
print("center and radius:", res.x.round(2))
print("sum of squares:", round(res.fun, 2))

# %% [markdown]
# - The answer is in `res.x`, the value at the minimum in `res.fun`.
# - A maximum is found as the minimum of the same function with a minus sign.
# - If it does not converge, `method="Nelder-Mead"` helps: it is slower but less fussy.
#   Bounds are set like this: `bounds=[(0, 10), (None, 5)]`, one pair per parameter.
#
# **Seen in:** Q27S1 D1.
#
# ### Many minima
#
# `minimize` rolls into the nearest pit. When there are many pits, you can first scan a coarse grid
# and start from the best point, or use `differential_evolution`, which needs only the bounds.

# %%
def g(p):
    return (p[0] - 2) ** 2 / 10 + np.sin(5 * p[0])


# way 1: grid, then refine
grid = np.linspace(-5, 5, 1000)
start = grid[np.argmin(g([grid]))]
print("grid + minimize:", minimize(g, [start]).x.round(3))

# way 2: search over the whole range
res = differential_evolution(g, [(-5, 5)], seed=1)
print("differential_evolution:", res.x.round(3))

print("minimize from zero:", minimize(g, [0]).x.round(3), "(wrong minimum)")

# %% [markdown]
# For a scan over two parameters, $\chi^2$ is computed as a table, and the cell with the minimum is found with
# `i, j = np.unravel_index(np.argmin(chi2), chi2.shape)`.
#
# **Seen in:** `differential_evolution` in Q24S3 D3, a grid in Q23S1 D12, Q27S1 D1.
#
# ### Equation in one unknown
#
# Move everything to one side, $f(x) = 0$, and give `brentq` an interval with **opposite signs** of $f$
# at its ends.

# %%
# kepler's equation: E - e sin E = M
e, M = 0.6, np.radians(40)
E = brentq(lambda E: E - e * np.sin(E) - M, 0, 2 * np.pi)
print("E =", round(np.degrees(E), 2), "°")

# true anomaly
nu = 2 * np.arctan(np.sqrt((1 + e) / (1 - e)) * np.tan(E / 2))
print("ν =", round(np.degrees(nu), 2), "°")

# %% [markdown]
# ### Kepler's equation for many moments
#
# For a whole array, iterating $E \leftarrow M + e\sin E$ is simpler: repeat until it stops changing.

# %%
e = 0.6
M = np.radians([10, 40, 120, 300])
E = M.copy()
for _ in range(100):
    E = M + e * np.sin(E)
print(np.degrees(E).round(2))

# %% [markdown]
# **Seen in:** Q23S2 D4.

# %% [markdown]
# ## Integrals and differential equations
#
# ### Integral
#
# - Given a formula: `quad(function, from, to)`. Infinity is `np.inf`.
# - Given tabulated points: `np.trapezoid(y, x)`, with `y` first, then `x`.
# - For a cumulative integral, from the start up to each point: `cumulative_trapezoid`.

# %%
I, err = quad(lambda x: np.exp(-x**2), -np.inf, np.inf)
print("from the formula:", round(I, 4), ", √π =", round(np.sqrt(np.pi), 4))

t = np.linspace(0, 10, 200)
L = np.exp(-t / 3)
print("from the points:", round(np.trapezoid(L, t), 3))

E = cumulative_trapezoid(L, t, initial=0)        # same length as t
print("half of the energy released by t =", round(np.interp(E[-1] / 2, E, t), 2))

# %% [markdown]
# In old numpy versions (before 2.0), write `np.trapz` instead of `np.trapezoid`.
#
# **Seen in:** Q24S3 D2, Q27S1 D3.
#
# ### Distance in cosmology
#
# A typical integral: the comoving distance to a galaxy with redshift $z$ in a flat Universe,
# $d = \dfrac{c}{H_0}\displaystyle\int_0^z \frac{dz'}{\sqrt{\Omega_m(1+z')^3 + \Omega_\Lambda}}$.

# %%
H0, Om, OL, z = 70, 0.3, 0.7, 1.0
I = quad(lambda z: 1 / np.sqrt(Om * (1 + z) ** 3 + OL), 0, z)[0]
d = 299792 / H0 * I
print("comoving:", round(d), "Mpc, luminosity distance:", round(d * (1 + z)), "Mpc")

# %% [markdown]
# ### Orbital motion: solve_ivp
#
# A second-order equation is written as a first-order system: the state is `s = [x, y, vx, vy]`,
# and the function returns its derivatives `[vx, vy, ax, ay]`.
#
# In AU, years and solar masses, $GM = 4\pi^2$.

# %%
GM = 4 * np.pi**2


def rhs(t, s):
    x, y, vx, vy = s
    r3 = np.hypot(x, y) ** 3
    return [vx, vy, -GM * x / r3, -GM * y / r3]


s0 = [1, 0, 0, 1.2 * 2 * np.pi]          # 1.2 of the circular velocity
sol = solve_ivp(rhs, (0, 3), s0, t_eval=np.linspace(0, 3, 600), rtol=1e-9, atol=1e-9)
x, y = sol.y[0], sol.y[1]

plt.figure(figsize=(5, 3.5))
plt.plot(x, y)
plt.plot(0, 0, "*", color="orange", ms=12)
plt.gca().set_aspect("equal")
plt.xlabel("$x$, AU")
plt.ylabel("$y$, AU")
plt.show()

print("aphelion:", round(np.hypot(x, y).max(), 3), "AU")

# %% [markdown]
# **Common mistake.** Without `rtol=1e-9, atol=1e-9` the default accuracy is low: for this orbit the energy
# drifts by 5 % over 10 years. A convenient check is to watch the total energy, which must be conserved.
#
# **Seen in:** Q24S1 D3.

# %% [markdown]
# ## Orbit from elements
#
# ### Position on the orbit
#
# From the elements $a, e, i, \Omega, \omega$ and the true anomaly $\nu$, where $u = \omega + \nu$:
#
# $$r = \frac{a(1-e^2)}{1+e\cos\nu},\qquad
# \begin{aligned}
# x &= r(\cos\Omega\cos u - \sin\Omega\sin u\cos i)\\
# y &= r(\sin\Omega\cos u + \cos\Omega\sin u\cos i)\\
# z &= r\sin u\sin i
# \end{aligned}$$

# %%
def xyz(a, e, i, Om, w, nu):
    i, Om, w = np.radians([i, Om, w])
    r = a * (1 - e**2) / (1 + e * np.cos(nu))
    u_ = w + nu
    x = r * (np.cos(Om) * np.cos(u_) - np.sin(Om) * np.sin(u_) * np.cos(i))
    y = r * (np.sin(Om) * np.cos(u_) + np.cos(Om) * np.sin(u_) * np.cos(i))
    z = r * np.sin(u_) * np.sin(i)
    return np.array([x, y, z])


nu = np.linspace(0, 2 * np.pi, 400)
halley = xyz(17.83, 0.967, 162.3, 58.4, 111.3, nu)
r = np.linalg.norm(halley, axis=0)
print("Halley's comet: q =", round(r.min(), 2), "AU, Q =", round(r.max(), 1), "AU")

# %% [markdown]
# **Seen in:** Q25S3 D1, Q27S1 D1.

# %% [markdown]
# ## Finding a period
#
# ### Lomb–Scargle periodogram
#
# This is the analog of the Fourier transform for data taken at uneven time intervals. At each
# trial frequency a sine wave is fitted to the points; the better it fits, the higher the peak.

# %%
np.random.seed(2)
t = np.sort(np.random.uniform(0, 200, 80))
m = 12 + 0.4 * np.sin(2 * np.pi * t / 5.37) + np.random.normal(0, 0.1, 80)

freq = np.linspace(1 / 50, 1, 20000)           # periods from 1 to 50 days
power = LombScargle(t, m).power(freq)
P = 1 / freq[np.argmax(power)]
print("P =", round(P, 3), "d")

plt.figure(figsize=(8, 3))
plt.plot(1 / freq, power, lw=1)
plt.xscale("log")
plt.xlabel("$P$, d")
plt.ylabel("power")
plt.show()

# %% [markdown]
# - The frequency limits are set by hand: from $1/P_{\max}$ to $1/P_{\min}$.
# - The grid must be fine, with a frequency step about 10 times smaller than $1/T$, where $T$ is the length of the series,
#   otherwise the peak can be missed.
# - Uncertainties of the points are passed as the third argument: `LombScargle(t, m, dm)`.
# - Eclipsing binaries have two brightness minima per orbit, so the true period is often **twice**
#   the one found.
#
# ### Phase folding
#
# *Continued from the card "Lomb–Scargle periodogram".*
#
# A check of the period found: fold all the points into one period. If the period is right, you get
# a clean curve.

# %%
phase = (t / P) % 1

plt.figure(figsize=(8, 3))
plt.plot(phase, m, "o", ms=4)
plt.plot(phase + 1, m, "o", ms=4, color="C0")    # second cycle for clarity
plt.gca().invert_yaxis()                          # bright is up
plt.xlabel("phase")
plt.ylabel("$m$")
plt.show()

# %% [markdown]
# **Seen in:** Q24S1 D1, Q25S1 D2, Q26S1 D1.
#
# ### If the curve is not a sine wave
#
# *Continued from the card "Lomb–Scargle periodogram".*
#
# For narrow eclipses the Lafler–Kinman method works better: for each period, sort the points by phase
# and add up the squared jumps between neighbors. For the right period the sum is **smallest**.

# %%
periods = np.linspace(2, 10, 8000)
S = []
for p in periods:
    ms = m[np.argsort((t / p) % 1)]
    S.append(np.sum(np.diff(ms) ** 2))
print("P =", round(periods[np.argmin(S)], 2), "d")

# %% [markdown]
# ## Statistics
#
# ### Mean and its uncertainty
#
# The scatter of the points is `std`. The uncertainty of the mean is $\sqrt N$ times smaller. If the points have different
# uncertainties, take the mean with weights $1/\sigma^2$.

# %%
v = np.array([21.3, 20.1, 22.4, 20.9, 21.8])
dv = np.array([0.3, 0.8, 0.5, 0.3, 0.6])

print("mean:", round(v.mean(), 2), "±", round(v.std(ddof=1) / np.sqrt(len(v)), 2))

w = 1 / dv**2
vw = np.average(v, weights=w)
print("weighted:", round(vw, 2), "±", round(1 / np.sqrt(w.sum()), 2))

# %% [markdown]
# **Seen in:** Q25S3 D3 (the weights are galaxy masses), Q26S1 D1.
#
# ### Outliers
#
# The median hardly notices outliers, but the mean does. `sigma_clipped_stats` drops points
# beyond $3\sigma$ itself and returns the mean, median and scatter of the rest.

# %%
x = np.append(np.random.normal(100, 5, 300), [400, 900, 1500])
print("mean:", round(x.mean(), 1), ", median:", round(np.median(x), 1))

mean, med, std = sigma_clipped_stats(x, sigma=3)
print("without outliers:", round(mean, 1), "±", round(std, 1))

# keep only good points
good = np.abs(x - med) < 3 * std
print("dropped:", (~good).sum())

# %% [markdown]
# **Seen in:** Q24S2 D2.
#
# ### Is there a relation: correlation
#
# - `np.corrcoef` (Pearson): how well the points lie on a **straight line**.
# - `spearmanr`: whether one grows together with the other, even if not along a line.
#
# Near $\pm1$ there is a relation, near 0 there is none. A small `p` (below 0.05) means that such a value
# is unlikely to arise by chance.

# %%
x = np.linspace(0, 5, 50)
y = np.exp(x) + np.random.normal(0, 3, 50)

print("Pearson:", round(np.corrcoef(x, y)[0, 1], 2))
rs, p = spearmanr(x, y)
print("Spearman:", round(rs, 2), ", p =", np.format_float_scientific(p, 1))

# %% [markdown]
# **Seen in:** Q23S1 D11, Q23S3 D1, Q24S1 D2, Q26S2 D2, Q26S2 D3, Q27S1 D1.
#
# ### Histogram and a smooth distribution curve

# %%
v = np.append(np.random.normal(-40, 10, 300), np.random.normal(20, 15, 200))

n, edges = np.histogram(v, bins=30)
mid = (edges[1:] + edges[:-1]) / 2             # bin centres, to fit a curve
print("fullest bin near", round(mid[np.argmax(n)]), "km/s")

xx = np.linspace(-80, 80, 300)
plt.figure(figsize=(8, 3))
plt.hist(v, bins=30, density=True, alpha=0.5, label="histogram")
plt.plot(xx, gaussian_kde(v)(xx), "r", label="gaussian_kde")
plt.xlabel("$V_r$, km/s")
plt.ylabel("density")
plt.legend()
plt.show()

# %% [markdown]
# `density=True` makes the area under the histogram equal to 1; otherwise the curve can't be compared with it.
#
# **Seen in:** Q23S1 D14, Q24S2 D1, Q25S3 D3, Q26S1 D2, Q26S3 D2.

# %% [markdown]
# ## Smoothing, peaks and neighbors
#
# ### Smoothing a noisy series
#
# `savgol_filter(y, window, degree)` fits a polynomial through each window. The window is an **odd** number of points.

# %%
np.random.seed(4)
x = np.linspace(0, 10, 300)
y = np.exp(-(x - 3) ** 2) + 0.6 * np.exp(-3 * (x - 7) ** 2)
y += np.random.normal(0, 0.06, 300)
ys = savgol_filter(y, 31, 3)

# peaks of the smoothed curve higher than 0.3
peaks, _ = find_peaks(ys, height=0.3, distance=30)
print("peaks:", x[peaks].round(2))

plt.figure(figsize=(8, 3))
plt.plot(x, y, ".", ms=3, color="gray", label="data")
plt.plot(x, ys, label="savgol_filter")
plt.plot(x[peaks], ys[peaks], "rv", label="find_peaks")
plt.legend()
plt.show()

# %% [markdown]
# Minima are found the same way, only in `-ys`.
#
# **Seen in:** Q25S3 D3.
#
# ### Nearest neighbors
#
# `cKDTree` quickly finds the `k` nearest points. The first neighbor is **the point itself**, at distance 0,
# so for five neighbors use `k=6`.

# %%
pts = np.random.uniform(0, 10, (500, 2))
dist, idx = cKDTree(pts).query(pts, k=6)

r5 = dist[:, 5]                             # distance to the 5th neighbour
dens = 5 / (np.pi * r5**2)                  # local surface density
print("typical density:", round(np.median(dens), 1), ", true:", 500 / 100)

# %% [markdown]
# **Seen in:** Q25S3 D3.

# %% [markdown]
# ## Images and FITS
#
# ### Opening and showing
#
# - FITS: `img = fits.getdata("a.fits")`, the header with `fits.getheader("a.fits")`.
# - JPG, PNG: `img = plt.imread("a.jpg")` gives three layers: red, green and blue.
#   Grayscale version: `img.mean(axis=2)`.
#
# An element is taken as `img[y, x]`: **row first, then column**. Cutting out a piece: `img[y1:y2, x1:x2]`.
#
# Stars are invisible until the contrast is set, and percentiles in `vmin` and `vmax` are usually enough for that.

# %%
np.random.seed(5)
yy, xx = np.mgrid[0:80, 0:120]
img = np.random.normal(200, 10, (80, 120))                       # sky background
for x0, y0, F in [(30, 25, 9000), (85, 50, 4000), (60, 65, 1500)]:
    img += F / (2 * np.pi * 4) * np.exp(-((xx - x0) ** 2 + (yy - y0) ** 2) / 8)

plt.figure(figsize=(6, 3.6))
v1, v2 = np.percentile(img, [5, 99.5])
plt.imshow(img, cmap="gray", origin="lower", vmin=v1, vmax=v2)
plt.colorbar(label="counts")
plt.xlabel("$x$, px")
plt.ylabel("$y$, px")
plt.show()

# %% [markdown]
# **Seen in:** Q23S2 D2, Q23S2 D3, Q24S2 D2, Q24S2 D3, Q25S2 D2.
#
# ### Finding stars and measuring brightness
#
# *Continued from the card "Opening and showing".*
#
# 1. Background and noise: `sigma_clipped_stats`.
# 2. Blur the frame slightly so that noise does not break faint stars into pieces. Everything brighter than the background
#    by $5\sigma$ is a star, and `ndi.label` numbers the separate spots.
# 3. The center of a spot: `ndi.center_of_mass`.
# 4. The flux is the sum inside a circle **minus the background**. The magnitude comes from a star of known brightness:
#    $m = m_0 - 2.5\lg(F/F_0)$.

# %%
_, bg, noise = sigma_clipped_stats(img)
smooth = ndi.gaussian_filter(img, 1)
lab, n = ndi.label(smooth > bg + 5 * noise)
centers = ndi.center_of_mass(img - bg, lab, range(1, n + 1))

flux = []
for y0, x0 in centers:
    ap = np.hypot(xx - x0, yy - y0) < 8              # circular aperture
    flux.append((img[ap] - bg).sum())
flux = np.array(flux)

m = 10 - 2.5 * np.log10(flux / flux[0])              # the first star has m = 10
for (y0, x0), mi in zip(centers, m):
    print("x =", round(x0, 1), " y =", round(y0, 1), " m =", round(mi, 2))

# %% [markdown]
# **Seen in:** Q23S2 D3, Q24S2 D2.

# %% [markdown]
# ## Spectra
#
# ### Blackbody
#
# Planck's formula in SI; wavelength in meters.
#
# $$B_\lambda = \frac{2hc^2}{\lambda^5}\,\frac{1}{e^{hc/\lambda kT} - 1}$$

# %%
h, c_, k = const.h.value, const.c.value, const.k_B.value


def planck(lam, T):
    return 2 * h * c_**2 / lam**5 / (np.exp(h * c_ / (lam * k * T)) - 1)


lam = np.linspace(100, 2500, 1000) * 1e-9
plt.figure(figsize=(8, 3))
for T in [4000, 5800, 7000]:
    B = planck(lam, T)
    plt.plot(lam * 1e9, B / 1e13, label=f"{T} K")
    peak = lam[np.argmax(B)] * 1e9
    print(T, "K: peak at", round(peak), "nm, Wien's law gives", round(2.898e6 / T), "nm")
plt.xlabel(r"$\lambda$, nm")
plt.ylabel(r"$B_\lambda$, $10^{13}$ SI")
plt.legend()
plt.show()

# %% [markdown]
# astropy also has a ready-made one: `from astropy.modeling.models import BlackBody`, `BlackBody(5800 * u.K)(500 * u.nm)`.
# But it computes **per unit frequency**, $B_\nu$, and its peak is in a different place.
#
# ### Magnitude through a filter
#
# *Continued from the card "Blackbody".*
#
# The flux in a band is the integral of the spectrum multiplied by the transmission curve. A color index is the difference
# of two bands, with the zero point set by a star of known color, usually Vega.

# %%
def band(T, lam0, width):
    S = np.exp(-((lam - lam0) ** 2) / (2 * width**2))          # toy passband
    return -2.5 * np.log10(np.trapezoid(planck(lam, T) * S, lam))


def BV(T):
    return band(T, 440e-9, 40e-9) - band(T, 550e-9, 40e-9)


zero = BV(10000)                                               # Vega has B - V = 0
print("B − V for 5800 K:", round(BV(5800) - zero, 2))

# %% [markdown]
# The transmission curves here are made up, so the number is approximate too: the Sun has $B - V \approx 0.65$.
# In a round, take the real curves from the file and put them on your grid with `np.interp`.
#
# **Seen in:** Q25S1 D3.
#
# ### Spectral line
#
# We fit a Gaussian: its center gives the radial velocity, and its width the velocity dispersion.
#
# $$v = c\,\frac{\lambda - \lambda_0}{\lambda_0}$$

# %%
def gauss(x, A, x0, s, c):
    return c - A * np.exp(-((x - x0) ** 2) / (2 * s**2))


np.random.seed(6)
wl = np.linspace(6540, 6590, 250)
sp = gauss(wl, 0.6, 6565.0, 1.5, 1) + np.random.normal(0, 0.02, 250)

popt, pcov = curve_fit(gauss, wl, sp, p0=[0.5, wl[np.argmin(sp)], 2, 1])
A, x0, s, c0 = popt
dx0 = np.sqrt(pcov[1, 1])
v, dv = 299792 * (x0 - 6562.8) / 6562.8, 299792 * dx0 / 6562.8
print("v =", round(v), "±", round(dv), "km/s")

EW = np.trapezoid(1 - sp / c0, wl)                  # equivalent width
print("equivalent width:", round(EW, 2), "Å, FWHM:", round(2.355 * abs(s), 2), "Å")

# %% [markdown]
# **Seen in:** Q26S1 D3.

# %% [markdown]
# ## Plots: matplotlib
#
# ### Basics
#
# | Task | How |
# |---|---|
# | line, points | `plt.plot(x, y)`, `plt.plot(x, y, "o", ms=3)` |
# | points colored or sized by value | `plt.scatter(x, y, c=z, s=5)`, then `plt.colorbar(label="z")` |
# | points with error bars | `plt.errorbar(x, y, yerr=dy, fmt="o", ms=3)` |
# | histogram | `plt.hist(x, bins=30)` |
# | vertical, horizontal line | `plt.axvline(x0, ls="--")`, `plt.axhline(y0)` |
# | logarithmic axis | `plt.xscale("log")`, `plt.yscale("log")` |
# | flip an axis | `plt.gca().invert_yaxis()` |
# | equal scale on both axes | `plt.gca().set_aspect("equal")` |
# | limits | `plt.xlim(0, 10)`, `plt.ylim(-1, 1)` |
# | formula in a label | `plt.xlabel(r"$\alpha$, °")`, the `r` before the quotes is required |
# | save | `plt.savefig("a.png", dpi=200)` before `plt.show()` |
#
# Label the axes with units right away so you don't forget at the end.
#
# ### Hertzsprung–Russell diagram
#
# The magnitude axis is always **flipped**: bright stars at the top.

# %%
np.random.seed(7)
bp = np.random.uniform(0, 2.5, 600)
G = 1 + 4 * bp + np.random.normal(0, 0.3, 600)            # toy main sequence

plt.figure(figsize=(5, 4))
plt.scatter(bp, G, c=bp, cmap="RdYlBu_r", s=6)
plt.colorbar(label="$G_{BP} - G_{RP}$")
plt.gca().invert_yaxis()
plt.xlabel("$G_{BP} - G_{RP}$")
plt.ylabel("$M_G$")
plt.show()

# %% [markdown]
# **Seen in:** Q23S2 D1, Q24S2 D1, Q25S1 D3, Q26S3 D2.
#
# ### Several plots side by side
#
# `ax` has the same commands, but with the prefix `set_`: `ax.set_xlabel`, `ax.set_xlim`, `ax.set_title`.

# %%
x = np.linspace(1, 100, 30)
y = 5 * x**-1.5
dy = 0.2 * y

fig, ax = plt.subplots(1, 2, figsize=(9, 3.2))
ax[0].errorbar(x, y, yerr=dy, fmt="o", ms=3)
ax[0].set_title("linear axes")
ax[1].errorbar(x, y, yerr=dy, fmt="o", ms=3)
ax[1].set_xscale("log")
ax[1].set_yscale("log")
ax[1].set_title("logarithmic")
for a in ax:
    a.set_xlabel("$x$")
    a.set_ylabel("$y$")
plt.tight_layout()
plt.show()

# %% [markdown]
# A power law on logarithmic axes is a straight line, and its slope equals the power-law index.
#
# **Seen in:** Q24S1 D2, Q24S3 D1, Q26S2 D2, Q26S3 D2, Q27S1 D3.
