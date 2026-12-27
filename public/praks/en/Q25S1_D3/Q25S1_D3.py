# %% [markdown]
# # Q25S1 · D3. Shake Well Before Use
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2025/Q25S1D.pdf) · data: `cluster.tsv`,
# Gaia passband curves `passband.dat` and their description `ReadMe`
# ([Gaia DR3 passbands page](https://www.cosmos.esa.int/web/gaia/dr3-passbands))
#
# We have a Gaia DR3 catalog of the members of an open cluster: membership probability, coordinates,
# parallax and magnitudes $G$, $G_{BP}$, $G_{RP}$. Compute $G_{BP} - G$ and $BC_G$ for a black body,
# build a color–magnitude diagram, estimate the age of the cluster and the reddening.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"

DATA = ""  # folder with the task files

# %% [markdown]
# ## 1) A black body in the Gaia passbands
#
# The value 99.99 in the table means zero transmission.

# %%
pb = pd.read_csv(DATA + "passband.dat", sep=r"\s+", header=None,
                 names=["lam", "G", "e_G", "BP", "e_BP", "RP", "e_RP"])
pb = pb.replace(99.99, 0.0)
lam = pb["lam"].values  # nm

# %% [markdown]
# The detector counts photons (energy $hc/\lambda$), so the number of counts in a band with transmission $\psi(\lambda)$ is
#
# $$N \propto \int B_\lambda(T)\,\frac{\lambda}{hc}\,\psi(\lambda)\,d\lambda
# \propto \sum \frac{\psi(\lambda)}{\lambda^4}\,\frac{\Delta\lambda}{\exp\frac{hc}{\lambda kT} - 1},$$
#
# where $hc/k = 1.439\cdot10^7$ nm·K, and the magnitude is $m = -2.5\lg N + C$. For the bolometric magnitude we take
# the total number of black-body photons, $\propto T^3$. The constants come from Vega ($10^4$ K, $G_{BP} - G = 0$)
# and the Sun ($5800$ K, $BC_G = +0.06$).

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
# The color decreases with temperature. $BC_G$ peaks near $9\cdot10^3$ K. It is lower for cool and hot stars,
# because most of their radiation falls outside the $G$ band.
#
# ## 2) Color–magnitude diagram
#
# The size and opacity of each point follow the squared membership probability.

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
# We see part of the main sequence and the red giant branch. There are many giants, so the cluster is old.
#
# For a rough age, we look for stars with the color of the Sun on the diagram.

# %%
print("(G_BP - G) of the Sun =", round(color("BP", "G", 5800)[0], 2))

# %% [markdown]
# The color $0.29$ falls in the cloud near the turnoff point. The stars there now are similar to the Sun,
# so the age of the cluster is close to the Sun's main-sequence lifetime, very roughly 10 Gyr.
# Reddening could shift the turnoff point, but it is small (item 3).
#
# ## 3) Reddening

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
# The black-body curve lies below and to the right of the stars. The model is not accurate enough to measure
# the extinction, but we can conclude that it is small: $E(G_{BP} - G) \sim 0$, $E(G - G_{RP}) \sim 0$.
#
# The cluster (Berkeley 20) is in Orion ($\approx 5.5^h$; $0°$), not far from the Galactic plane,
# but toward the anticenter. Apparently we are looking through an extinction "window".
#
# ## Answer
#
# | Item | Result |
# |---|---|
# | 1) $G_{BP}-G$, $BC_G$ | plots in the solution, calibrated on Vega ($10^4$ K) and the Sun ($BC_{G,\odot} = +0.06$) |
# | 2) Age | the cluster is old (many red giants), roughly 10 Gyr |
# | 3) Reddening | $E(G_{BP}-G) \sim 0$, $E(G-G_{RP}) \sim 0$ (extinction "window" toward the anticenter) |
