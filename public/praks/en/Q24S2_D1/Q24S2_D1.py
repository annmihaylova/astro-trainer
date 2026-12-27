# %% [markdown]
# # Q24S2 · D1. The Aging Potion
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2024/Q24S2D.pdf) · data: `cluster.dat`, `iso.dat`
#
# Given a catalog of objects in the field of the open cluster M67 (coordinates, membership probability,
# parallaxes and magnitudes), find the center of the cluster, plot a map and a density profile, estimate the
# distance and size from the parallaxes, and the age from the $(J-H, J)$ diagram and isochrones.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
import astropy.units as u
from astropy.coordinates import SkyCoord

DATA = ""  # folder with the task files

# %% [markdown]
# Sample A is the whole catalog, sample B is the objects with a membership probability above 90 %.
# We drop four objects that have no coordinates.

# %%
df = pd.read_csv(DATA + "cluster.dat", sep="|", na_values="~", skiprows=[1])
df = df[df["coord1 (ICRS,J2000)"].str.contains(r"\d")].reset_index(drop=True)
print("objects:", len(df))

# coordinates in degrees
c = SkyCoord(df["coord1 (ICRS,J2000)"].tolist(), unit=(u.hourangle, u.deg))
ra, dec = c.ra.deg, c.dec.deg
B = df["!prob."].values > 90  # sample B
print("in sample B:", B.sum())

# %% [markdown]
# ## 1. Center of the cluster
#
# The background objects are spread unevenly over the field and shift the mean. So for the center we take the mode,
# the maximum of the histogram in each coordinate.

# %%
simbad = SkyCoord("08 51 23.0 +11 48 50", unit=(u.hourangle, u.deg))
ra0, dec0 = simbad.ra.deg, simbad.dec.deg
print("SIMBAD: α =", round(ra0, 3), "°, δ =", round(dec0, 3), "°")

for name, m in [("A", np.ones(len(df), bool)), ("B", B)]:
    h, e = np.histogram(ra[m], bins=500)
    ra_c = e[np.argmax(h)]
    h, e = np.histogram(dec[m], bins=500)
    dec_c = e[np.argmax(h)]
    dist = SkyCoord(ra_c * u.deg, dec_c * u.deg).separation(simbad).arcmin
    print(name, ": mode α =", round(ra_c, 3), "°, δ =", round(dec_c, 3), "°, from SIMBAD", round(dist, 1), "′;",
          "mean α =", round(ra[m].mean(), 3), "°, δ =", round(dec[m].mean(), 3), "°")

# %% [markdown]
# The mode agrees with SIMBAD to within 1.5′ for both samples, while the background pulls the mean off by about $10'$.
#
# ## 2. Map

# %%
plt.figure(figsize=(7, 7))
plt.scatter(ra, dec, s=3, c="gray", label="A")
plt.scatter(ra[B], dec[B], s=3, label="B ($p > 90\\%$)")
plt.plot(ra0, dec0, "r+", ms=14, mew=2, label="SIMBAD")
plt.gca().set_aspect("equal")
plt.gca().invert_xaxis()
plt.xlabel(r"$\alpha$, °")
plt.ylabel(r"$\delta$, °")
plt.legend()
plt.show()

# %% [markdown]
# The dense patch in the center is the cluster, and on one side there are many background stars.
#
# ## 3. Density profile (sample B)
#
# We split the field into rings $0.1°$ wide around the SIMBAD center, with tens to hundreds of objects in each.
# We divide the number of objects in a ring by its area $\pi(\rho_2^2 - \rho_1^2)$ in units of $0.01$ sq. deg. The errors are Poisson, $\sqrt N$.
#
# In the distance $\rho = \sqrt{(\alpha-\alpha_0)^2 + (\delta-\delta_0)^2}$ we drop the factor
# $\cos\delta \approx 0.98$ on the difference in $\alpha$: the 2 % error is smaller than the scatter in the rings.

# %%
r = np.sqrt((ra - ra0) ** 2 + (dec - dec0) ** 2)
edges = np.arange(0, 1.51, 0.1)
N, _ = np.histogram(r[B], bins=edges)
S = np.pi * (edges[1:] ** 2 - edges[:-1] ** 2) / 0.01
rc = (edges[1:] + edges[:-1]) / 2

plt.figure(figsize=(8, 4))
plt.errorbar(rc, N / S, yerr=np.sqrt(N) / S, fmt="o-", capsize=2)
plt.yscale("log")
plt.xlabel(r"$\rho$, °")
plt.ylabel("$n$, objects per 0.01 sq. deg.")
plt.show()
print("half of the B objects are within ρ =", round(np.median(r[B]), 2), "°")

# %% [markdown]
# The density falls monotonically from about a hundred objects per 0.01 sq. deg. in the center to a fraction of one at $1.5°$.
#
# ## 4. Distance and size
#
# We take the B objects closer than $15' = 0.25°$ to the center, where there is little background. The parallax is the peak
# of the histogram (100 bins from 0.5 to 1.7 mas), its uncertainty is half a bin. The distance is
# $d = 1/\pi_\text{peak}$, the size of the region of radius $0.5°$ is $D = 2 \cdot d \cdot 0.5° \cdot \pi/180$.

