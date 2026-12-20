# %% [markdown]
# # Q24S1 · D1. A Cloud of Points
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2024/Q24S1D.pdf) · data: `rv.dat`
#
# We are given a series of radial velocities of one component of a binary star at different Julian dates.
# We need to find the period, the orbital velocity of the component and the radial velocity of the system.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.optimize import curve_fit
from astropy.timeseries import LombScargle

DATA = ""  # folder with the task files

# %% [markdown]
# 1. We read the data.

# %%
df = pd.read_csv(DATA + "rv.dat", sep=r"\s+", comment="#", names=["JD", "Vr"])
t, v = df["JD"].values, df["Vr"].values
print(len(df), "points over", round(t.max() - t.min()), "d")

# %% [markdown]
# 2. Period. The points are unevenly spaced, so we look for the period with a Lomb–Scargle periodogram.
# It is the analog of the Fourier transform for data unevenly spaced in time: for each trial
# period a sine wave is fitted to the points, and the better it fits, the higher the peak.

# %%
freq = np.linspace(1 / 200, 1 / 2, 200000)
power = LombScargle(t, v).power(freq)
P0 = 1 / freq[np.argmax(power)]

plt.figure(figsize=(8, 3))
plt.plot(1 / freq, power)
plt.xscale("log")
plt.xlabel("$P$, d")
plt.ylabel("power")
plt.show()
print("P =", round(P0, 2), "d")

# %% [markdown]
# 3. Fit. For a circular orbit with the line of sight in its plane
#
# $$V_r(t) = \gamma + K \sin\frac{2\pi (t - T_0)}{P},$$
#
# where $\gamma$ is the radial velocity of the system and $K$ is the orbital velocity of the component.
# We fit this sine wave to the points, starting from the period we found.

# %%
def model(t, P, K, gamma, T0):
    return gamma + K * np.sin(2 * np.pi * (t - T0) / P)

popt, pcov = curve_fit(model, t, v, p0=[P0, 40, v.mean(), t[0]])
P, K, gamma, T0 = popt
dP, dK, dgamma, _ = np.sqrt(np.diag(pcov))

# fold times with the found period
phase = ((t - T0) / P) % 1
ph = np.linspace(0, 1, 300)
plt.figure(figsize=(8, 4))
plt.scatter(phase, v, s=15, label="observations")
plt.plot(ph, model(T0 + ph * P, *popt), "r", label="fit")
plt.xlabel("phase")
plt.ylabel("$V_r$, km/s")
plt.legend()
plt.show()
print("P =", round(P, 3), "±", round(dP, 3), "d")
print("K =", round(abs(K), 1), "±", round(dK, 1), "km/s")
print("gamma =", round(gamma, 1), "±", round(dgamma, 1), "km/s")

# %% [markdown]
# All the points lie on a single sine wave. The uncertainties are from the fit.
#
# ## Answer
#
# | Quantity | Value |
# |---|---|
# | Period $P$ | $46.114 \pm 0.006$ d |
# | Orbital velocity of the component $K$ | $47.4 \pm 0.1$ km/s |
# | Radial velocity of the system $\gamma$ | $31.5 \pm 0.1$ km/s |
