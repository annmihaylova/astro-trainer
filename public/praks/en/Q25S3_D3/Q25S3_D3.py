# %% [markdown]
# # Q25S3 · D3. An Abellian Group
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2025/Q25S3D.pdf) · data: `abell.tsv`
#
# A catalog of galaxies in the cluster Abell 1882: coordinates, redshifts, masses and the $D_n4000$ index.
# We need to find the barycenter, place the galaxies in space using their redshifts, estimate
# the velocity dispersion and the size of the cluster, build the mass density profile and compare
# $D_n4000$ for galaxies of different mass.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.spatial import cKDTree
from scipy.stats import gaussian_kde
from scipy.signal import savgol_filter

DATA = ""  # folder with the task files

# %% [markdown]
# ## a) Sky map and barycenter
#
# 1. We read the data. Empty cells become `NaN`.

# %%
df = pd.read_csv(DATA + "abell.tsv", sep="\t").apply(pd.to_numeric, errors="coerce")
ra, dec, z = df["RAJ2000"].values, df["DEJ2000"].values, df["zspec"].values
M = 10**df["logMgal"].values  # galaxy masses, M_sun
print(len(df), "galaxies")

# %% [markdown]
# 2. The barycenter is the mass-weighted mean of the coordinates:
# $\alpha_c = \sum \mathfrak M_i\alpha_i / \sum \mathfrak M_i$, and the same for $\delta_c$. The field is small
# and near the equator, so the $(\alpha, \delta)$ axes can be drawn at a 1 : 1 scale without $\cos\delta$.

# %%
ra_c = np.average(ra, weights=M)
dec_c = np.average(dec, weights=M)

plt.figure(figsize=(7, 7))
plt.scatter(ra, dec, s=M / 1e9, alpha=0.5, label="galaxies (area ~ mass)")
plt.plot(ra_c, dec_c, "r+", ms=20, mew=2, label="barycenter")
plt.gca().set_aspect("equal")
plt.gca().invert_xaxis()
plt.xlabel(r"$\alpha$, °")
plt.ylabel(r"$\delta$, °")
plt.legend(loc="upper left")
plt.show()
print("barycenter: α =", round(ra_c, 3), "°, δ =", round(dec_c, 3), "°")

# %% [markdown]
# ## b) Spatial coordinates
#
# 3. The distance comes from the Hubble law ($H_0 = 68$ km/s/Mpc), and the transverse coordinates are the angle
# from the barycenter in radians times the distance:
#
# $$Z = \frac{cz}{H_0},\qquad X = Z\,\Delta\alpha,\qquad Y = Z\,\Delta\delta.$$

# %%
H0 = 68  # km/s/Mpc
c = 299792.458  # km/s
Z = c * z / H0
X = np.radians(ra - ra_c) * Z
Y = np.radians(dec - dec_c) * Z
Zc = np.average(Z, weights=M)

fig, axs = plt.subplots(1, 2, figsize=(9, 6), sharey=True)
for ax, q, name in [(axs[0], X, "X"), (axs[1], Y, "Y")]:
    ax.scatter(q, Z, s=M / 1e9, alpha=0.5)
    ax.plot(0, Zc, "r+", ms=20, mew=2)
    ax.set_aspect("equal")
    ax.set_xlabel(f"${name}$, Mpc")
axs[0].set_ylabel("$Z$, Mpc")
plt.show()
print("Z_c =", round(Zc, 1), "Mpc")

# %% [markdown]
# The "comb" in $Z$ comes from the precision of the data: $z$ is given to three decimal places, and a step of 0.001
# in $z$ is 4.4 Mpc in $Z$. Besides, $Z$ is not the true distance: the peculiar radial velocities of the galaxies
# add to the Hubble velocity, so the cluster looks stretched along the line of sight.
# The distributions in $X$ and $Y$ are similar.
#
# ## c) Velocity dispersion, radius and the velocity $v_g$
#
# 4. The radial velocity dispersion is $\sigma_{v_r} = c\,\sigma_z$ (we take $cz$ directly as the radial
# velocity). The uncertainty of the standard deviation is $\sigma/\sqrt{2(N-1)}$.

# %%
s_vr = c * np.std(z)
print("σ_vr =", round(s_vr), "±", round(s_vr / np.sqrt(2 * (len(z) - 1))), "km/s")

