# %% [markdown]
# # Q23S2 · D4. What spring is like on Mars
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2023/Q23S2D.pdf) · data: `ephemeris.dat`
#
# We have an ephemeris of Mars for 2023–2028: $\alpha$, $\delta$, magnitude, distances to the Earth $d$
# and to the Sun $r$. Find the Keplerian elements of the orbit of Mars on September 1, 2023 and check
# whether the illuminance from Mars is proportional to its phase.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.optimize import curve_fit
from astropy.time import Time
from astropy.coordinates import SkyCoord
import astropy.units as u

DATA = ""  # folder with the task files

# %%
df = pd.read_csv(DATA + "ephemeris.dat", sep="\t")
t = Time(list(pd.to_datetime(df["Date"], format="%Y-%b-%d").dt.strftime("%Y-%m-%d"))).jd
r, dist, mag = df["r"].values, df["d"].values, df["Mag"].values
df.head()

# %% [markdown]
# ## a) Keplerian elements
#
# The semimajor axis $a$, eccentricity $e$, period $P$ and mean anomaly $M_0$ at
# $t_0$ = September 1, 2023 come from a fit to $r(t)$:
#
# $$r = a(1 - e\cos E), \qquad E - e\sin E = M = M_0 + \frac{2\pi(t - t_0)}{P}.$$
#
# We solve Kepler's equation by iterating $E \leftarrow M + e\sin E$.

# %%
t0 = Time("2023-09-01").jd

def kepler_E(M, e):
    E = M
    for _ in range(50):
        E = M + e * np.sin(E)
    return E

def r_model(t, a, e, M0, P):
    return a * (1 - e * np.cos(kepler_E(M0 + 2 * np.pi * (t - t0) / P, e)))

# start: a and e from the min and max r
p0 = [(r.max() + r.min()) / 2, (r.max() - r.min()) / (r.max() + r.min()), 4, 687]
popt, pcov = curve_fit(r_model, t, r, p0=p0)
a, e, M0, P = popt
M0 = M0 % (2 * np.pi)
print("a =", round(a, 5), "AU,  e =", round(e, 5))
print("P =", round(P, 2), "d,  M0 =", round(np.degrees(M0), 1), "°")

# %% [markdown]
# The other elements need heliocentric coordinates $X, Y, Z$. We build the geocentric vector of Mars
# from $\alpha$, $\delta$, $d$, rotate it to the ecliptic frame by $\varepsilon = 23.44°$
# and add the vector from the Sun to the Earth. The Earth's orbit is a circle of radius 1 AU. At the equinox
# the heliocentric longitude of the Earth is 180°, so $L_\oplus = 180° + 360°\,(t - t_{eq})/365.2422$.

# %%
c = SkyCoord(df["RA"], df["Dec"], unit=(u.hourangle, u.deg))
ra, dec = c.ra.rad, c.dec.rad
eps = np.radians(23.44)
xq, yq, zq = np.cos(dec) * np.cos(ra), np.cos(dec) * np.sin(ra), np.sin(dec)
t_eq = Time("2023-03-20 21:25").jd
LE = np.pi + 2 * np.pi * (t - t_eq) / 365.2422
# heliocentric ecliptic coordinates of Mars, au
X = dist * xq + np.cos(LE)
Y = dist * (yq * np.cos(eps) + zq * np.sin(eps)) + np.sin(LE)
Z = dist * (-yq * np.sin(eps) + zq * np.cos(eps))

# %% [markdown]
# The orbital plane passes through the Sun. We fit its inclination $i$ and longitude of the node $\Omega$:
#
# $$Z = \tan i\,(Y\cos\Omega - X\sin\Omega).$$

# %%
def plane(xy, i, Om):
    return np.tan(i) * (xy[1] * np.cos(Om) - xy[0] * np.sin(Om))

pp, pc = curve_fit(plane, [X, Y], Z, p0=[0.03, 0.9])
inc, Om = pp
print("i =", round(np.degrees(inc), 2), "°,  Omega =", round(np.degrees(Om) % 360, 1), "°")

