# %% [markdown]
# # Q26S3 · D2. Wild Duck, Peking Style
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2026/Q26S3D.pdf) · data: `cluster.tsv`
#
# We are given a Gaia sample in a circle of radius $90'$ around $\alpha = 01^h57^m41^s$, $\delta = +37^\circ47.1'$
# (the open cluster NGC 752 is there). We need to separate the cluster by proper motions
# and parallaxes, find its distance, make a map and a density profile, and check
# whether the bright stars are concentrated toward the center.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.optimize import curve_fit
from astropy.coordinates import SkyCoord
from astropy.stats import sigma_clip

DATA = ""  # folder with the task files

# %% [markdown]
# 1. We read the data. The separator is `;`, the second line holds the units. Stars without parallax
# or proper motion (empty fields) are dropped.

# %%
df = pd.read_csv(DATA + "cluster.tsv", sep=";", skiprows=[1], index_col=0)
df = df.apply(pd.to_numeric, errors="coerce").dropna().reset_index(drop=True)
print(len(df), "stars with full astrometry")

# %% [markdown]
# ## a) Proper motion diagram
#
# 1. The diagram shows a compact clump near $(9.8;\ -11.7)$ mas/yr: this is the cluster.
# Field stars sit near zero. We select the clump with a circle of radius 1 mas/yr and recompute
# the center of the circle several times as the median of the stars inside it.

# %%
pm0 = np.array([9.8, -11.7])
for _ in range(10):
    sel = np.hypot(df["pmRA"] - pm0[0], df["pmDE"] - pm0[1]) < 1
    pm0 = np.array([df["pmRA"][sel].median(), df["pmDE"][sel].median()])
print("clump center: (", round(pm0[0], 2), ";", round(pm0[1], 2), ") mas/yr, stars in the circle:", sel.sum())

fig, ax = plt.subplots(figsize=(6, 6))
ax.scatter(df["pmRA"], df["pmDE"], s=2, alpha=0.05, color="k")
ax.add_patch(plt.Circle(pm0, 1, fill=False, color="C3", label="selected region"))
ax.set_xlim(-5, 15)
ax.set_ylim(-17, 3)
ax.set_aspect("equal")
ax.set_xlabel(r"$\mu_\alpha\cos\delta$, mas/yr")
ax.set_ylabel(r"$\mu_\delta$, mas/yr")
ax.legend(loc="upper right")
plt.show()

# %% [markdown]
# ## b) Distance
#
# 1. We look at the parallaxes of the stars in the circle.

# %%
plx = df["Plx"][sel]
plt.figure(figsize=(8, 4))
plt.hist(plx, bins=np.arange(-1, 5, 0.05))
plt.xlabel(r"$\varpi$, mas")
plt.ylabel("number of stars")
plt.show()

# %% [markdown]
# Most stars are in a narrow peak near 2.25 mas, the rest are field stars that happen to share
# the motion.
#
# 2. We isolate the peak by discarding points more than $3\sigma$ from the mean for as long as there are any (`sigma_clip`).
# The distance is $d = 1000/\langle\varpi\rangle$, the uncertainty of the mean is $\sigma/\sqrt{N}$.

# %%
good = ~sigma_clip(plx.values, sigma=3, maxiters=None).mask
lo, hi = plx.values[good].min(), plx.values[good].max()
mem = sel & (df["Plx"] >= lo) & (df["Plx"] <= hi)
p = df["Plx"][mem]
ep = p.std() / np.sqrt(len(p))
d = 1000 / p.mean()
print("group:", round(lo, 2), "<= plx <=", round(hi, 2), "mas, cluster members", mem.sum())
print("plx =", round(p.mean(), 3), "±", round(ep, 3), "mas")
print("d =", round(d), "±", round(d * ep / p.mean()), "pc")

# %% [markdown]
# The statistical uncertainty is about 1 pc. Gaia parallaxes also have a systematic zero-point error
# of about 0.02 mas, which gives $\pm4$ pc. Result: $d = 443 \pm 4$ pc.
#
# ## c) Sky map
#
# 1. The field is small ($3^\circ$), so we plot flat offsets from the field center:
# $\xi = (\alpha - \alpha_0)\cos\delta_0$, $\eta = \delta - \delta_0$. East is to the left, the $\xi$ axis
# is inverted. The area of a circle grows with brightness.

# %%
c0 = SkyCoord("01h57m41s", "+37d47.1m")
a0, d0 = c0.ra.deg, c0.dec.deg
xi = (df["RA_ICRS"].values - a0) * np.cos(np.radians(d0)) * 60  # arcmin
eta = (df["DE_ICRS"].values - d0) * 60
br = df["Gmag"] < 15
size = 4 * (15.5 - df["Gmag"]) ** 2

fig, ax = plt.subplots(figsize=(7, 7))
f = br & ~mem
ax.scatter(xi[f], eta[f], s=size[f], facecolor="none", edgecolor="gray", lw=0.6, label="field")
f = br & mem
ax.scatter(xi[f], eta[f], s=size[f], color="C0", label="cluster")
ax.set_aspect("equal")
ax.invert_xaxis()
ax.set_xlabel(r"$\xi$ (east), arcmin")
ax.set_ylabel(r"$\eta$ (north), arcmin")
ax.legend(loc="upper right")
plt.show()

