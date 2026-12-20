# %% [markdown]
# # Q26S3 · D1. Hand-Pulled Noodles, Chen Style
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2026/Q26S3D.pdf) · data: `XYZ.txt`
#
# We are given heliocentric Cartesian coordinates of Cepheids. Cepheids are young and trace the disk well,
# so they show how the Galactic disk is warped. We need to make maps of the number of objects
# and of the median $Z$ in cells, and to find the slope of $Z(Y)$ in strips.

# %%
import numpy as np
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.optimize import curve_fit
from scipy.stats import binned_statistic_2d

DATA = ""  # folder with the task files

# %% [markdown]
# ## a) Selection
#
# 1. We read the data (three columns, kpc) and keep the objects inside the given limits.

# %%
X, Y, Z = np.loadtxt(DATA + "XYZ.txt", unpack=True)
ok = (X >= -12) & (X <= 10) & (Y >= -15) & (Y <= 15) & (Z >= -5) & (Z <= 5)
X, Y, Z = X[ok], Y[ok], Z[ok]
print("total", len(ok), "Cepheids, kept", ok.sum())

# %% [markdown]
# ## b) Map in the $(X, Y)$ plane
#
# We limit the color scale to $\pm1$ kpc, otherwise a few points with large $|Z|$ would "eat up" the whole palette.

# %%
fig, ax = plt.subplots(figsize=(7, 8))
sc = ax.scatter(X, Y, c=Z, s=6, cmap="coolwarm", vmin=-1, vmax=1)
ax.plot(0, 0, "*", color="k", ms=10, label="Sun")
ax.set_aspect("equal")
ax.set_xlabel("$X$, kpc")
ax.set_ylabel("$Y$, kpc")
ax.legend(loc="upper left")
fig.colorbar(sc, ax=ax, shrink=0.7, label="$Z$, kpc")
plt.show()

# %% [markdown]
# Near the Sun the Cepheids lie in the plane ($Z\approx0$). Toward the anticenter ($X<0$), at $Y>0$
# the points are mostly red ($Z>0$), and at $Y<0$ they are blue ($Z<0$). This is the warp of the disk.
#
# ## c) Number of objects in $2\times2$ kpc cells

# %%
xe = np.arange(-12, 10.1, 2)
ye = np.arange(-15, 15.1, 2)
cnt = binned_statistic_2d(X, Y, None, "count", bins=[xe, ye]).statistic

fig, ax = plt.subplots(figsize=(7, 8))
im = ax.pcolormesh(xe, ye, np.where(cnt > 0, cnt, np.nan).T)
ax.set_aspect("equal")
ax.set_xlabel("$X$, kpc")
ax.set_ylabel("$Y$, kpc")
fig.colorbar(im, ax=ax, shrink=0.7, label="Cepheids per cell")
plt.show()

# %% [markdown]
# Most Cepheids are in the cells near the Sun: the catalog is incomplete, and distant stars are lost.
# Empty cells are shown in white.
#
# ## d) Median $Z$ in cells
#
# We do not show cells with fewer than 3 objects: a median of 1–2 points means nothing.

# %%
zmed = binned_statistic_2d(X, Y, Z, "median", bins=[xe, ye]).statistic
zmed[cnt < 3] = np.nan

fig, ax = plt.subplots(figsize=(7, 8))
im = ax.pcolormesh(xe, ye, zmed.T, cmap="coolwarm", vmin=-1, vmax=1)
ax.set_aspect("equal")
ax.set_xlabel("$X$, kpc")
ax.set_ylabel("$Y$, kpc")
fig.colorbar(im, ax=ax, shrink=0.7, label="median $Z$, kpc")
plt.show()

# %% [markdown]
# At $X<-4$ kpc the median $Z$ grows from negative values at $Y<0$ to positive ones at $Y>0$.
# Near the Sun and closer to the center $Z\approx 0$.
#
# ## e) Slope of $Z(Y)$ in strips
#
# 1. The strips run along $Y$ and are 2 kpc wide in $X$ (the same limits as the cells): this is how
# we read the words "neglect the difference in $X$ within a strip".
# 2. In each strip with at least 20 objects we fit a straight line $Z = Z_0 + bY$. The typical $X$ is
# the mean $X$ of the strip, the uncertainties of the coefficients come from `pcov`.

# %%
def line(y, Z0, b):
    return Z0 + b * y

