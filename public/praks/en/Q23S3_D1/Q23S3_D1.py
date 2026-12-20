# %% [markdown]
# # Q23S3 · D1. The Great Cleanup
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2023/Q23S3D.pdf) · data: `tab_galaxies.dat`
#
# We are given part of the Wang et al. (2016) galaxy catalog: size and mass of the HI disk, distance,
# $M_B$, optical size $D_{25}$ and more. We need the "HI size versus HI mass" relation,
# the correlation of $M_B$ with $\lg D_{25}$, and whether $M_B$ is related to distance.
# The title hints that the table has to be cleaned first.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.optimize import curve_fit

DATA = ""  # folder with the task files

# %% [markdown]
# 1. We read the data. Missing values in the file are marked with a hyphen.

# %%
cols = ["DHI", "lgM", "d", "PA", "ba", "MB", "D25"]
raw = pd.read_csv(DATA + "tab_galaxies.dat", sep=r"\s+", comment="!", names=cols, na_values="-")
print(len(raw), "rows, M_B from", raw["MB"].min(), "to", raw["MB"].max())

# %% [markdown]
# 2. We clean the table. Some rows are exact duplicates; we drop them. Three galaxies have
#    $M_B \approx -127$: no galaxy is like that, these are corrupted entries, and we treat them as missing.
#    In each item below we use only the rows where the needed columns are filled in.

# %%
df = raw.drop_duplicates().copy()
df.loc[df["MB"] < -30, "MB"] = np.nan
print("duplicates:", len(raw) - len(df), ", remaining", len(df), "galaxies")

# %% [markdown]
# ## a) $\lg D_{HI}$ versus $\lg \mathfrak{M}_{HI}$
#
# 1. We fit a straight line $\lg D_{HI} = k \lg\mathfrak{M}_{HI} + b$ by least squares,
#    with uncertainties from the fit.

# %%
x, y = df["lgM"].values, np.log10(df["DHI"].values)

def line(x, k, b):
    return k * x + b

popt, pcov = curve_fit(line, x, y)
k, b = popt
dk, db = np.sqrt(np.diag(pcov))

xx = np.linspace(x.min(), x.max(), 2)
plt.figure(figsize=(8, 4))
plt.scatter(x, y, s=8)
plt.plot(xx, line(xx, k, b), "r")
plt.xlabel(r"$\lg(\mathfrak{M}_{HI}/\mathfrak{M}_\odot)$")
plt.ylabel(r"$\lg(D_{HI}$/kpc$)$")
plt.show()
print("k =", round(k, 3), "±", round(dk, 3), ", b =", round(b, 2), "±", round(db, 2),
      ", scatter", round(np.std(y - line(x, k, b)), 2), "dex")

# %% [markdown]
# The relation is very tight, and the slope is close to $1/2$: $D_{HI} \propto \mathfrak{M}_{HI}^{1/2}$,
# so the mean HI surface density is almost the same for all galaxies.
#
# ## b) Correlation of $M_B$ and $\lg D_{25}$
#
# 1. The Pearson coefficient comes from `np.corrcoef`; we estimate its uncertainty as $\sigma_r \approx (1-r^2)/\sqrt{N-1}$.

# %%
g = df.dropna(subset=["MB", "D25"])
N = len(g)
r = np.corrcoef(g["MB"], np.log10(g["D25"]))[0, 1]
print("N =", N, ", r =", round(r, 3), "±", round((1 - r**2) / np.sqrt(N - 1), 3))

# %% [markdown]
# A strong correlation: the brighter the galaxy, the larger it is. The minus sign is there only because
# bright objects have smaller magnitudes.
#
# ## c) Distance and $M_B$
#
# 1. We compute the correlation and make a plot. On it we also draw lines of constant apparent
#    magnitude $M_B = m - 5\lg d - 25$ ($d$ in Mpc).

# %%
g = df.dropna(subset=["MB"])
d, M = g["d"].values, g["MB"].values
N = len(g)
r = np.corrcoef(d, M)[0, 1]

dd = np.logspace(np.log10(d.min()), np.log10(d.max()), 100)
plt.figure(figsize=(8, 4))
plt.scatter(d, M, s=8, label="galaxies")
plt.plot(dd, 14 - 5 * np.log10(dd) - 25, "r:", label="$m_B = 14$")
plt.plot(dd, 16 - 5 * np.log10(dd) - 25, "r--", label="$m_B = 16$")
plt.xscale("log")
plt.gca().invert_yaxis()
plt.xlabel("$d$, Mpc")
plt.ylabel("$M_B$")
plt.legend()
plt.show()
print("N =", N, ", r =", round(r, 2), "±", round((1 - r**2) / np.sqrt(N - 1), 2))
print("most frequent distances:", g["d"].value_counts().head(2).to_dict())

# %% [markdown]
# There is a correlation, distant galaxies are brighter on average, but this is selection (Malmquist bias):
# the catalog includes galaxies down to some apparent magnitude, so from far away we see
# only the bright ones. The lower edge of the point cloud (in luminosity)
# runs parallel to the lines of constant apparent magnitude.
#
# The second feature is the vertical "columns" at 16.5 and 18.6 Mpc: dozens of galaxies at the same
# distance. These are cluster members (in Virgo and Ursa Major), all assigned the distance of the
# cluster. At a single $d$ the scatter of $M_B$ within a column is huge.
#
# ## Answer
#
# Cleaning: 8 duplicate rows removed, three values $M_B \approx -127$ treated as missing.
#
# | Item | Result |
# |---|---|
# | a) | $\lg(D_{HI}/\text{kpc}) = (0.506 \pm 0.004)\,\lg(\mathfrak{M}_{HI}/\mathfrak{M}_\odot) - (3.29 \pm 0.03)$, scatter 0.07 dex |
# | b) | $r(M_B, \lg D_{25}) = -0.854 \pm 0.014$ ($N = 377$) |
# | c) | $r(d, M_B) = -0.62 \pm 0.03$ ($N = 379$); the relation is not physical: selection by apparent magnitude (Malmquist) and clusters at 16.5 and 18.6 Mpc |
#
# Uncertainties in a) are from the fit, in b) and c) they are the estimate $\sigma_r \approx (1-r^2)/\sqrt{N-1}$.
