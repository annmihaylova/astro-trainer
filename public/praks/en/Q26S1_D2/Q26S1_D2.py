# %% [markdown]
# # Q26S1 · D2. Voids Don't Play Hockey
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2026/Q26S1D.pdf) · data: `apjs417480t3_mrt.txt`
#
# The 2MASS Redshift Survey (2MRS) catalog: about 43 thousand galaxies with coordinates,
# $K_s$-band magnitudes, morphological type and radial velocity $cz$. We need to plot the
# redshift distributions and the "hockey puck", find how the number of galaxies per square degree
# depends on Galactic latitude, and count the spiral galaxies.

# %%
import numpy as np
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from astropy.table import Table

DATA = ""  # folder with the task files

# %% [markdown]
# ## a) Redshift distributions
#
# 1. We read the data. The file is in the AAS machine-readable format (MRT), which `astropy` reads directly.

# %%
cat = Table.read(DATA + "apjs417480t3_mrt.txt", format="ascii.mrt").to_pandas()
Kt = cat["Ktmag"].values
cz = cat["cz"].values.astype(float)
print(len(cat), "galaxies, Ktmag down to", Kt.max())

# %% [markdown]
# 2. The redshift is $z = cz/c$. We plot histograms for the whole catalog and for two subsamples.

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
# The brighter the limit, the closer the galaxies: distant galaxies are seen only if they are very luminous
# (flux selection). This is why the histograms have a maximum beyond which the number of galaxies drops,
# even though there are no fewer of them in space. Individual peaks are large clusters
# and superclusters at particular distances.
#
# ## b) The "hockey puck"
#
# 3. Instead of distance we use $cz$ (Hubble's law). In Galactic coordinates
#
# $$X = cz\cos b\cos l,\qquad Y = cz\cos b\sin l,\qquad Z = cz\sin b.$$
#
# We keep galaxies with $cz\cos b \le 15\,000$ km/s (distance from the axis) and $|Z| \le 4\,000$ km/s
# (from the Galactic plane) and plot $(X, Y)$. Galaxies with $cz \le 0$ are dropped.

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
# The galaxies are gathered into filaments and walls with empty regions, or voids, between them, hence the title of the problem.
# There are fewer points toward the edge: distant faint galaxies did not make it into the catalog.
#
# ## c) Surface density versus latitude
#
# 4. We cut the sky into strips in $|b|$, 5° wide. The strip $b_1 \le |b| < b_2$ (both hemispheres) has an area of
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
# * The strip $|b| < 5°$ is empty: the zone of avoidance near the Galactic plane is not included in the catalog,
#   because the extinction there is too strong and there are too many stars.
# * In the $5°$–$10°$ strip the density is lower: some galaxies are lost to extinction and stars.
# * Further out the density is almost constant: in the near IR the extinction is small, and on average galaxies
#   are distributed isotropically over the sky. Near the pole the strips are small, so a single rich
#   cluster noticeably raises the density.
# * When the limit is made 1 magnitude fainter, the number of galaxies grows by a factor of 4–5, as for
#   a uniform distribution ($N \propto 10^{0.6m}$). From `< 11` to `< 12` the growth is smaller: the catalog
#   ends at 11.75.
#
# ## d) How many spiral galaxies
#
# 5. The type is written as a code: it starts with the number $T$ (1–9 are spirals from Sa to Sm), followed by letters.
# We extract the number at the start of the string (possibly with a minus sign) and count $T$ from 1 to 9.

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
# | c) | $|b| < 5°$ empty, 5–10° lower, almost constant above that; for `Ktmag < 12` 1.1–1.4 gal./sq. deg (up to 1.9 near the pole), for `< 9` 0.02–0.08 |
# | d) | spiral galaxies with $T = 1\ldots9$: **12754** (not counting 17611 galaxies of unknown type) |