# %% [markdown]
# The cluster stars are gathered slightly west of the field center but spread widely: NGC 752 is nearby
# and old, so it is large on the sky and loose.
#
# ## d) Center and density profile
#
# 1. The cluster center is the median of the members' coordinates.

# %%
cx, cy = np.median(xi[mem]), np.median(eta[mem])
cc = SkyCoord(a0 + cx / 60 / np.cos(np.radians(d0)), d0 + cy / 60, unit="deg")
print("cluster center:", cc.to_string("hmsdms", precision=0))
r = np.hypot(xi - cx, eta - cy)

# %% [markdown]
# 2. We compute the density in rings $5'$ wide, with the Poisson uncertainty $\sqrt{N}$. The cluster center
# is offset from the field center by $9'$, so we take rings out to $80'$: beyond that they leave the field.

# %%
edges = np.arange(0, 81, 5)
rc = (edges[:-1] + edges[1:]) / 2
area = np.pi * (edges[1:] ** 2 - edges[:-1] ** 2)

def profile(s):
    N = np.histogram(r[s], edges)[0]
    return N / area, np.sqrt(np.maximum(N, 1)) / area

sig, esig = profile(mem)

# %% [markdown]
# 3. The background is made of field stars that passed the selection by chance. We estimate their number from the ring
# 2–4 mas/yr around the clump in the proper motion plane (with the same parallaxes):
# the ring area is 12 times the area of the selection circle. We divide by the field area.

# %%
dpm = np.hypot(df["pmRA"] - pm0[0], df["pmDE"] - pm0[1])
nbg = ((df["Plx"] >= lo) & (df["Plx"] <= hi) & (dpm > 2) & (dpm < 4)).sum() / 12
bg = nbg / (np.pi * 90 ** 2)
print("background:", np.format_float_scientific(bg, 1), "stars/arcmin^2")

# %% [markdown]
# 4. We characterize the cluster size by the core radius $r_c$ from a simple King model with this background:
#
# $$\Sigma(r) = \Sigma_{bg} + \frac{\Sigma_0}{1 + (r/r_c)^2}.$$

# %%
def king(r, s0, rcore):
    return bg + s0 / (1 + (r / rcore) ** 2)

popt, pcov = curve_fit(king, rc, sig, p0=[0.15, 10], sigma=esig, absolute_sigma=True)
rcore, ercore = popt[1], np.sqrt(pcov[1, 1])
k = np.radians(1 / 60) * d  # pc per arcmin
print("r_c =", round(rcore, 1), "±", round(ercore, 1), "arcmin =", round(rcore * k, 1), "±", round(ercore * k, 1), "pc")

rr = np.linspace(0.5, 80, 300)
plt.figure(figsize=(8, 5))
plt.errorbar(rc, sig, esig, fmt="o", capsize=2, label="cluster members")
plt.plot(rr, king(rr, *popt), "C3", label="King model + background")
plt.axhline(bg, color="gray", ls="--", label="background")
plt.yscale("log")
plt.xlabel("$r$, arcmin")
plt.ylabel(r"$\Sigma$, stars/arcmin$^2$")
plt.legend()
plt.show()

# %% [markdown]
# In the center the density of members is hundreds of times above the background and falls with radius, but it does not
# reach the background even at the edge: the outer boundary of the cluster is beyond $80'$ and cannot be found from these data.
#
# ## e) Bright and faint members
#
# 1. We split the members at the median $G$ into two equal groups and build their profiles.
# 2. We compare the concentration by the median distance from the center, its uncertainty is $\approx1.25\,\sigma_r/\sqrt{N}$.

# %%
Gm = df["Gmag"][mem].median()
bright = mem & (df["Gmag"] <= Gm)
faint = mem & (df["Gmag"] > Gm)

plt.figure(figsize=(8, 5))
for s, lab in [(bright, "bright"), (faint, "faint")]:
    sg, esg = profile(s)
    plt.errorbar(rc, sg, esg, fmt="o-", capsize=2, label=lab)
    rm, erm = np.median(r[s]), 1.25 * np.std(r[s]) / np.sqrt(s.sum())
    print(lab, ":", s.sum(), "stars, median r =", round(rm, 1), "±", round(erm, 1), "arcmin")
plt.yscale("log")
plt.xlabel("$r$, arcmin")
plt.ylabel(r"$\Sigma$, stars/arcmin$^2$")
plt.legend()
plt.show()

# %% [markdown]
# The profiles agree within the uncertainties. The bright stars have a slightly smaller median distance from the center,
# but the difference is below $2\sigma$. These data do not let us claim that the bright stars are concentrated
# toward the center.
#
# ## Answer
#
# | Quantity | Value |
# |---|---|
# | Proper motion clump | $(9.79;\ -11.83)$ mas/yr, circle of 1 mas/yr |
# | Cluster members (motion + parallax 2.00–2.50 mas) | 282 |
# | Mean parallax | $2.255 \pm 0.005$ mas |
# | Distance | $443 \pm 4$ pc |
# | Cluster center | $\alpha = 01^h56^m53^s$, $\delta = +37^\circ48'$ |
# | Core radius $r_c$ | $10.7 \pm 1.2'$ ($1.4 \pm 0.2$ pc) |
# | Outer radius | more than $80'$, not determined from these data |
# | Bright stars toward the center? | no significant concentration: median $r$ $23 \pm 2'$ and $28 \pm 2'$ |
