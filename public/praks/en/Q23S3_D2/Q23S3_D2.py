# %% [markdown]
# # Q23S3 · D2. The Morning of January 1
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2023/Q23S3D.pdf) · data: `engauge.txt`
#
# A lander has touched down on a planet orbiting an F5 V star. A horizontal sensor with an area of 10 cm² accumulates the energy
# of the star's radiation over each local day; the file gives the time (Earth days) and the energy per day (kJ).
# From the annual variation of this energy we need to find the tilt of the planet's equator to its orbit and the latitude
# of the landing site, and then estimate the mean temperature of the planet.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.optimize import curve_fit
import astropy.units as u
import astropy.constants as c

DATA = ""  # folder with the task files

# %% [markdown]
# 1. We read the data.

# %%
df = pd.read_csv(DATA + "engauge.txt", sep=r"\s+", names=["t", "E"])
t, E = df["t"].values, df["E"].values
print(len(df), "points over", round(t.max() - t.min()), "d")

# %% [markdown]
# ## a) Tilt of the equator and latitude
#
# 1. The model. The power on a horizontal surface is proportional to $\sin h$, where
#    $\sin h = \sin\varphi\sin\delta + \cos\varphi\cos\delta\cos H$ ($\varphi$ is the latitude, $\delta$ the declination
#    of the star, $H$ the hour angle). Integrating over $H$ from rise to set
#    ($\cos H_0 = -\tan\varphi \tan\delta$) gives the energy per day
#
# $$E = C\left(H_0 \sin\varphi\sin\delta + \cos\varphi\cos\delta\sin H_0\right).$$
#
#    We take the orbit to be circular, so $\sin\delta = \sin\varepsilon \sin\left(2\pi (t - t_0)/P\right)$,
#    where $\varepsilon$ is the tilt of the equator to the orbit and $P$ is the planet's year. The scale $C$ is unknown,
#    but the ratio of summer to winter energies does not depend on it and fixes $\varphi$ and $\varepsilon$.

# %%
def model(t, C, phi, eps, P, t0):
    phi, eps = np.radians(phi), np.radians(eps)
    dec = np.arcsin(np.sin(eps) * np.sin(2 * np.pi * (t - t0) / P))
    # clip handles polar day and polar night
    H0 = np.arccos(np.clip(-np.tan(phi) * np.tan(dec), -1, 1))
    return C * (H0 * np.sin(phi) * np.sin(dec) + np.cos(phi) * np.cos(dec) * np.sin(H0))

# %% [markdown]
# 2. We fit the model to all points. A few points drop sharply: these are cloudy
#    (dusty) days, and clouds can only reduce the energy. We discard the points that lie below the model
#    by more than 50 kJ (the rest deviate by less than 30 kJ) and fit again.
#    Uncertainties are from the fit.

# %%
popt, _ = curve_fit(model, t, E, p0=[600, 40, 25, 580, -70])
ok = E - model(t, *popt) > -50
popt, pcov = curve_fit(model, t[ok], E[ok], p0=popt)
C, phi, eps, P, t0 = popt
dphi, deps, dP = np.sqrt(np.diag(pcov))[1:4]

tt = np.linspace(t.min(), t.max(), 500)
plt.figure(figsize=(8, 4))
plt.plot(t[ok], E[ok], "o", ms=4, label="data")
plt.plot(t[~ok], E[~ok], "x", c="gray", label="cloudy days")
plt.plot(tt, model(tt, *popt), "r", label="model")
plt.xlabel("$t$, Earth days")
plt.ylabel("$E$ per day, kJ")
plt.legend()
plt.show()
print("discarded", (~ok).sum(), "points")
print("eps =", round(eps, 1), "±", round(deps, 1), "°, |phi| =", round(abs(phi), 1), "±", round(dphi, 1), "°")
print("P =", round(P), "±", round(dP), "Earth days")

# %% [markdown]
# The model fits the "clear" points well. These data cannot tell the northern hemisphere from the southern one,
# so the latitude is given as an absolute value.
#
# ## b) Mean temperature
#
# 1. We take the parameters of an F5 V star from tables: $T_{\rm eff} \approx 6500$ K, $R \approx 1.4\,R_\odot$,
#    $\mathfrak{M} \approx 1.35\,\mathfrak{M}_\odot$. The luminosity is $L = R^2 (T/T_\odot)^4$ (in solar units).
# 2. The orbital radius from Kepler's third law: $a^3 = \mathfrak{M} P^2$ (AU, years, solar masses).
# 3. The equilibrium temperature of a fast-rotating planet with albedo $A$ (we take the Earth's, 0.3):
#
# $$T = \left(\frac{L (1 - A)}{16 \pi \sigma a^2}\right)^{1/4}.$$
#
#    The tabulated luminosity of an F5 V star is known to about 20 %, and $T \propto L^{1/4}$,
#    so the temperature uncertainty is about 5 %.

# %%
L = 1.4**2 * (6500 / 5772) ** 4 * u.L_sun
a = (1.35 * (P * u.day).to(u.year).value ** 2) ** (1 / 3) * u.au
T = (L * (1 - 0.3) / (16 * np.pi * c.sigma_sb * a**2)) ** 0.25
S = L / (4 * np.pi * a**2)
print("L =", round(L.value, 2), "L_sun, a =", round(a.value, 2), "AU")
print("flux", round((S / (1361 * u.W / u.m**2)).decompose().value, 1), "times the Earth's")
print("T =", round(T.to(u.K).value), "±", round(0.05 * T.to(u.K).value), "K")

# %% [markdown]
# The mean temperature is about 280 K ($\approx +5\,°$C) without the greenhouse effect, almost as on the Earth
# (the same estimate gives 255 K for the Earth). Water on the surface can be liquid, and the planet is in the habitable
# zone, though closer to its inner edge. The large axial tilt (harsh seasons) and the harder UV radiation
# of an F star are a concern, but nothing rules out life: it is worth looking for.
#
# ## Answer
#
# | Quantity | Value |
# |---|---|
# | Tilt of the equator to the orbit $\varepsilon$ | $30.3 \pm 1.4°$ |
# | Latitude of the landing site $\lvert\varphi\rvert$ | $45.2 \pm 1.4°$ |
# | Planet's year $P$ | $567 \pm 2$ Earth days |
# | Orbital radius $a$ | 1.48 AU |
# | Mean (equilibrium) temperature | $279 \pm 14$ K at $A = 0.3$; worth looking for life |
