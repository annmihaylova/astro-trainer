# %% [markdown]
# # Q25S1 · D2. Learning from Mistakes
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2025/Q25S1D.pdf) · data: `mystsat.csv`
#
# We are given 500 observations of an Earth satellite from different places: the moment (MJD), the observer's
# latitude and longitude, and the satellite's altitude and azimuth. We need to estimate the semi-major axis
# of the orbit and the inclination of the orbit to the equator.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.optimize import curve_fit
import astropy.units as u
from astropy.time import Time
from astropy.coordinates import SkyCoord, AltAz, EarthLocation
from astropy.timeseries import LombScargle

DATA = ""  # folder with the task files

# %% [markdown]
# 1. We read the data.

# %%
data = pd.read_csv(DATA + "mystsat.csv")
data.head()

# %% [markdown]
# 2. We convert altitude and azimuth to equatorial coordinates $\alpha$, $\delta$ with `astropy`.

# %%
time = Time(data["MJD"], format="mjd")
place = EarthLocation(lat=data["lat"].values * u.deg, lon=data["lon"].values * u.deg)
altaz = SkyCoord(alt=data["alt"].values * u.deg, az=data["az"].values * u.deg,
                 frame=AltAz(obstime=time, location=place))
eq = altaz.transform_to("icrs")
alpha, delta = eq.ra.deg, eq.dec.deg

# %% [markdown]
# 3. Inclination. The satellite moves along a great circle inclined to the equator by an angle $i$,
# so its coordinates are related by
#
# $$\tan\delta = \tan i \cdot \sin(\alpha + \alpha_0).$$
#
# We fit this curve to the points.

# %%
def track(a, i, a0):
    return np.degrees(np.arctan(np.tan(np.radians(i)) * np.sin(np.radians(a + a0))))

popt, pcov = curve_fit(track, alpha, delta, p0=[25, 0])
i = popt[0]
spread = np.std(delta - track(alpha, *popt))

x = np.linspace(0, 360, 500)
plt.figure(figsize=(8, 4))
plt.scatter(alpha, delta, s=5)
plt.plot(x, track(x, *popt), "r")
plt.xlabel(r"$\alpha$, °")
plt.ylabel(r"$\delta$, °")
plt.show()
print("i =", round(i, 1), "°, scatter of points around the curve", round(spread, 1), "°")

# %% [markdown]
# The points scatter around the curve by about $1.5°$: over three years the orbit turns a little,
# and this sets the precision of the answer. The inclination is $i \approx 27.5° \pm 1.5°$.
#
# 4. Period. The satellite's declination changes with its orbital period. We find this period
# from the Lomb–Scargle periodogram. It is an analog of the Fourier transform for data unevenly
# spaced in time: for each trial period a sinusoid is fitted to the points,
# and the better it fits, the higher the peak.

# %%
freq = np.linspace(1 / 40, 1 / 10, 100000)
power = LombScargle(data["MJD"], delta).power(freq)
P = 1 / freq[np.argmax(power)]

plt.figure(figsize=(8, 3))
plt.plot(1 / freq, power)
plt.xlabel("$P$, d")
plt.ylabel("power")
plt.show()
print("P =", round(P, 2), "d")

# %% [markdown]
# 5. We find the semi-major axis from Kepler's third law:
#
# $$a = \left(\frac{G M_\oplus P^2}{4\pi^2}\right)^{1/3}.$$

# %%
GM = 3.986e14  # m^3/s^2
a = (GM * (P * 86400) ** 2 / (4 * np.pi ** 2)) ** (1 / 3)
print("a =", round(a / 1e3), "km")

# %% [markdown]
# A period of 27.3 days and $a \approx 4\cdot10^5$ km: this "satellite" is the Moon.
#
# ## Answer
#
# | Quantity | Value |
# |---|---|
# | Inclination to the equator | $i \approx 27.5° \pm 1.5°$ |
# | Period | $27.3$ d |
# | Semi-major axis | $a \approx 4\cdot10^5$ km (the Moon) |
