# %% [markdown]
# # Q23S1 · D14. A Planet in Danger
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2023/Q23S1D.pdf) · data: `sbdb_query_results.csv`
#
# We are given a catalog of about 31 thousand near-Earth asteroids: absolute magnitude $H$,
# orbital elements and MOID, the minimum distance between the orbits of the asteroid and the Earth. We need to find
# the asteroid with the smallest MOID, analyze the $(e, a)$ diagram, find the gaps in the distribution of semimajor
# axes and describe the distribution in $H$.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.optimize import curve_fit

DATA = ""  # folder with the task files

# %% [markdown]
# 1. We read the data.

# %%
df = pd.read_csv(DATA + "sbdb_query_results.csv")
print(len(df), "objects")

# %% [markdown]
# ## a) The smallest MOID
#
# 1. We find the row with the smallest MOID and convert it from AU to kilometers.

# %%
row = df.loc[df["moid"].idxmin()]
print(row["full_name"].strip(), ": MOID =", round(row["moid"] * 149.6e6), "km, H =", row["H"])

# %% [markdown]
# The MOID of asteroid 2014 AA is 68 km, a hundred times less than the Earth's radius: its orbit passes through the Earth.
# And it did hit the Earth: it was discovered a day before impact, and on January 2, 2014 it burned up
# in the atmosphere over the Atlantic. Its orbit was computed from observations made just before the impact.
#
# ## b) The $(e, a)$ diagram
#
# 1. Almost all objects have $a < 5$ AU; we take this range and count how many are left out.

# %%
print("not on the plot:", (df["a"] >= 5).sum(), "objects (a >= 5 AU)")

# %% [markdown]
# 2. The lower boundary. In bins of $e$ 0.05 wide we take almost the smallest $a$
#    (the 0.2nd percentile: the minimum depends on a single random object) and fit the curve
#    $a = \beta/(1+\alpha e)$. At $e > 0.4$ there are few objects near the edge, so we do not fit there.

# %%
low = df[df["e"] < 0.4].groupby(df["e"] // 0.05)["a"].quantile(0.002)
e_c = low.index * 0.05 + 0.025

def edge(e, alpha, beta):
    return beta / (1 + alpha * e)

popt, pcov = curve_fit(edge, e_c, low.values)
alpha, beta = popt
print("alpha =", round(alpha, 2), ", beta =", round(beta, 2), "AU")

# %% [markdown]
# $\alpha \approx 1$, so the boundary is the aphelion $Q = a(1+e) \approx 0.98$ AU, the Earth's perihelion.
# Asteroids with smaller $Q$ stay inside the Earth's orbit all the time, are seen only close to the Sun,
# and are hardly ever discovered.
#
# 3. The region of higher density. We check whether it is the perihelion at the Earth's orbit:
#    we find the most frequent value of $q = a(1-e)$ from a histogram with a 0.01 AU step.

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
# The concentration runs along $a(1-e) \approx 1$ AU: most of the discovered asteroids have their perihelion
# near the Earth's orbit. They come close to the Earth, become bright and are easier to find (selection).
#
# ## c) Histogram of semimajor axes
#
# 1. We build a histogram with a 0.01 AU step and mark the resonances. If the period of an asteroid
#    is to the period of a planet as $p/k$, then by Kepler's third law $a = a_{\rm pl}(p/k)^{2/3}$.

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
# The clearest narrow gaps are at $a \approx 1.00$, $1.59$ and $2.08$ AU, and a weaker one at $1.41$ AU.
# These are resonances **with the Earth**: 1:1, 1:2, 1:3 and 3:5 (near 2.06 there is also the 4:1 with Jupiter). Such asteroids
# return to the Earth again and again in the same configuration: either their orbits change quickly
# during close approaches, or they stay for a long time in a position that is awkward for observing.
# The resonances with Jupiter (Kirkwood gaps) appear as steps: the number of objects drops sharply
# beyond 2.50 (3:1) and 2.82 (5:2) AU and is almost zero beyond 3.28 (2:1).
#
# ## d) Distribution in absolute magnitude
#
# 1. We build a histogram of $H$ with a 0.2 mag step. Many $H$ values are given with a 0.1 step, so we put
#    the bin edges halfway between the values, otherwise the histogram has a sawtooth pattern.
# 2. We fit one and two Gaussians and compare $\chi^2$ (the uncertainty of a bin count is $\sqrt N$).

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
# One Gaussian describes the histogram poorly; it has a flat top with two humps:
# the distribution is bimodal. This is selection too: large asteroids ($H \approx 20.5$) are seen
# from far away, while small ones ($H \approx 25$) are found only during close approaches to the Earth.
#
# 3. Diameter from absolute magnitude for albedo $p = 0.1$:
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
# | a) smallest MOID | 2014 AA: 68 km, less than the Earth's radius: the asteroid hit the Earth on January 2, 2014 |
# | b) off the plot at $a < 5$ AU | 12 objects |
# | b) lower boundary | $a(1 + 0.97e) = 0.98$ AU, i.e. the aphelion $Q = a(1+e) \approx 0.98$ AU (the Earth's perihelion) |
# | b) region of higher density | $a(1-e) \approx 1.0$ AU (perihelion at the Earth's orbit) |
# | c) gaps | 1.00, 1.59, 2.08 (weaker 1.41) AU: resonances with the Earth 1:1, 1:2, 1:3, 3:5; steps at 2.50 (3:1) and 2.82 (5:2) with Jupiter |
# | d) distribution of $H$ | bimodal, modes $20.5$ and $25.0$ mag |
# | d) diameters at albedo 0.1 | ≈ 330 m and ≈ 42 m |
