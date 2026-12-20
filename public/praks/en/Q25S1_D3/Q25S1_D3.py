# %% [markdown]
# # Q25S1 · D3. Shake Well Before Use
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2025/Q25S1D.pdf) · data: `cluster.tsv`,
# Gaia passband curves `passband.dat` and their description `ReadMe`
# ([Gaia DR3 passbands page](https://www.cosmos.esa.int/web/gaia/dr3-passbands))
#
# We are given a Gaia DR3 catalog of members of an open cluster: membership probability, coordinates,
# parallax and magnitudes $G$, $G_{BP}$, $G_{RP}$. We need to compute $G_{BP} - G$ and $BC_G$
# for a black body, build a color–magnitude diagram, say something about the age of the cluster
# and estimate the reddening.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"

DATA = ""  # folder with the task files

# %% [markdown]
# ## 1) A black body in the Gaia passbands
#
# 1. We read the passband transmission curves, taking the column names from `ReadMe`.
#    The value 99.99 means zero transmission.

# %%
pb = pd.read_csv(DATA + "passband.dat", sep=r"\s+", header=None,
                 names=["lam", "G", "e_G", "BP", "e_BP", "RP", "e_RP"])
pb = pb.replace(99.99, 0.0)
lam = pb["lam"].values  # nm

# %% [markdown]
# 2. The detector counts photons (energy $hc/\lambda$), so in a band with transmission $\psi(\lambda)$
#    the number of counts is
#
#    $$N \propto \int B_\lambda(T)\,\frac{\lambda}{hc}\,\psi(\lambda)\,d\lambda
#    \propto \sum \frac{\psi(\lambda)}{\lambda^4}\,\frac{\Delta\lambda}{\exp\frac{hc}{\lambda kT} - 1},$$
#
#    and the magnitude is $m = -2.5\lg N + C$. Here $hc/k = 1.439\cdot10^7$ nm·K.
#    The total number of photons from a black body is $\propto T^3$; this is the bolometric "flux" in counts.
#
# 3. We calibrate the constants: for Vega ($10^4$ K) $G_{BP} - G = 0$,
#    for the Sun ($5800$ K) $BC_G = +0.06$.

# %%
def mag(band, T):
    # magnitude in a band up to a constant, photon counts
    T = np.atleast_1d(T)[:, None]
    return -2.5 * np.log10(np.sum(pb[band].values / lam**4 / np.expm1(1.439e7 / lam / T), axis=1))

def color(b1, b2, T):
    return mag(b1, T) - mag(b2, T) - (mag(b1, 1e4) - mag(b2, 1e4))

def BC_G(T):
    m_bol = -2.5 * np.log10(np.atleast_1d(T)**3)
    m_bol_sun = -2.5 * np.log10(5800.0**3)
    return (m_bol - mag("G", T)) - (m_bol_sun - mag("G", 5800)) + 0.06

T = np.linspace(3500, 40000, 300)
plt.figure(figsize=(8, 4))
plt.plot(T, color("BP", "G", T), label="$G_{BP} - G$")
plt.plot(T, BC_G(T), label="$BC_G$")
plt.xscale("log")
ticks = [4e3, 5e3, 7e3, 1e4, 1.5e4, 2e4, 3e4]
plt.xticks(ticks, [str(int(x / 1e3)) for x in ticks])
plt.xlabel("$T$, $10^3$ K")
plt.ylabel("mag")
plt.legend()
plt.show()

# %% [markdown]
# The color decreases with temperature. $BC_G$ peaks near $9\cdot10^3$ K and drops for cool
# and hot stars: most of their radiation falls outside the $G$ band.
#
# ## 2) Color–magnitude diagram
#
# 1. We read the catalog. The size and opacity of each point follow the squared membership probability.

# %%
cl = pd.read_csv(DATA + "cluster.tsv", sep="\t", comment="#", skiprows=[9, 10])
BG = cl["BPmag"] - cl["Gmag"]
GR = cl["Gmag"] - cl["RPmag"]
w = cl["Prob"]**2

plt.figure(figsize=(7, 6))
plt.scatter(BG, cl["Gmag"], s=40 * w, alpha=w, color="C1")
plt.gca().invert_yaxis()
plt.xlabel("$G_{BP} - G$")
plt.ylabel("$G$")
plt.show()

# %% [markdown]
# We see part of the main sequence and the red giant branch. There are many giants,
# so the cluster is old.
#
# 2. We roughly estimate the age: we compute the color of the Sun in our model and find where stars
#    of this color are on the diagram.

# %%
print("(G_BP - G) of the Sun =", round(color("BP", "G", 5800)[0], 2))

# %% [markdown]
# The color $0.29$ falls in the cloud near the turnoff point. So stars similar to the Sun are there now,
# and the age of the cluster is close to the Sun's main-sequence lifetime:
# very roughly **10 Gyr**. Reddening could shift the turnoff point, but in item 3
# it will turn out to be small.
#
# ## 3) Reddening
#
# 1. We build a two-color diagram and draw the black-body line on it.

# %%
Tl = np.linspace(3000, 40000, 300)
plt.figure(figsize=(7, 6))
plt.plot(color("BP", "G", Tl), color("G", "RP", Tl), label="black body")
plt.scatter(BG, GR, s=40 * w, alpha=w, color="C1", label="cluster stars")
plt.xlabel("$G_{BP} - G$")
plt.ylabel("$G - G_{RP}$")
plt.axis("equal")
plt.legend()
plt.show()

# %% [markdown]
# The model curve lies below and to the right of the stars. We cannot determine the extinction from it
# (the model is not accurate enough), but we can conclude that it is small:
# $E(G_{BP} - G) \sim 0$, $E(G - G_{RP}) \sim 0$.
#
# The cluster is in Orion ($\approx 5.5^h$; $0°$), not far from the Galactic plane,
# but toward the anticenter: apparently we are looking through an extinction "window". This is the cluster Berkeley 20.
#
# ## Answer
#
# | Item | Result |
# |---|---|
# | 1) $G_{BP}-G$, $BC_G$ | plots above; calibration on Vega ($10^4$ K) and on the Sun ($BC_{G,\odot} = +0.06$) |
# | 2) Age | the cluster is old: many red giants; roughly 10 Gyr |
# | 3) Reddening | $E(G_{BP}-G) \sim 0$, $E(G-G_{RP}) \sim 0$: direction toward the anticenter, an extinction "window" |
