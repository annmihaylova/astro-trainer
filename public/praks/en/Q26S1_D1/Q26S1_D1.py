# %% [markdown]
# # Q26S1 · D1. A Planet Hidden in the Noise
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2026/Q26S1D.pdf) · data: `rv_star.dat`
#
# Given 140 radial velocity measurements of a Sun-like star from two spectrographs, A and B, compare the zero points
# of the instruments, find the period, fit circular and elliptical orbits, and estimate the minimum mass
# and semi-major axis of the planet.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.optimize import curve_fit
from scipy import stats
from astropy.timeseries import LombScargle
import astropy.units as u
from astropy.constants import G, M_sun, M_earth

DATA = ""  # folder with the task files

# %% [markdown]
# ## a) The radial velocity series

# %%
df = pd.read_csv(DATA + "rv_star.dat", sep=r"\s+", comment="#", names=["t", "v", "s", "inst"])
t, v, s = df["t"].values - 2457000, df["v"].values, df["s"].values
isA = (df["inst"] == "A").values
print(len(df), "measurements:", isA.sum(), "instrument A,", (~isA).sum(), "instrument B")

plt.figure(figsize=(8, 4))
plt.errorbar(t[isA], v[isA], s[isA], fmt="o", ms=3, label="instrument A")
plt.errorbar(t[~isA], v[~isA], s[~isA], fmt="o", ms=3, label="instrument B")
plt.xlabel("BJD − 2457000, d")
plt.ylabel("$v_r$, m/s")
plt.legend()
plt.show()

# %% [markdown]
# ## b) Zero-point difference
#
# We compare the weighted means of the two instruments (weights $1/\sigma_i^2$). The data also contain the planet's
# signal, so we take the error of the mean from the scatter, $\mathrm{std}/\sqrt N$.

# %%
mA = np.average(v[isA], weights=1 / s[isA]**2)
mB = np.average(v[~isA], weights=1 / s[~isA]**2)
eAB = np.hypot(v[isA].std() / np.sqrt(isA.sum()), v[~isA].std() / np.sqrt((~isA).sum()))
print("B − A =", round(mB - mA, 2), "±", round(eAB, 2), "m/s")

# %% [markdown]
# The difference is more than $5\sigma$, so the zero points differ systematically. From here on we subtract
# each instrument's mean from its points and work with the combined series.
#
# ## c) Periodogram
#
# `LombScargle` is normalized differently from the statement, but the peaks are in the same places.

# %%
vc = np.where(isA, v - mA, v - mB)
f = np.linspace(1 / 2000, 1 / 1.5, 100000)
power = LombScargle(t, vc, s).power(f)

plt.figure(figsize=(8, 4))
plt.plot(1 / f, power, lw=0.8)
plt.xscale("log")
plt.xlabel("$P$, d")
plt.ylabel("power")
plt.show()

# %% [markdown]
# ## d) Period
#
# We take the period from the main peak. The half-width of the peak depends on the length of the series $T$: $\Delta P \approx P^2/2T$.
# This is a rough error estimate, and the fit in part f) gives a more precise period.

# %%
P = 1 / f[np.argmax(power)]
T = t.max() - t.min()
print("P =", round(P, 2), "±", round(P**2 / (2 * T), 1), "d")

# %% [markdown]
# ## e) Phase curve

# %%
phase = (t / P) % 1
plt.figure(figsize=(8, 4))
plt.errorbar(phase[isA], vc[isA], s[isA], fmt="o", ms=3, label="instrument A")
plt.errorbar(phase[~isA], vc[~isA], s[~isA], fmt="o", ms=3, label="instrument B")
plt.xlabel("phase")
plt.ylabel("$v_r$ − instrument zero point, m/s")
plt.legend()
plt.show()

# %% [markdown]
# ## f) Circular orbit
#
# We fit $\hat v = K\sin\dfrac{2\pi(t - T_0)}{P} + \gamma_\text{A,B}$. Each instrument has its own constant,
# and the period is also free.

# %%
def circ(t, K, T0, P):
    return K * np.sin(2 * np.pi * (t - T0) / P)

# each instrument has its own zero point
fit_c = lambda t, K, T0, P, gA, gB: circ(t, K, T0, P) + np.where(isA, gA, gB)
pc, cc = curve_fit(fit_c, t, v, p0=[3, 40, P, mA, mB], sigma=s, absolute_sigma=True)
ec = np.sqrt(np.diag(cc))
chi_c = np.sum(((v - fit_c(t, *pc)) / s)**2)
print("K =", round(pc[0], 2), "±", round(ec[0], 2), "m/s")
print("T0 =", round(pc[1] + 2457000, 1), "±", round(ec[1], 1), "BJD")
print("P =", round(pc[2], 2), "±", round(ec[2], 2), "d")
print("χ² =", round(chi_c, 1), ", χ²/ν =", round(chi_c / (len(v) - 5), 2))

# %% [markdown]
# ## g) Elliptical orbit
#
# $\hat v = K\left[\cos(\nu + \omega) + e\cos\omega\right] + \gamma_\text{A,B}$. To get the true anomaly $\nu(t)$ we take
# the mean anomaly $M = 2\pi(t - T_p)/P$, solve Kepler's equation $E - e\sin E = M$ by Newton's method
# and find $\tan\frac{\nu}{2} = \sqrt{\frac{1+e}{1-e}}\tan\frac E2$.

# %%
def kep(t, K, e, w, Tp, P):
    M = 2 * np.pi * (t - Tp) / P
    E = M.copy()
    for _ in range(30):  # Newton iterations for Kepler's equation
        E = E - (E - e * np.sin(E) - M) / (1 - e * np.cos(E))
    nu = 2 * np.arctan(np.sqrt((1 + e) / (1 - e)) * np.tan(E / 2))
    return K * (np.cos(nu + w) + e * np.cos(w))

