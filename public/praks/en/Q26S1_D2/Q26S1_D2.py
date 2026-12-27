# %% [markdown]
# # Q26S1 · D2. Voids Don't Play Hockey
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2026/Q26S1D.pdf) · data: `apjs417480t3_mrt.txt`
#
# Given the 2MRS catalog of about 43 thousand galaxies with coordinates, $K_s$ magnitudes, types and radial
# velocities $cz$, plot the redshift distributions, the "hockey puck" and the number of galaxies per square degree
# versus Galactic latitude, and count the spiral galaxies.

# %%
import numpy as np
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from astropy.table import Table

DATA = ""  # folder with the task files

# %% [markdown]
# ## a) Redshift distributions
#
# The redshift is $z = cz/c$.

# %%
cat = Table.read(DATA + "apjs417480t3_mrt.txt", format="ascii.mrt").to_pandas()
Kt = cat["Ktmag"].values
cz = cat["cz"].values.astype(float)
print(len(cat), "galaxies, Ktmag down to", Kt.max())

# %%
z = cz / 299792.458
bins = np.linspace(0, 0.1, 101)
plt.figure(figsize=(8, 4))
for m, lab in [(np.isfinite(Kt), "all"), (Kt < 11, "Ktmag < 11"), (Kt < 9, "Ktmag < 9")]:
    plt.hist(z[m], bins=bins, histtype="step", lw=1.5, label=lab)
    print(lab, ": N =", m.sum(), ", median z =", round(np.median(z[m]), 4))
plt.xlabel("$z$")
plt.ylabel("number of galaxies")
plt.legend()
plt.show()

# %% [markdown]
# The brighter the limit, the closer the galaxies: distant ones get into the sample only if they are very luminous.
# This is why the number of galaxies drops beyond the maximum, although there are no fewer of them in space. Individual peaks
# are large clusters and superclusters.
#
# ## b) The "hockey puck"
#
# We use $cz$ instead of distance. In Galactic coordinates
#
# $$X = cz\cos b\cos l,\qquad Y = cz\cos b\sin l,\qquad Z = cz\sin b.$$
#
# We keep galaxies with $cz\cos b \le 15\,000$ km/s (distance from the axis) and $|Z| \le 4\,000$ km/s
# (distance from the Galactic plane). Galaxies with $cz \le 0$ are dropped.

# %%
l, b = np.radians(cat["GLON"].values), np.radians(cat["GLAT"].values)
X = cz * np.cos(b) * np.cos(l)
Y = cz * np.cos(b) * np.sin(l)
Z = cz * np.sin(b)
puck = (cz > 0) & (cz * np.cos(b) <= 15000) & (np.abs(Z) <= 4000)
print("in the puck:", puck.sum(), "galaxies")

plt.figure(figsize=(7, 7))
plt.scatter(X[puck] / 1000, Y[puck] / 1000, s=0.3, c="k", alpha=0.5)
plt.gca().set_aspect("equal")
plt.xlabel(r"$X$ (toward the Galactic center), $10^3$ km/s")
plt.ylabel(r"$Y$ (toward $l = 90°$), $10^3$ km/s")
plt.show()

# %% [markdown]
# The galaxies gather in filaments and walls with empty regions (voids) between them. There are fewer points toward the edge
# because distant faint galaxies did not make it into the catalog.
#
# ## c) Surface density versus latitude
#
# The strip $b_1 \le |b| < b_2$ in both hemispheres has an area of
#
# $$S = 4\pi(\sin b_2 - \sin b_1)\left(\frac{180}{\pi}\right)^2\ \text{sq. deg}.$$

# %%
edges = np.arange(0, 91, 5)
S = 4 * np.pi * (np.sin(np.radians(edges[1:])) - np.sin(np.radians(edges[:-1]))) * (180 / np.pi)**2
absb = np.abs(cat["GLAT"].values)

plt.figure(figsize=(8, 4))
for lim in [9, 10, 11, 12]:
    dens = np.histogram(absb[Kt < lim], bins=edges)[0] / S
    plt.plot(edges[:-1] + 2.5, dens, "o-", ms=4, label=f"Ktmag < {lim}")
    print("Ktmag <", lim, ": at |b| > 10° from", round(dens[2:].min(), 2), "to", round(dens[2:].max(), 2), "gal./sq. deg")
plt.yscale("log")
plt.xlabel("$|b|$, °")
plt.ylabel("galaxies per sq. degree")
plt.legend(loc="lower center", bbox_to_anchor=(0.5, 1.0), ncol=4)
plt.show()

# %% [markdown]
# * The strip $|b| < 5°$ is empty. The zone of avoidance near the Galactic plane was left out of the catalog because of
#   strong extinction and too many stars.
# * In the $5°$–$10°$ strip some galaxies are lost for the same reason.
# * Farther out the density is almost constant: extinction is small in the near IR, and on average galaxies are spread
#   isotropically. The strips near the pole are small, so one rich cluster noticeably raises the density.
# * When the limit is 1 magnitude fainter, there are 4–5 times more galaxies, as for a uniform
#   distribution ($N \propto 10^{0.6m}$). From `< 11` to `< 12` the growth is smaller because the catalog
#   ends at 11.75.
#
# ## d) How many spiral galaxies
#
# The type code starts with a number $T$, which runs from 1 to 9 for spirals from Sa to Sm.

# %%
T = cat["type"].str.strip().str.extract(r"^(-?\d+)")[0].astype(int)
print("spirals (T = 1…9):", ((T >= 1) & (T <= 9)).sum(), "of", len(cat))
print("type unknown (T = 98):", (T == 98).sum())

# %% [markdown]
# ## Answer
#
# | Part | Result |
# |---|---|
# | a) | median $z$: 0.0070 (`Ktmag < 9`, 1367 galaxies), 0.0213 (`< 11`, 20682), 0.0280 (all, 43533) |
# | b) | a "puck" of 19502 galaxies: filaments, walls and empty regions (voids) |
# | c) | $\lvert b\rvert < 5°$ empty, 5–10° lower, almost constant above that; for `Ktmag < 12` 1.1–1.4 gal./sq. deg (up to 1.9 near the pole), for `< 9` 0.02–0.08 |
# | d) | 12754 spiral galaxies, $T = 1\ldots9$ (the type of another 17611 galaxies is unknown) |
