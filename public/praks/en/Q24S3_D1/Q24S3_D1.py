# %% [markdown]
# # Q24S3 · D1. Near & White
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2024/Q24S3D.pdf) · data: `WD.csv`
#
# A catalog of white dwarfs near the Sun: coordinates, parallaxes, proper motions, and for some of
# the stars the temperature, mass and space velocity. We need to look at the parallax
# errors, plot a map and radial profiles, estimate the number density of white dwarfs,
# say something about the overall motion of the sample and plot the mass–radius relation.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
import astropy.units as u
from astropy.coordinates import SkyCoord, Distance
from astropy.constants import sigma_sb, L_sun

DATA = ""  # folder with the task files

# %% [markdown]
# 1. We read the catalog.

# %%
df = pd.read_csv(DATA + "WD.csv")
print(len(df), "stars")
df.head()

# %% [markdown]
# ## 1. Relative parallax error
#
# 1. Objects with parallax below 5 mas (farther than 200 pc) clearly stand out from the sample:
# they are outliers, and we remove them.
# 2. We plot $\sigma_\pi/\pi$ against $\pi$ on logarithmic axes, where the picture is clearer.

# %%
print("outliers with π < 5 mas:", (df["parallax"] < 5).sum())
df = df[~(df["parallax"] < 5)].copy()

plt.figure(figsize=(8, 4))
plt.scatter(df["parallax"], df["Dparallax"] / df["parallax"], s=1, alpha=0.5)
plt.xscale("log")
plt.yscale("log")
plt.xlabel(r"$\pi$, mas")
plt.ylabel(r"$\sigma_\pi / \pi$")
plt.show()

# %% [markdown]
# The upper bound of the relative error falls quickly as the parallax grows: distant
# (and therefore faint) stars have larger errors. Below the bound the points fill the whole region: the catalog
# is compiled from many sources with different accuracy.
#
# ## 2. Map in the $(X, Y)$ plane
#
# We convert $(\alpha, \delta, d = 1/\pi)$ to Galactic coordinates with `astropy`:
# it directly gives Cartesian $X$ (toward the Galactic center), $Y$ (along the rotation), $Z$ (toward the north pole).

# %%
df["dist"] = 1000 / df["parallax"]
ok = df["icrsra"].notna() & df["dist"].notna()  # a few stars lack coordinates
g = SkyCoord(df.loc[ok, "icrsra"].tolist(), df.loc[ok, "icrsdec"].tolist(), unit=(u.hourangle, u.deg),
             distance=Distance(df.loc[ok, "dist"].values, u.pc)).galactic
df.loc[ok, "X"], df.loc[ok, "Y"], df.loc[ok, "Z"] = g.cartesian.xyz.to(u.pc).value

plt.figure(figsize=(7, 7))
plt.scatter(df["X"], df["Y"], s=0.5, alpha=0.5)
plt.gca().set_aspect("equal")
plt.xlabel("$X$, pc")
plt.ylabel("$Y$, pc")
plt.show()

# %% [markdown]
# A uniform neighborhood about 100 pc in radius: there are no noticeable clumps or voids.
#
# ## 3. Radial profiles
#
# 1. Histograms of the number of objects by distance in the $(X, Y)$ plane and by the full distance $r$.

# %%
fig, axs = plt.subplots(1, 2, figsize=(12, 4))
axs[0].hist(np.hypot(df["X"], df["Y"]).dropna(), bins=50)
axs[0].set_xlabel(r"$\sqrt{X^2+Y^2}$, pc")
axs[0].set_title("surface profile")
axs[1].hist(df["dist"].dropna(), bins=50)
axs[1].set_xlabel("$r$, pc")
axs[1].set_title("volume profile")
axs[0].set_ylabel("number of objects")
plt.show()

# %% [markdown]
# 2. For a uniform distribution with number density $n$, the number of objects in a shell is
# $dN/dr = n \cdot 4\pi r^2 \propto r^2$, while the surface profile is less simple
# (a ball projected onto a plane). The cumulative distribution is more convenient: for a uniform one
# $N(<r) \propto r^3$, which on logarithmic axes is a straight line with slope 3. We fit the slope.

