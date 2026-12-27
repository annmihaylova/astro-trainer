# %% [markdown]
# # Q23S1 · D14. A Planet in Danger
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2023/Q23S1D.pdf) · data: `sbdb_query_results.csv`
#
# We have a catalog of about 31 thousand near-Earth asteroids: absolute magnitude $H$, orbital elements and MOID,
# the minimum distance between the orbits of the asteroid and the Earth. Find the asteroid with the smallest MOID,
# analyze the $(e, a)$ diagram, find the gaps in the distribution of semimajor axes and describe
# the distribution of $H$.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.optimize import curve_fit

DATA = ""  # folder with the task files

# %%
df = pd.read_csv(DATA + "sbdb_query_results.csv")
print(len(df), "objects")

# %% [markdown]
# ## a) The smallest MOID

# %%
row = df.loc[df["moid"].idxmin()]
print(row["full_name"].strip(), ": MOID =", round(row["moid"] * 149.6e6), "km, H =", row["H"])

# %% [markdown]
# The MOID is a hundred times less than the Earth's radius, so the orbit of 2014 AA passes through the Earth.
# The asteroid was discovered a day before impact, and on January 2, 2014 it burned up in the atmosphere over
# the Atlantic.
#
# ## b) The $(e, a)$ diagram
#
# Almost all objects have $a < 5$ AU, so we plot this range.

# %%
print("not on the plot:", (df["a"] >= 5).sum(), "objects (a >= 5 AU)")

# %% [markdown]
# For the lower boundary we take the 0.2nd percentile of $a$ in bins of $e$ 0.05 wide, because the minimum depends
# on a single random object. We fit the curve $a = \beta/(1+\alpha e)$ at $e < 0.4$, since beyond that there are few
# objects near the edge.