bounds = ([0, 0, -10, -100, 30, -20, -20], [20, 0.9, 10, 100, 45, 20, 20])
fit_e = lambda t, K, e, w, Tp, P, gA, gB: kep(t, K, e, w, Tp, P) + np.where(isA, gA, gB)
pe, ce = curve_fit(fit_e, t, v, p0=[3, 0.2, 2, 0, pc[2], mA, mB], sigma=s, absolute_sigma=True, bounds=bounds)
ee = np.sqrt(np.diag(ce))
chi_e = np.sum(((v - fit_e(t, *pe)) / s)**2)
print("K =", round(pe[0], 2), "±", round(ee[0], 2), "m/s")
print("e =", round(pe[1], 2), "±", round(ee[1], 2))
print("ω =", round(np.degrees(pe[2]) % 360), "±", round(np.degrees(ee[2])), "°")
print("P =", round(pe[4], 2), "±", round(ee[4], 2), "d")
print("B − A =", round(pe[6] - pe[5], 2), "±", round(np.sqrt(ce[5, 5] + ce[6, 6] - 2 * ce[5, 6]), 2), "m/s")
print("χ² =", round(chi_e, 1), ", χ²/ν =", round(chi_e / (len(v) - 7), 2))

# %%
# both models on the folded data, instrument zero points removed
tm = np.linspace(0, pe[4], 500)
phase = (t / pe[4]) % 1
vz = v - np.where(isA, pe[5], pe[6])
plt.figure(figsize=(8, 4))
plt.errorbar(phase, vz, s, fmt="o", ms=3, alpha=0.6, label="data")
plt.plot(tm / pe[4], circ(tm, *pc[:3]) + pc[3] - pe[5], "k--", label="circular")  # same zero point as the data
plt.plot(tm / pe[4], kep(tm, *pe[:5]), "r", label="elliptical")
plt.xlabel("phase")
plt.ylabel(r"$v_r - \gamma$, m/s")
plt.legend()
plt.show()

# %% [markdown]
# ## h) Circular or elliptical?
#
# The ellipse has two more parameters ($e$, $\omega$), so its $\chi^2$ cannot be larger than for the circle. If the orbit is really
# circular, the difference $\Delta\chi^2$ follows a $\chi^2$ distribution with two degrees of freedom. This gives the probability $p$
# of getting such an improvement by chance.

# %%
dchi = chi_c - chi_e
print("Δχ² =", round(dchi, 1), ", p =", np.format_float_scientific(stats.chi2.sf(dchi, 2), 1))
print("e / σ_e =", round(pe[1] / ee[1], 1))

# %% [markdown]
# An improvement of $\Delta\chi^2 \approx 27$ happens by chance with a probability of order $10^{-6}$. The ellipse has
# $\chi^2/\nu \approx 1$, and the circle's value is noticeably larger. The eccentricity $e \approx 0.23$ differs from zero
# by about $5\sigma$. The orbit is confidently non-circular.
#
# ## i) Minimum mass and semi-major axis
#
# The star is Sun-like, so we take $M_\star = 1\ M_\odot$. Kepler's third law gives the semi-major axis, and the amplitude $K$ gives the mass:
#
# $$a = \left(\frac{GM_\star P^2}{4\pi^2}\right)^{1/3},\qquad
# m\sin i = K\sqrt{1-e^2}\left(\frac{P}{2\pi G}\right)^{1/3} M_\star^{2/3}.$$
#
# Only $m\sin i$ is measured, so this is a minimum mass. Its error comes mostly from $K$.

# %%
K, e, P = pe[0] * u.m / u.s, pe[1], pe[4] * u.day
a = (G * M_sun * P**2 / (4 * np.pi**2))**(1 / 3)
m = (K * np.sqrt(1 - e**2) * (P / (2 * np.pi * G))**(1 / 3) * M_sun**(2 / 3) / M_earth).decompose()
print("a =", round(a.to(u.au).value, 3), "AU")
print("m sin i =", round(m.value, 1), "±", round(m.value * ee[0] / pe[0], 1), "M_Earth")

# %% [markdown]
# ## j) What kind of planet is it
#
# The minimum mass, about 15 Earth masses, is close to that of Neptune (17 $M_\oplus$) and twenty times less than that of Jupiter.
# The orbit with $a \approx 0.22$ AU and a period of 37 days lies inside the orbit of Mercury. This is a warm Neptune
# on a moderately elongated orbit. For a hot Jupiter the mass is too small, and the period is ten times longer than
# the typical 3–5 days.
#
# ## Answer
#
# | Quantity | Value |
# |---|---|
# | Zero-point difference B − A | $1.9 \pm 0.2$ m/s (from the elliptical orbit fit) |
# | Period | $P = 37.45 \pm 0.05$ d |
# | Circular orbit | $K = 2.86 \pm 0.13$ m/s, $T_0 = 2457041.7 \pm 0.6$ BJD, $\chi^2/\nu = 1.17$ |
# | Elliptical orbit | $K = 3.02 \pm 0.14$ m/s, $e = 0.23 \pm 0.05$, $\omega = 124 \pm 12°$, $\chi^2/\nu = 0.99$ |
# | Circle or ellipse | $\Delta\chi^2 = 26.6$, $p = 1.7\cdot10^{-6}$: the orbit is non-circular |
# | Semi-major axis | $a = 0.219$ AU |
# | Minimum mass | $m\sin i = 15.3 \pm 0.7\ M_\oplus$ |
# | Type | warm Neptune |