# %%
r = np.sort(df["dist"].dropna().values)
N = np.arange(1, len(r) + 1)
k, b = np.polyfit(np.log(r), np.log(N), 1)

plt.figure(figsize=(8, 4))
plt.loglog(r, N, label="data")
plt.loglog(r, np.exp(b) * r ** k, "r", label="line")
plt.xlabel("$r$, pc")
plt.ylabel("$N(<r)$")
plt.legend()
plt.show()
print("slope:", round(k, 2))

# %% [markdown]
# The exponent is close to 3: the volume distribution is close to uniform. The surface profile
# will not be constant in this case.
#
# ## 4. Mean number density
#
# The number of objects divided by the volume of the ball out to the most distant of them.

# %%
n = len(r) / (4 / 3 * np.pi * r.max() ** 3)
print("n =", np.format_float_scientific(n, 1), "pc^-3")

# %% [markdown]
# The number density of all stars near the Sun is of order $0.1$ pc$^{-3}$, so white dwarfs
# make up a few percent of the stars.
#
# ## 5. Overall motion of the sample
#
# We draw the space velocities of the stars that have them as arrows in three projections.

# %%
v = df.dropna(subset=["velX", "velY", "velZ", "X"])
fig, axs = plt.subplots(1, 3, figsize=(15, 5))
for ax, (a, c) in zip(axs, [("X", "Y"), ("X", "Z"), ("Y", "Z")]):
    ax.quiver(v[a], v[c], v["vel" + a], v["vel" + c], scale=1000, width=0.003)
    ax.set_xlabel(f"${a}$, pc")
    ax.set_ylabel(f"${c}$, pc")
    ax.set_aspect("equal")
plt.show()
print("stars with velocities:", len(v))
print("mean |v| along the axes:", v[["velX", "velY", "velZ"]].abs().mean().round(1).tolist(), "km/s")

# %% [markdown]
# The velocity directions are random, and all three components are of the same order (20–26 km/s). With such
# data no distinct streams are visible, and there are probably none.
#
# ## 6. Mass and radius
#
# The catalog has no radii. We estimate them from the Stefan–Boltzmann law $L = 4\pi R^2\sigma T^4$,
# and the luminosity from the absolute magnitude: $M = G + 5 - 5\lg d$, $L/L_\odot = 10^{-0.4(M - 4.8)}$.
# We use the $G$ magnitude in place of the bolometric one: for white dwarfs with $T$ of 5–10 thousand K most of the
# radiation falls into the broad $G$ band.

# %%
L = 10 ** (-0.4 * (df["G"] + 5 - 5 * np.log10(df["dist"]) - 4.8)) * L_sun.value
R = np.sqrt(L / (4 * np.pi * sigma_sb.value * df["teff"] ** 4)) / 1e3  # km

plt.figure(figsize=(8, 4))
plt.scatter(df["mass"], R, s=1, alpha=0.3)
plt.ylim(0, 25000)
plt.xlabel(r"$M$, $M_\odot$")
plt.ylabel("$R$, km")
plt.show()

# %% [markdown]
# The radius of a white dwarf decreases as its mass grows: from 11–12 thousand km at $0.3$–$0.4\,M_\odot$
# to 2–3 thousand km near $1.2\,M_\odot$. This is what a degenerate gas should do: the more massive
# the white dwarf, the more it is compressed.
#
# ## Answer
#
# | Item | Result |
# |---|---|
# | 1 | The upper bound of $\sigma_\pi/\pi$ falls quickly as the parallax grows; below it the points fill the region densely (a catalog from many sources) |
# | 2 | A uniform neighborhood ~100 pc in radius around the Sun |
# | 3 | $N(<r) \propto r^{2.85}$, the exponent is close to 3: the distribution is close to uniform |
# | 4 | $n \approx 4\cdot10^{-3}$ pc$^{-3}$ versus ~0.1 pc$^{-3}$ for all stars |
# | 5 | No distinct streams are visible; there are probably none |
# | 6 | The radius decreases as the mass grows |