# %%
low = df[df["e"] < 0.4].groupby(df["e"] // 0.05)["a"].quantile(0.002)
e_c = low.index * 0.05 + 0.025

def edge(e, alpha, beta):
    return beta / (1 + alpha * e)

popt, pcov = curve_fit(edge, e_c, low.values)
alpha, beta = popt
print("alpha =", round(alpha, 2), ", beta =", round(beta, 2), "AU")

# %% [markdown]
# We get $\alpha \approx 1$, so on the boundary the aphelion distance is $Q = a(1+e) \approx 0.98$ AU,
# the same as the Earth's perihelion distance. Asteroids with smaller $Q$ always stay inside the Earth's orbit. They are seen only close to the Sun
# and are hardly ever discovered.
#
# For the region of higher density we find the most frequent perihelion $q = a(1-e)$ from a histogram
# with a 0.01 AU step.

# %%
q = df["a"] * (1 - df["e"])
n_q, q_bins = np.histogram(q, bins=np.arange(0, 1.31, 0.01))
q_mode = q_bins[n_q.argmax()] + 0.005
print("most frequent q =", round(q_mode, 2), "AU")

# %%
e = np.linspace(0, 0.99, 300)
plt.figure(figsize=(8, 5))
plt.scatter(df["e"], df["a"], s=0.2, alpha=0.2)
plt.plot(e, 1.3 / (1 - e), "r", label="$q = 1.3$ AU")
plt.plot(e, edge(e, alpha, beta), "orange", label="lower boundary")
plt.plot(e, q_mode / (1 - e), "k--", lw=1, label="$q = 1$ AU")
plt.xlim(0, 1)
plt.ylim(0, 5)
plt.xlabel("$e$")
plt.ylabel("$a$, AU")
plt.legend(loc="upper left")
plt.show()

# %% [markdown]
# The dense region runs along $a(1-e) \approx 1$ AU. Asteroids with perihelion near the Earth's orbit come close
# to the Earth and become bright, so more of them have been discovered. This is a selection effect.
#
# ## c) Histogram of semimajor axes
#
# If the periods of the asteroid and the planet are in the ratio $p/k$, then by Kepler's third law
# $a = a_{\rm pl}(p/k)^{2/3}$. These resonances are marked on the histogram.

# %%
res_J = {"4:1": 1 / 4, "3:1": 1 / 3, "5:2": 2 / 5, "2:1": 1 / 2}   # P / P_Jupiter
res_E = {"1:1": 1, "3:5": 5 / 3, "1:2": 2, "1:3": 3}               # P / P_Earth

plt.figure(figsize=(12, 4))
plt.hist(df["a"], bins=np.arange(0.5, 4.005, 0.01), alpha=0.7)
for name, p in res_J.items():
    plt.axvline(5.203 * p ** (2 / 3), color="r", ls="--", lw=1)
    plt.text(5.203 * p ** (2 / 3), 240, name, color="r", ha="center")
for name, p in res_E.items():
    plt.axvline(p ** (2 / 3), color="g", ls=":", lw=1.5)
    plt.text(p ** (2 / 3), 255, name, color="g", ha="center")
plt.xlabel("$a$, AU")
plt.ylabel("number per 0.01 AU")
plt.ylim(0, 270)
plt.show()
print("resonances with the Earth, a =", [round(p ** (2 / 3), 2) for p in res_E.values()])
print("resonances with Jupiter, a =", [round(5.203 * p ** (2 / 3), 2) for p in res_J.values()])

# %% [markdown]
# The clearest narrow gaps are at $a \approx 1.00$, $1.59$ and $2.08$ AU, with a weaker one at $1.41$ AU.
# These are the 1:1, 1:2, 1:3 and 3:5 resonances with the Earth. At 2.06 AU there is also the 4:1 resonance
# with Jupiter. An asteroid in resonance with the Earth returns to it in the same configuration. Either its orbit
# changes quickly during close approaches, or it stays for a long time in a position that is awkward to observe.
#
# The resonances with Jupiter (Kirkwood gaps) look like steps: the number of objects drops sharply
# beyond 2.50 (3:1) and 2.82 (5:2) AU and is almost zero beyond 3.28 (2:1).
#
# ## d) Distribution of absolute magnitude
#
# Many $H$ values are given in steps of 0.1, so we put the bin edges halfway between them, otherwise the histogram
# looks like a saw. We fit one and two Gaussians and compare $\chi^2$, with an error of $\sqrt N$ for the number
# in a bin.

# %%
H = df["H"].dropna().values
hb = np.arange(9.05, 34.0, 0.2)
n_H, _ = np.histogram(H, bins=hb)
hc = hb[:-1] + 0.1
sig = np.sqrt(np.maximum(n_H, 1))

def g1(x, A, m, s):
    return A * np.exp(-0.5 * ((x - m) / s) ** 2)

def g2(x, A1, m1, s1, A2, m2, s2):
    return g1(x, A1, m1, s1) + g1(x, A2, m2, s2)

p1, _ = curve_fit(g1, hc, n_H, p0=[600, 23, 3], sigma=sig)
p2, c2 = curve_fit(g2, hc, n_H, p0=[400, 20.5, 1.5, 600, 25, 1.5], sigma=sig)

hh = np.linspace(9, 34, 500)
plt.figure(figsize=(8, 4))
plt.stairs(n_H, hb, fill=True, alpha=0.5, label="data")
plt.plot(hh, g1(hh, *p1), "k--", label="one Gaussian")
plt.plot(hh, g2(hh, *p2), "r", label="two Gaussians")
plt.xlabel("$H$, mag")
plt.ylabel("number per 0.2 mag")
plt.legend()
plt.show()
print("chi2: one Gaussian", round(np.sum(((n_H - g1(hc, *p1)) / sig) ** 2)),
      ", two", round(np.sum(((n_H - g2(hc, *p2)) / sig) ** 2)), ", bins", len(hc))
print("modes: H1 =", round(p2[1], 2), "±", round(np.sqrt(c2[1, 1]), 2), ", H2 =", round(p2[4], 2), "±", round(np.sqrt(c2[4, 4]), 2))

# %% [markdown]
# One Gaussian describes the histogram poorly, and the distribution is bimodal. This is selection too: large
# asteroids ($H \approx 20.5$) are seen from far away, while small ones ($H \approx 25$) are found only during close approaches to the Earth.
#
# The diameter for albedo $p = 0.1$ is
#
# $$D = \frac{1329\ \text{km}}{\sqrt{p}}\,10^{-H/5}.$$

# %%
for Hm in (p2[1], p2[4]):
    print("H =", round(Hm, 1), ": D =", round(1329 / np.sqrt(0.1) * 10 ** (-Hm / 5) * 1000), "m")

# %% [markdown]
# ## Answer
#
# | Item | Result |
# |---|---|
# | a) smallest MOID | 2014 AA, 68 km; hit the Earth on January 2, 2014 |
# | b) off the plot ($a \ge 5$ AU) | 12 objects |
# | b) lower boundary | $a(1 + 0.97e) = 0.98$ AU, aphelion $Q \approx 0.98$ AU |
# | b) region of higher density | $a(1-e) \approx 1.0$ AU, perihelion near the Earth's orbit |
# | c) gaps, resonances with the Earth | 1.00 (1:1), 1.59 (1:2), 2.08 (1:3), weaker 1.41 (3:5) AU |
# | c) steps, resonances with Jupiter | 2.50 (3:1) and 2.82 (5:2) AU |
# | d) distribution of $H$ | bimodal, modes $20.5$ and $25.0$ mag |
# | d) diameters at albedo 0.1 | ≈ 330 m and ≈ 42 m |
