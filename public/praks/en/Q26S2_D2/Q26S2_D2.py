# %% [markdown]
# # Q26S2 · D2. Galactic Networking
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2026/Q26S2D.pdf) · data: `asu.tsv`
#
# We are given a catalog of open clusters (UPK) with Galactic coordinates, distances, numbers of stars
# and ages. We need to map them, compute their tidal radii and find pairs of clusters
# that may be gravitationally bound.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from matplotlib.colors import LogNorm
from scipy.stats import spearmanr
from astropy import units as u
from astropy import constants as const

DATA = ""  # folder with the task files

# %% [markdown]
# 1. We read the data. The separator is `|`; the second line holds the units, so we skip it.

# %%
df = pd.read_csv(DATA + "asu.tsv", sep="|", skiprows=[1])
df.columns = [c.strip() for c in df.columns]
df["ID"] = df["ID"].str.split().str.join(" ")
print(len(df), "clusters")
df.head()

# %% [markdown]
# ## a) Map in the $(X, Y)$ plane
#
# 1. We convert $(l, b, d)$ to Cartesian coordinates ($X$ toward the Galactic center, $Y$ in the direction of rotation):
#
# $$X = d\cos b\cos l,\qquad Y = d\cos b\sin l,\qquad Z = d\sin b.$$
#
# By the statement, the cluster mass is $\mathfrak{M} = N_c\,M_\odot$.

# %%
l = np.radians(df["GLON"].values)
b = np.radians(df["GLAT"].values)
D = df["Dist"].values
X = D * np.cos(b) * np.cos(l)
Y = D * np.cos(b) * np.sin(l)
Z = D * np.sin(b)
M = df["Nc"].values  # in solar masses

fig, ax = plt.subplots(figsize=(7, 7))
sc = ax.scatter(X, Y, c=M, s=20, norm=LogNorm())
ax.plot(0, 0, "*", color="C3", ms=12, label="Sun")
ax.set_aspect("equal")
ax.set_xlabel("$X$, pc")
ax.set_ylabel("$Y$, pc")
ax.legend()
fig.colorbar(sc, ax=ax, shrink=0.8, label=r"$\mathfrak{M}$, $M_\odot$")
plt.show()

# %% [markdown]
# 2. The diameter of the region is the largest distance between two clusters. The matrix of distances
# between all pairs will also be useful later.

# %%
P = np.c_[X, Y, Z]
dist = np.linalg.norm(P[:, None] - P[None, :], axis=2)
print("diameter of the region:", round(dist.max()), "pc")

# %% [markdown]
# The clusters fill a sphere of radius about 1 kpc around the Sun: the catalog contains only objects closer than 1 kpc.
#
# ## b) Number of stars and age

# %%
plt.figure(figsize=(8, 4))
plt.scatter(df["logAge"], df["Nc"], s=15)
plt.yscale("log")
plt.xlabel(r"$\lg(\mathrm{age}/\mathrm{yr})$")
plt.ylabel("$N_c$")
plt.show()

rs, p = spearmanr(df["logAge"], df["Nc"])
print("r_s =", round(rs, 2), ", p =", round(p, 2))

# %% [markdown]
# The points fill a band with no slope, and the Spearman rank correlation coefficient is close to zero:
# there is no correlation. We use a rank coefficient because $N_c$ has a long tail of large clusters.
#
# ## c) Tidal radii
#
# $$r_t = \sqrt[3]{\frac{G\mathfrak{M}}{2(A - B)^2}}.$$

# %%
A = 15.3 * u.km / u.s / u.kpc
B = -11.9 * u.km / u.s / u.kpc
rt = ((const.G * M * u.Msun / (2 * (A - B) ** 2)) ** (1 / 3)).to(u.pc).value

plt.figure(figsize=(8, 4))
plt.hist(rt, bins=25)
plt.xlabel("$r_t$, pc")
plt.ylabel("number of clusters")
plt.show()
print("r_t from", round(rt.min(), 1), "to", round(rt.max(), 1), "pc, median", round(np.median(rt), 1), "pc")

# %% [markdown]
# ## d) Pairs of potentially bound clusters
#
# 1. A pair is bound if the distance is less than $3r_t$ of each of the two clusters, that is,
# $d_{ij} < 3\min(r_{t,i}, r_{t,j})$. The binding is gravitational, so we take the distance
# in space, from $(X, Y, Z)$.

# %%
lim = 3 * np.minimum.outer(rt, rt)
off = ~np.eye(len(df), dtype=bool)  # exclude a cluster paired with itself
link = (dist < lim) & off
print("bound pairs:", link.sum() // 2)
print("clusters in at least one pair:", link.any(axis=1).sum())
print("smallest ratio d / 3r_t:", round((dist / lim)[off].min(), 2))

# %% [markdown]
# There are no bound pairs: even the pair closest to the criterion is 1.2 times farther than the threshold.
#
# ## e) The most massive cluster

# %%
k0 = np.argmax(M)
near = np.where((dist[k0] < 120) & off[k0])[0]  # neighbours within 120 pc, for the picture
print("most massive:", df["ID"][k0], ", M =", round(M[k0]), "M_sun, 3r_t =", round(3 * rt[k0], 1), "pc")
print("bound to it:", link[k0].sum())
print("nearest neighbor at", round(dist[k0][near].min()), "pc")

fig, ax = plt.subplots(figsize=(7, 7))
for j in np.r_[k0, near]:
    col = "C3" if j == k0 else "C0"
    ax.plot(X[j], Y[j], "o", color=col)
    ax.add_patch(plt.Circle((X[j], Y[j]), 3 * rt[j], fill=False, color=col))
    ax.annotate(df["ID"][j], (X[j], Y[j]), xytext=(4, 4), textcoords="offset points", fontsize=8)
ax.set_aspect("equal")
ax.set_xlabel("$X$, pc")
ax.set_ylabel("$Y$, pc")
plt.show()

# %% [markdown]
# In the figure the most massive cluster is red, the neighbors closer than 120 pc are blue, and the circles have radius $3r_t$.
# None of the neighbors falls inside the red circle.
#
# ## Answer
#
# | Part | Result |
# |---|---|
# | a) Diameter of the region | about 2.0 kpc |
# | b) Correlation of $N_c$ and age | none, $r_s = -0.02$ |
# | c) Tidal radii | 2.9–10.9 pc, median 5.5 pc |
# | d) Bound pairs | 0 pairs, 0 clusters |
# | e) Bound to UPK 147 ($449\,M_\odot$, $3r_t = 32.8$ pc) | 0 (nearest neighbor at 70 pc) |
