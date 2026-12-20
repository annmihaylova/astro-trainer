# %% [markdown]
# # Q24S3 · D3. Saturday Morning
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2024/Q24S3D.pdf) · data: `loststick.dat`
#
# Gluk stuck a vertical cylindrical stick into the ground and spent the whole day marking the position of the tip of its shadow
# $(X, Y)$ in meters, with the origin at the base of the stick. The times are not recorded. From the shape of the curve
# we need to find the latitude, a possible date and the dimensions of the stick: its length and thickness.

# %%
import warnings
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.optimize import differential_evolution

warnings.simplefilter("ignore", np.exceptions.RankWarning)
DATA = ""  # folder with the task files

# %% [markdown]
# 1. We read the data and plot it.

# %%
x, y = np.loadtxt(DATA + "loststick.dat").T
S = np.hypot(x, y)

plt.figure(figsize=(7, 7))
plt.plot(x, y, "o", ms=4, label="shadow tip")
plt.plot(0, 0, "r^", ms=10, label="stick")
plt.gca().set_aspect("equal")
plt.xlabel("$X$, m")
plt.ylabel("$Y$, m")
plt.legend()
plt.show()
print("first points S:", S[:5].round(2), " last:", S[-5:].round(2))

# %% [markdown]
# 2. Thickness of the stick. The shadow length is $S = L/\tan(h_\odot + \rho_\odot)$: the shadow is cast by the **upper** limb of the Sun.
# But when the shadow is long, the stick no longer covers the whole Sun: a stick of diameter $D$ is seen
# from distance $S$ at an angle $D/S$, and the Sun at an angle $2\rho_\odot \approx 32'$. So the full shadow
# is no longer than
#
# $$S_\text{max} = \frac{D}{2\tan\rho_\odot}.$$
#
# The first three and the last four points lie at almost the same distance: this is $S_\text{max}$.

# %%
rho = np.radians(32 / 60 / 2)  # angular radius of the Sun
S_max = np.mean(np.r_[S[:3], S[-4:]])
D = 2 * S_max * np.tan(rho)
print("S_max =", round(S_max, 2), "m,  D =", round(D * 100, 1), "cm")

# %% [markdown]
# 3. Latitude, solar declination and stick length. The remaining points ($S < 3.2$ m) trace the path
# of the Sun. The model is set by the solar declination $\delta$, the latitude $\varphi$, the rotation $A_0$ of the $XY$ axes
# relative to the meridian, and the stick length $L$. From the hour angle $t$ we find the altitude and azimuth of the Sun:
#
# $$\sin h = \sin\varphi\sin\delta + \cos\varphi\cos\delta\cos t,$$
# $$\sin A = \frac{\cos\delta\sin t}{\cos h},\qquad \cos A = \frac{-\cos\varphi\sin\delta + \sin\varphi\cos\delta\cos t}{\cos h},$$
#
# and the shadow of length $S = L/\tan(h + 2\rho_\odot)$ points in the direction $A + A_0$ (altitude correction $32'$).
#
# We compare the curves through the coefficients of a degree-5 polynomial $Y(X)$: we fit the polynomial
# to the data and to the model and minimize the distance between the two sets of coefficients.
# We search for the minimum with differential evolution (a search over the whole parameter range); it can
# get stuck in a local minimum, so we run it several times and take the best result.

# %%
X, Y = x[S < 3.2], y[S < 3.2]
coef = np.polyfit(X, Y, 5)
t = np.linspace(-np.pi, np.pi, 100)

def trace(dec, phi, A0, L):
    # model shadow tip positions over the day
    h = np.arcsin(np.sin(phi) * np.sin(dec) + np.cos(phi) * np.cos(dec) * np.cos(t))
    A = np.arctan2(np.cos(dec) * np.sin(t), -np.cos(phi) * np.sin(dec) + np.sin(phi) * np.cos(dec) * np.cos(t))
    s = L / np.tan(h + 2 * rho)
    m = (h > 0) & (s < S_max)
    return s[m] * np.cos(A[m] + A0), s[m] * np.sin(A[m] + A0)

def cost(p):
    tx, ty = trace(*p)
    if len(tx) < 6:
        return np.inf
    return np.linalg.norm(coef - np.polyfit(tx, ty, 5))

eps = np.radians(23.5)
bounds = [(-eps, eps), (-np.pi / 2, np.pi / 2), (0, np.pi / 2), (0.5, 1.5)]
res = min((differential_evolution(cost, bounds, seed=s) for s in range(4)), key=lambda r: r.fun)
dec, phi, A0, L = res.x
print("δ =", round(np.degrees(dec), 1), "°,  φ =", round(np.degrees(phi), 1), "°,  L =", round(L, 2), "m")

tx, ty = trace(*res.x)
plt.figure(figsize=(7, 7))
plt.plot(X, Y, "o", ms=4, label="data")
plt.plot(tx, ty, "r-", lw=3, alpha=0.5, label="model")
plt.plot(0, 0, "k^", ms=10)
plt.gca().set_aspect("equal")
plt.xlabel("$X$, m")
plt.ylabel("$Y$, m")
plt.legend()
plt.show()

# %% [markdown]
# The model fits the data. A single curve cannot tell the northern hemisphere from the southern one:
# the same curve comes out at latitude $43.9°$ S with $\delta = -21.5°$ (southern summer).
#
# 4. Date. The solar declination varies roughly as a sine wave with zero on the day of the vernal
# equinox (March 20, day 79 of the year):
#
# $$\delta(N) = 23.5° \sin\left(\frac{N - 79}{365.25}\cdot 360°\right).$$
#
# This gives $\Delta N = \frac{365.25}{360°}\arcsin(\delta/23.5°)$ days from the equinox. For $\delta > 0$
# the dates are $79 + \Delta N$ and $79 + 182.6 - \Delta N$, for $\delta < 0$ they are $79 + 182.6 + \Delta N$ and $79 + 365.25 - \Delta N$.

# %%
dN = 365.25 / 360 * np.degrees(np.arcsin(abs(dec) / eps))
for name, N in [("δ > 0", 79 + dN), ("δ > 0", 79 + 182.6 - dN), ("δ < 0", 79 + 182.6 + dN), ("δ < 0", 79 + 365.25 - dN)]:
    date = pd.Timestamp("2023-01-01") + pd.Timedelta(days=round(N) - 1)
    print(name, ":", date.strftime("%d.%m"))

# %% [markdown]
# The sine wave is an approximation: the dates are known to within a few days.
#
# ## Answer
#
# | Quantity | Value |
# |---|---|
# | Latitude and date | $43.9°$ N: May 26 or July 13; $43.9°$ S: November 25 or January 12 (± a few days) |
# | Solar declination | $\pm 21.5°$ |
# | Stick length | $L \approx 1.1$ m |
# | Stick diameter | $D \approx 3$ cm |
