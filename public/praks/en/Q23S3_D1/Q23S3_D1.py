# %% [markdown]
# # Q23S3 · D1. The Great Cleanup
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2023/Q23S3D.pdf) · data: `tab_galaxies.dat`
#
# We have part of the Wang et al. (2016) galaxy catalog: diameter and mass of the HI disk, distance, $M_B$,
# optical diameter $D_{25}$ and other columns. Find how the size of the HI disk depends on the HI mass,
# the correlation of $M_B$ with $\lg D_{25}$, and check whether $M_B$ is related to distance.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.optimize import curve_fit

DATA = ""  # folder with the task files

# %%
cols = ["DHI", "lgM", "d", "PA", "ba", "MB", "D25"]
raw = pd.read_csv(DATA + "tab_galaxies.dat", sep=r"\s+", comment="!", names=cols, na_values="-")
print(len(raw), "rows, M_B from", raw["MB"].min(), "to", raw["MB"].max())

# %% [markdown]
# ## Cleaning the table
#
# We drop exact duplicate rows. Three galaxies have $M_B \approx -127$. No galaxy is that bright,
# so we treat these values as missing. In each item we use the rows where the needed columns are filled in.

# %%
df = raw.drop_duplicates().copy()
df.loc[df["MB"] < -30, "MB"] = np.nan
print("duplicates:", len(raw) - len(df), ", remaining", len(df), "galaxies")

# %% [markdown]
# ## a) $\lg D_{HI}$ versus $\lg \mathfrak{M}_{HI}$
#
# We fit a straight line $\lg D_{HI} = k \lg\mathfrak{M}_{HI} + b$ by least squares.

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
# The slope is close to $1/2$, $D_{HI} \propto \mathfrak{M}_{HI}^{1/2}$. The mean surface density of HI
# is almost the same in all the galaxies.
#
# ## b) Correlation of $M_B$ and $\lg D_{25}$
#
# Here and in c) we estimate the uncertainty of the correlation coefficient as $\sigma_r \approx (1-r^2)/\sqrt{N-1}$.

# %%
g = df.dropna(subset=["MB", "D25"])
N = len(g)
r = np.corrcoef(g["MB"], np.log10(g["D25"]))[0, 1]
print("N =", N, ", r =", round(r, 3), "±", round((1 - r**2) / np.sqrt(N - 1), 3))

# %% [markdown]
# The correlation is strong: the brighter the galaxy, the larger it is. The sign is negative because bright objects have smaller magnitudes.
#
# ## c) Distance and $M_B$
#
# On the plot we draw lines of constant apparent magnitude $M_B = m - 5\lg d - 25$ ($d$ in Mpc).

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
# There is a correlation: distant galaxies are brighter on average. This is a selection effect (Malmquist bias):
# the catalog includes galaxies down to some apparent magnitude, so at large distances we see only
# the bright ones. The lower edge of the cloud of points runs parallel to the lines of constant apparent magnitude.
#
# The second feature is the vertical columns of dozens of galaxies at 16.5 and 18.6 Mpc. These are members
# of the Virgo and Ursa Major clusters, and all of them are assigned the distance of their cluster. The scatter of $M_B$ in a column is huge.
#
# ## Answer
#
# Cleaning removed 8 duplicate rows, and three values $M_B \approx -127$ are treated as missing.
#
# | Item | Result |
# |---|---|
# | a) | $\lg(D_{HI}/\text{kpc}) = (0.506 \pm 0.004)\,\lg(\mathfrak{M}_{HI}/\mathfrak{M}_\odot) - (3.29 \pm 0.03)$, scatter 0.07 dex |
# | b) | $r(M_B, \lg D_{25}) = -0.854 \pm 0.014$ ($N = 377$) |
# | c) | $r(d, M_B) = -0.62 \pm 0.03$ ($N = 379$), selection effect; cluster columns at 16.5 and 18.6 Mpc |
