# %% [markdown]
# # Q24S3 · D3. Saturday Morning
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2024/Q24S3D.pdf) · data: `loststick.dat`
#
# We have the positions $(X, Y)$ of the shadow tip of a vertical cylindrical stick over one day, in meters from its base,
# without times. Find the latitude, a possible date, and the length and thickness of the stick.

# %%
import warnings
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.optimize import differential_evolution

warnings.simplefilter("ignore", np.exceptions.RankWarning)
DATA = ""  # folder with the task files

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
# ## Thickness of the stick
#
# The upper limb of the Sun sets the edge of the shadow, so a stick of length $L$ casts a shadow of length
# $S = L/\tan(h_\odot + \rho_\odot)$. But from a large distance $S$ a stick of diameter $D$ is seen at an angle $D/S$ smaller than
# the diameter of the Sun $2\rho_\odot \approx 32'$ and does not cover the whole Sun. So the full shadow cannot be longer than
#
# $$S_\text{max} = \frac{D}{2\tan\rho_\odot}.$$
#
# The first three and the last four points lie at almost the same distance, and this is $S_\text{max}$.

# %%
rho = np.radians(32 / 60 / 2)  # angular radius of the Sun
S_max = np.mean(np.r_[S[:3], S[-4:]])
D = 2 * S_max * np.tan(rho)
print("S_max =", round(S_max, 2), "m,  D =", round(D * 100, 1), "cm")

# %% [markdown]
# ## Latitude, solar declination and stick length
#
# The other points ($S < 3.2$ m) trace the path of the Sun. The model parameters are the solar declination $\delta$,
# the latitude $\varphi$, the stick length $L$ and the rotation $A_0$ of the $XY$ axes relative to the meridian.
# The altitude and azimuth of the Sun at hour angle $t$:
#
# $$\sin h = \sin\varphi\sin\delta + \cos\varphi\cos\delta\cos t,$$
# $$\sin A = \frac{\cos\delta\sin t}{\cos h},\qquad \cos A = \frac{-\cos\varphi\sin\delta + \sin\varphi\cos\delta\cos t}{\cos h}.$$
#
# The shadow of length $S = L/\tan(h + 2\rho_\odot)$ lies in the direction $A + A_0$ (altitude correction $32'$).
#
# There are no times, so we compare the shapes of the curves. We minimize the distance between the coefficients
# of degree-5 polynomials $Y(X)$ for the data and for the model. Differential evolution can get stuck
# in a local minimum, so we run it several times and take the best result.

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
# One curve cannot tell the northern hemisphere from the southern one: the same curve appears
# at latitude $43.9°$ S with $\delta = -21.5°$ (southern summer).
#
# ## Date
#
# The solar declination is roughly a sine wave with zero at the vernal equinox
# (March 20, day 79 of the year):
#
# $$\delta(N) = 23.5° \sin\left(\frac{N - 79}{365.25}\cdot 360°\right).$$
#
# This gives $\Delta N = \frac{365.25}{360°}\arcsin(|\delta|/23.5°)$. For $\delta > 0$ the days are
# $79 + \Delta N$ and $79 + 182.6 - \Delta N$, for $\delta < 0$ they are $79 + 182.6 + \Delta N$ and $79 + 365.25 - \Delta N$.

# %%
dN = 365.25 / 360 * np.degrees(np.arcsin(abs(dec) / eps))
for name, N in [("δ > 0", 79 + dN), ("δ > 0", 79 + 182.6 - dN), ("δ < 0", 79 + 182.6 + dN), ("δ < 0", 79 + 365.25 - dN)]:
    date = pd.Timestamp("2023-01-01") + pd.Timedelta(days=round(N) - 1)
    print(name, ":", date.strftime("%d.%m"))

# %% [markdown]
# The sine wave is approximate, so the dates are good to a few days.
#
# ## Answer
#
# | Quantity | Value |
# |---|---|
# | Latitude and date, northern hemisphere | $43.9°$ N, May 26 or July 13 (± a few days) |
# | Latitude and date, southern hemisphere | $43.9°$ S, November 25 or January 12 (± a few days) |
# | Solar declination | $\pm 21.5°$ |
# | Stick length | $L \approx 1.1$ m |
# | Stick diameter | $D \approx 3$ cm |
