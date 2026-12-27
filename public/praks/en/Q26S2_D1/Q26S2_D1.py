# %% [markdown]
# # Q26S2 · D1. A Radio Star in the Catalog
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2026/Q26S2D.pdf) · data: `radiostar.dat`, `ephem_all.dat`
#
# For the Be star 1550-238 we have coordinate corrections from 14 VLBI sessions and the barycentric
# coordinates of the Earth. Find the parallax, the proper motion and the distance to the star.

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
# We convert $\Delta\alpha$ from seconds of time and $\Delta\delta$ from arcseconds to milliarcseconds (mas):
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

# %%
fig, ax = plt.subplots(2, 1, figsize=(8, 6), sharex=True)
ax[0].errorbar(t, da, sa, fmt="o", capsize=2)
ax[0].set_ylabel(r"$\Delta\alpha\cos\delta$, mas")
ax[1].errorbar(t, dd, sd, fmt="o", capsize=2, color="C1")
ax[1].set_ylabel(r"$\Delta\delta$, mas")
ax[1].set_xlabel("$t$, yr")
plt.show()

# %% [markdown]
# The linear trend is the proper motion. The annual wobble from the parallax is too small to see by eye.
#
# ## b), c) Coordinates of the Earth

# %%
mjd = star["mjd"].values
X = np.interp(mjd, eph["t"], eph["x"])
Y = np.interp(mjd, eph["t"], eph["y"])
Z = np.interp(mjd, eph["t"], eph["z"])
pd.DataFrame({"t": t, "X, AU": X, "Y, AU": Y, "Z, AU": Z}).round(4)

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
# The epoch $t_0$ is not given. We take $t_0 = 2021.0$ and add free offsets $c_\alpha$, $c_\delta$:
#
# $$\Delta\alpha\cos\delta = \varpi\,P_\alpha + \mu_{\alpha}\cos\delta\,(t - t_0) + c_\alpha,
# \qquad P_\alpha = X\sin\alpha - Y\cos\alpha,$$
# $$\Delta\delta = \varpi\,P_\delta + \mu_\delta\,(t - t_0) + c_\delta,
# \qquad P_\delta = X\sin\delta\cos\alpha + Y\sin\delta\sin\alpha - Z\cos\delta.$$
#
# Both coordinates share the same parallax, so we fit them together. The errors of the points differ
# by tens of times, and $\Delta\alpha$ and $\Delta\delta$ of one session are correlated. The covariance
# matrix takes care of both.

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
# The points scatter more than their stated errors, so the parameter errors are scaled to that scatter:
# `curve_fit` does this by default.
#
# The distance is $d = 1000/\varpi$ pc with $\varpi$ in mas. Its relative error is the same as for the parallax.

# %%
d = 1000 / plx
ed = d * eplx / plx
print("d =", round(d), "±", round(ed), "pc")

# %% [markdown]
# The parallax is 10 times its error. The source is in our Galaxy, about 100 pc away.
#
# ## Answer
#
# | Quantity | Value |
# |---|---|
# | Parallax $\varpi$ | $8.6 \pm 0.8$ mas |
# | $\mu_\alpha\cos\delta$ | $-12.9 \pm 0.3$ mas/yr |
# | $\mu_\delta$ | $-24.0 \pm 0.3$ mas/yr |
# | Distance $d$ | $116 \pm 10$ pc |