# %% [markdown]
# The inclination is small, so the angle from the node to Mars is $u \approx \lambda - \Omega$, where $\lambda$
# is the heliocentric longitude. The true anomaly $\nu$ comes
# from $\tan\frac{\nu}{2} = \sqrt{\frac{1+e}{1-e}}\tan\frac{E}{2}$. We average the argument of perihelion
# $\omega = \lambda - \Omega - \nu$ over all points.

# %%
lam = np.arctan2(Y, X)
E_t = kepler_E(M0 + 2 * np.pi * (t - t0) / P, e)
nu = 2 * np.arctan(np.sqrt((1 + e) / (1 - e)) * np.tan(E_t / 2))
w = np.degrees(lam - Om - nu) % 360
print("omega =", round(np.mean(w), 1), "°, scatter over points", round(np.std(w), 1), "°")

# %% [markdown]
# The scatter of $\omega$, about 1°, comes from the circular orbit of the Earth, so $\Omega$ and $\omega$ are good to about 0.5°.
#
# ## b) Is the illuminance proportional to the phase?
#
# The phase angle $\psi$ (Sun–Mars–Earth) comes from the triangle with sides $r$, $d$ and 1 AU,
# $\cos\psi = \dfrac{r^2 + d^2 - 1}{2rd}$. The phase is $k = (1 + \cos\psi)/2$.
#
# We remove the effect of the distances: $m_0 = m - 5\lg(rd)$. If the illuminance is proportional
# to the phase, then $m_0 = \text{const} - 2.5\lg k$.

# %%
cos_psi = (r**2 + dist**2 - 1) / (2 * r * dist)
psi = np.degrees(np.arccos(cos_psi))
k = (1 + cos_psi) / 2
m0 = mag - 5 * np.log10(r * dist)

# straight line m0 = A + B psi
pl = np.polyfit(psi, m0, 1)
const = np.mean(m0 + 2.5 * np.log10(k))

pg = np.linspace(0, 45, 100)
plt.figure(figsize=(8, 4))
plt.plot(psi, m0, ".", label="ephemeris")
plt.plot(pg, np.polyval(pl, pg), "r", label="straight line")
plt.plot(pg, const - 2.5 * np.log10((1 + np.cos(np.radians(pg))) / 2), "k--", label="brightness $\\propto$ phase")
plt.gca().invert_yaxis()
plt.xlabel("phase angle $\\psi$, °")
plt.ylabel("$m - 5\\lg(rd)$, mag")
plt.legend()
plt.show()
print("m0 =", round(pl[1], 2), "+", round(pl[0], 4), "* psi")
print("at psi = 40°: phase k =", round((1 + np.cos(np.radians(40))) / 2, 2),
      ", brightness from data x", round(10 ** (-0.4 * pl[0] * 40), 2))

# %% [markdown]
# The illuminance falls much faster than the phase. Mars does not shine like a uniformly bright disk:
# we see the lit part more and more obliquely, and rough ground casts shadows on it.
#
# ## Answer
#
# a) Orbital elements of Mars on September 1, 2023 (ecliptic and equinox of date):
#
# | Element | Value |
# |---|---|
# | semimajor axis $a$ | $1.52364$ AU |
# | eccentricity $e$ | $0.09344$ |
# | inclination $i$ | $1.84°$ |
# | longitude of the ascending node $\Omega$ | $49.2° \pm 0.5°$ |
# | argument of perihelion $\omega$ | $286.6° \pm 0.5°$ |
# | mean anomaly $M_0$ | $228.8°$ |
# | period $P$ | $686.99$ d |
#
# b) No. The reduced magnitude is $m_0 \approx -1.55 + 0.017\,\psi$. At $\psi = 40°$
# the illuminance falls by a factor of 1.9 ($\times 0.54$), while the phase drops only to $0.88$.
