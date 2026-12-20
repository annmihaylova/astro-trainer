# %% [markdown]
# # Q26S2 · D1. A Radio Star in the Catalog
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2026/Q26S2D.pdf) · data: `radiostar.dat`, `ephem_all.dat`
#
# The Be star 1550-238 made it into the ICRF3 catalog of radio sources. We are given corrections
# to its coordinates from 14 VLBI sessions and the barycentric coordinates of the Earth from ephemerides. We need to find the parallax,
# the proper motion and the distance to the star.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.optimize import curve_fit
from astropy.time import Time

DATA = ""  # folder with the task files

# %% [markdown]
# ## a) Coordinate corrections
#
# 1. We read the data. $\Delta\alpha$ is given in seconds of time, $\Delta\delta$ in arcseconds.
# We convert both to milliarcseconds (mas):
#
# $$\Delta\alpha\cos\delta = \Delta\alpha\,[\text{s}]\cdot 15\cdot 1000\cdot\cos\delta,
# \qquad \Delta\delta = 1000\,\Delta\delta\,[''].$$

# %%
star = pd.read_csv(DATA + "radiostar.dat", sep=r"\s+")
eph = pd.read_csv(DATA + "ephem_all.dat", sep=r"\s+")

alpha = np.radians(star["ra"][0])
delta = np.radians(star["dec"][0])
t = star["t"].values

# corrections and errors in mas
da = star["delta_ra"].values * 15e3 * np.cos(delta)
sa = star["delta_ra_err"].values * 15e3 * np.cos(delta)
dd = star["delta_dec"].values * 1e3
sd = star["delta_dec_err"].values * 1e3
star.head()

# %% [markdown]
# 2. We plot the data.

# %%
fig, ax = plt.subplots(2, 1, figsize=(8, 6), sharex=True)
ax[0].errorbar(t, da, sa, fmt="o", capsize=2)
ax[0].set_ylabel(r"$\Delta\alpha\cos\delta$, mas")
ax[1].errorbar(t, dd, sd, fmt="o", capsize=2, color="C1")
ax[1].set_ylabel(r"$\Delta\delta$, mas")
ax[1].set_xlabel("$t$, yr")
plt.show()

# %% [markdown]
# Both corrections decrease almost linearly with time: this is the proper motion.
# Annual oscillations from the parallax are not visible by eye.
#
# ## b), c) Coordinates of the Earth
#
# 1. We find the coordinates of the Earth at the observation times by linear interpolation in MJD with `np.interp`.

# %%
mjd = star["mjd"].values
X = np.interp(mjd, eph["t"], eph["x"])
Y = np.interp(mjd, eph["t"], eph["y"])
Z = np.interp(mjd, eph["t"], eph["z"])
pd.DataFrame({"t": t, "X, AU": X, "Y, AU": Y, "Z, AU": Z}).round(4)

# %% [markdown]
# 2. We plot $X(t)$, $Y(t)$, $Z(t)$ and mark the interpolated points on them.

# %%
te = Time(eph["t"].values, format="mjd").decimalyear

fig, ax = plt.subplots(3, 1, figsize=(8, 7), sharex=True)
for a, col, val in zip(ax, ["x", "y", "z"], [X, Y, Z]):
    a.plot(te, eph[col], lw=0.8, label="ephemerides")
    a.plot(t, val, "o", color="C3", label="observation times")
    a.set_ylabel(col.upper() + ", AU")
ax[0].legend(loc="lower right")
ax[2].set_xlabel("$t$, yr")
plt.show()

# %% [markdown]
# ## d) Parallax and proper motion
#
# 1. The epoch $t_0$ is not known, so we take $t_0 = 2021.0$ and add a free offset
# $c_\alpha$, $c_\delta$ to each formula (this is the same model):
#
# $$\Delta\alpha\cos\delta = \varpi\,P_\alpha + \mu_{\alpha}\cos\delta\,(t - t_0) + c_\alpha,
# \qquad P_\alpha = X\sin\alpha - Y\cos\alpha,$$
# $$\Delta\delta = \varpi\,P_\delta + \mu_\delta\,(t - t_0) + c_\delta,
# \qquad P_\delta = X\sin\delta\cos\alpha + Y\sin\delta\sin\alpha - Z\cos\delta.$$
#
# 2. The parallax is shared, so we fit both coordinates together by joining them into one array of 28 points.
# The uncertainties of the points differ by tens of times, so we use weighted least squares. The correlation `corr`
# between $\Delta\alpha\cos\delta$ and $\Delta\delta$ of the same session is passed to `curve_fit`
# through the covariance matrix.

# %%
t0 = 2021.0
n = len(t)
Pa = X * np.sin(alpha) - Y * np.cos(alpha)
Pd = X * np.sin(delta) * np.cos(alpha) + Y * np.sin(delta) * np.sin(alpha) - Z * np.cos(delta)

# first n points are RA, next n are Dec
y = np.r_[da, dd]
k = np.arange(n)
C = np.diag(np.r_[sa, sd] ** 2)
C[k, n + k] = C[n + k, k] = star["corr"].values * sa * sd

def model(i, plx, mua, mud, ca, cd):
    ra = plx * Pa + mua * (t - t0) + ca
    dec = plx * Pd + mud * (t - t0) + cd
    return np.r_[ra, dec]

popt, pcov = curve_fit(model, np.arange(2 * n), y, sigma=C)
plx, mua, mud = popt[:3]
eplx, emua, emud = np.sqrt(np.diag(pcov))[:3]
print("plx =", round(plx, 1), "±", round(eplx, 1), "mas")
print("mu_a cos(delta) =", round(mua, 1), "±", round(emua, 1), "mas/yr")
print("mu_d =", round(mud, 1), "±", round(emud, 1), "mas/yr")

# %% [markdown]
# The uncertainties come from `pcov`; by default `curve_fit` scales them to the actual scatter of the points
# (which is larger than the stated errors).
#
# 3. The distance is $d = 1000/\varpi$ pc ($\varpi$ in mas), with the same relative uncertainty as the parallax.

# %%
d = 1000 / plx
ed = d * eplx / plx
print("d =", round(d), "±", round(ed), "pc")

# %% [markdown]
# The parallax is 10 times larger than its uncertainty, so it is significant and the source lies in our Galaxy,
# about 100 pc from us.
#
# ## Answer
#
# | Quantity | Value |
# |---|---|
# | Parallax $\varpi$ | $8.6 \pm 0.8$ mas |
# | $\mu_\alpha\cos\delta$ | $-12.9 \pm 0.3$ mas/yr |
# | $\mu_\delta$ | $-24.0 \pm 0.3$ mas/yr |
# | Distance $d$ | $116 \pm 10$ pc |