# %% [markdown]
# 5. Radius: we approximate the distribution in the plane of the sky by a spherical Gaussian, and its $\sigma$ is
# the mean over the two axes: $r = \sqrt{(\sigma_X^2 + \sigma_Y^2)/2}$.
#
# 6. The velocity $v_g$. The spread in $Z$ is made up of the depth of the cluster (for a sphere it equals $r$)
# and the shift due to the peculiar radial velocity $v_{gr}/H_0$:
# $\sigma_Z^2 = r^2 + (v_{gr}/H_0)^2$. For a sphere the velocities along the three axes are the same, so
# $v_g = \sqrt3\,v_{gr}$.

# %%
r = np.sqrt((X.var() + Y.var()) / 2)
v_g = np.sqrt(3) * H0 * np.sqrt(Z.var() - r**2)
print("r =", round(r, 2), "Mpc")
print("v_g =", round(v_g), "km/s")

# %% [markdown]
# ## d) Surface mass density profile
#
# 7. For each galaxy we compute $\Sigma_N = \sum_{i=1}^N \mathfrak M_i / (\pi d_N^2)$ over the $N$ nearest
# neighbors in the $XY$ plane and take $\log\Sigma = \frac12(\log\Sigma_4 + \log\Sigma_5)$. The neighbors
# are found by `cKDTree`: a query with $k = 6$ returns the galaxy itself and 5 neighbors. We show the trend
# with a Savitzky–Golay filter (a window of 51 points).

# %%
d, idx = cKDTree(np.column_stack([X, Y])).query(np.column_stack([X, Y]), k=6)
S4 = M[idx[:, 1:5]].sum(axis=1) / (np.pi * d[:, 4]**2)
S5 = M[idx[:, 1:6]].sum(axis=1) / (np.pi * d[:, 5]**2)
logS = (np.log10(S4) + np.log10(S5)) / 2
R = np.sqrt(X**2 + Y**2)
o = np.argsort(R)

plt.figure(figsize=(8, 4))
plt.scatter(R, logS, s=10, alpha=0.5, label="galaxies")
plt.plot(R[o], savgol_filter(logS[o], 51, 3), "orange", lw=2, label="smoothed mean")
plt.xlabel("$R$, Mpc")
plt.ylabel(r"$\log\Sigma$, $\Sigma$ in $\mathfrak{M}_\odot$/Mpc$^2$")
plt.legend()
plt.show()

# %% [markdown]
# The profile has several density spikes: the cluster has several dense "cores", so it formed
# by the merger of several groups of galaxies.
#
# 8. The characteristic radius $R_e$ is the radius of the circle around the barycenter that contains half of the galaxy mass.

# %%
Re = np.interp(0.5, np.cumsum(M[o]) / M.sum(), R[o])
print("R_e =", round(Re, 2), "Mpc")

# %% [markdown]
# ## e) $D_n4000$ for three mass ranges
#
# 9. We use kernel density estimation, `gaussian_kde`. The curves are normalized together: the area
# under each equals the fraction of galaxies in that range.

# %%
dn, lm = df["Dn4000"].values, df["logMgal"].values
has = np.isfinite(dn)
x = np.linspace(0.5, 3, 500)
plt.figure(figsize=(8, 4))
for m, lab in [(lm < 9.5, "log M < 9.5"), ((lm >= 9.5) & (lm <= 10.5), "9.5 ≤ log M ≤ 10.5"), (lm > 10.5, "log M > 10.5")]:
    sel = dn[m & has]
    plt.plot(x, len(sel) / has.sum() * gaussian_kde(sel)(x), label=lab)
plt.xlabel("$D_n4000$")
plt.ylabel("density")
plt.legend()
plt.show()

# %% [markdown]
# Low-mass galaxies have a broad distribution peaking near 1.3–1.4, massive ones have a narrow
# peak near 1.9, and intermediate ones have both humps. This reflects a difference in stellar populations: 4000 Å is roughly
# the Balmer jump, and the index grows as the population ages. In massive galaxies the stars
# are older on average.
#
# ## Answer
#
# | Quantity | Value |
# |---|---|
# | Barycenter | $\alpha_c = 213.663°$, $\delta_c = -0.387°$ |
# | $Z_c$ | $611.7$ Mpc |
# | $\sigma_{v_r}$ | $622 \pm 19$ km/s |
# | Radius $r$ | $2.6$ Mpc |
# | $v_g$ | $\approx 1.0\cdot10^3$ km/s |
# | Characteristic radius $R_e$ | $1.84$ Mpc |
# | $D_n4000$ | grows with galaxy mass: older stellar population |