# %%
p = df["plx"].values
k = B & (r < 0.25)
h, e = np.histogram(p[k], bins=100, range=[0.5, 1.7])
i = np.argmax(h)
p_max = (e[i] + e[i + 1]) / 2
d = 1000 / p_max
D = 2 * d * np.radians(0.5)
print("π =", round(p_max, 3), "±", round((e[1] - e[0]) / 2, 3), "mas,  d =", round(d), "pc")
print("size within 0.5°: D =", round(D, 1), "pc")

# %% [markdown]
# ## 5. Scatter of the parallaxes
#
# We describe the peak by its full width at half maximum (FWHM). If all the scatter came from the extent
# of the cluster along the line of sight, its depth would be $\Delta d = d \cdot \text{FWHM}/\pi$, because
# $\Delta\pi/\pi = \Delta d/d$ when the scatter is small. We convert this depth into an angle on the sky.

# %%
fwhm = (h > h.max() / 2).sum() * (e[1] - e[0])

plt.figure(figsize=(8, 4))
plt.stairs(h, e, fill=True)
plt.axvline(p_max, color="r", label="peak")
plt.axhline(h.max() / 2, color="gray", ls="--", label="half maximum")
plt.xlabel(r"$\pi$, mas")
plt.ylabel("number of objects")
plt.legend()
plt.show()
print("FWHM =", round(fwhm, 3), "mas, depth in angular measure", round(np.degrees(fwhm / p_max), 1), "°")

# %% [markdown]
# This depth corresponds to $4°$ on the sky, while the visible size of the cluster is about a degree (half
# of the objects lie within $0.4°$). Most of the scatter comes from measurement errors in the parallaxes.
#
# ## 6. Color–magnitude diagram and age
#
# We take the same B objects closer than $15'$ to the center. The isochrones are shifted by the distance modulus:
# $J = M_J + 5\lg(d/10\ \text{pc})$. Extinction toward M67 is small, and we neglect it.
#
# The cluster is old, so we look at ages above $10^9$ years. We choose the metallicity by the giant branch
# and the red clump, and $Z = 0.008$ fits best. The age is set by the turn-off point and the subgiants.
# We draw isochrones for three neighboring ages.

# %%
J = df["Mag J"].values[k]
JH = J - df["Mag H"].values[k]

names = "Z age logage Mini Mact logL logTe logg Mbol U B V R I J H K FLUM".split()
iso = pd.read_csv(DATA + "iso.dat", sep="|", comment="#", header=None, names=names, dtype=str)
iso = iso.apply(pd.to_numeric, errors="coerce").dropna()
mu = 5 * np.log10(d / 10)

plt.figure(figsize=(7, 7))
plt.scatter(JH, J, s=6, c="k", label="M67, $\\rho < 15'$")
for la, style in [(9.55, "b--"), (9.65, "r-"), (9.75, "g:")]:
    t = iso[(iso["Z"] == 0.008) & (iso["logage"] == la)]
    plt.plot(t["J"] - t["H"], t["J"] + mu, style, label=f"lg t = {la}, Z = 0.008")
plt.xlim(-0.2, 1.1)
plt.ylim(18, 6)
plt.xlabel("$J-H$")
plt.ylabel("$J$")
plt.legend()
plt.show()

# turn-off: the bluest point of the main sequence on the chosen isochrone
t = iso[(iso["Z"] == 0.008) & (iso["logage"] == 9.65) & (iso["J"] > 1) & (iso["J"] < 5)]
j = np.argmin(t["J"] - t["H"])
print("turn-off point: J =", round(t["J"].iloc[j] + mu, 1), ", J - H =", round((t["J"] - t["H"]).iloc[j], 2))
print("age:", round(10 ** 9.65 / 1e9, 1), "billion years")

# %% [markdown]
# The isochrone $\lg t = 9.65$ passes through the turn-off point, the giant branch and the red clump.
# The neighboring ages fit the turn-off point and the subgiants noticeably worse.
#
# ## Answer
#
# | Quantity | Value |
# |---|---|
# | Center, sample A (mode) | $\alpha = 132.827°$, $\delta = +11.804°$; $1.3'$ from SIMBAD |
# | Center, sample B (mode) | $\alpha = 132.832°$, $\delta = +11.793°$; $1.5'$ from SIMBAD |
# | Profile $n(\rho)$ | falls monotonically from the center; half of the objects within $0.41°$ |
# | Parallax (peak) | $1.154 \pm 0.006$ mas |
# | Distance | $d \approx 870$ pc |
# | Size within $0.5°$ | $D \approx 15$ pc |
# | Scatter of parallaxes | FWHM = 0.084 mas ≈ $4°$ of depth versus ~$1°$ on the sky: mostly measurement errors |
# | Main-sequence turn-off | $J \approx 12.3$, $J - H \approx 0.23$ |
# | Age | $\lg t = 9.65$, about 4.5 billion years |