rows = []
print(" strip X, kpc    N    <X>     Z0, kpc           b")
for x1, x2 in zip(xe[:-1], xe[1:]):
    s = (X >= x1) & (X < x2)
    if s.sum() < 20:
        print(f"[{x1:4.0f},{x2:4.0f})  {s.sum():4d}  skipped")
        continue
    popt, pcov = curve_fit(line, Y[s], Z[s])
    ez0, eb = np.sqrt(np.diag(pcov))
    rows.append([x1, X[s].mean(), *popt, ez0, eb])
    print(f"[{x1:4.0f},{x2:4.0f})  {s.sum():4d}  {X[s].mean():5.2f}  {popt[0]:6.2f} ± {ez0:.2f}  {popt[1]:6.3f} ± {eb:.3f}")
x1s, xm, z0, b, ez0, eb = np.array(rows).T

# %%
fig, ax = plt.subplots(1, 2, figsize=(10, 4))
ax[0].errorbar(xm, z0, ez0, fmt="o", capsize=3)
ax[0].set_ylabel("$Z_0$, kpc")
ax[1].errorbar(xm, b, eb, fmt="o", capsize=3, color="C1")
ax[1].set_ylabel("$b$")
for a in ax:
    a.axhline(0, color="gray", lw=1)
    a.set_xlabel(r"$\langle X\rangle$ of the strip, kpc")
plt.tight_layout()
plt.show()

# %% [markdown]
# The slope $b$ is positive and grows toward the anticenter: from $\approx0.015$ at $X = 3$–7 kpc to
# $\approx0.05$ at $X\approx-3\ldots-5$ kpc. Over 10 kpc in $Y$ the disk there rises
# by half a kiloparsec: toward $Y>0$ it bends up, toward $Y<0$ down. The outermost strip has few points,
# and its uncertainty is large. $Z_0$ becomes negative at $X<-4$ kpc.
#
# ## f) $Z(Y)$ in strips
#
# The $Z$ axis is cut at $\pm2$ kpc so that the slope is visible.

# %%
fig, axs = plt.subplots(4, 3, figsize=(10, 10), sharex=True, sharey=True)
axs = axs.ravel()
yy = np.array([-15, 15])
for a, x1, z0k, bk in zip(axs, x1s, z0, b):
    s = (X >= x1) & (X < x1 + 2)
    a.scatter(Y[s], Z[s], s=4, alpha=0.6)
    a.plot(yy, line(yy, z0k, bk), "r")
    a.set_title(f"$X$ from {x1:.0f} to {x1 + 2:.0f} kpc", fontsize=9)
for a in axs[len(x1s):]:
    a.axis("off")
axs[0].set_ylim(-2, 2)
fig.supxlabel("$Y$, kpc")
fig.supylabel("$Z$, kpc")
plt.tight_layout()
plt.show()

# %% [markdown]
# ## Answer
#
# After the selection **1698** Cepheids remain.
#
# | Strip $X$, kpc | $N$ | $\langle X\rangle$, kpc | $Z_0$, kpc | $b$ |
# |---|---|---|---|---|
# | [−10, −8) | 20 | −9.01 | $-0.57 \pm 0.22$ | $0.014 \pm 0.037$ |
# | [−8, −6) | 57 | −6.89 | $-0.33 \pm 0.12$ | $0.039 \pm 0.018$ |
# | [−6, −4) | 147 | −4.82 | $-0.19 \pm 0.04$ | $0.054 \pm 0.007$ |
# | [−4, −2) | 209 | −2.94 | $-0.12 \pm 0.03$ | $0.053 \pm 0.006$ |
# | [−2, 0) | 305 | −1.04 | $-0.05 \pm 0.03$ | $0.033 \pm 0.005$ |
# | [0, 2) | 428 | 0.98 | $-0.06 \pm 0.02$ | $0.019 \pm 0.004$ |
# | [2, 4) | 285 | 2.88 | $-0.05 \pm 0.03$ | $0.015 \pm 0.005$ |
# | [4, 6) | 129 | 4.87 | $-0.06 \pm 0.07$ | $0.015 \pm 0.009$ |
# | [6, 8) | 69 | 6.90 | $-0.09 \pm 0.14$ | $0.016 \pm 0.017$ |
# | [8, 10) | 38 | 8.94 | $0.17 \pm 0.31$ | $0.004 \pm 0.043$ |
#
# Uncertainties from the fit. The strip $[-12, -10)$ is skipped: it has fewer than 20 objects.
