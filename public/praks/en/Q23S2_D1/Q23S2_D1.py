# %% [markdown]
# # Q23S2 · D1. Everyone Runs, and It Just Shines
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2023/Q23S2D.pdf) · data: `V_BV.tsv`, `Teff2BCv.csv`
#
# We are given $V$ and $B-V$ for the stars of an open cluster at a distance of 4.3 kpc with $E(B-V) = 0.12$.
# We need to build a "temperature versus V-band luminosity" diagram, and then, using the bolometric
# correction and the mass–luminosity relation, a histogram of the masses of stars with $L \le 10 L_\odot$.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"

DATA = ""  # folder with the task files

# %% [markdown]
# 1. We read the data.

# %%
df = pd.read_csv(DATA + "V_BV.tsv", sep="\t")
coef = pd.read_csv(DATA + "Teff2BCv.csv")
V, BV = df["V"].values, df["B-V"].values
print(len(df), "stars")

# %% [markdown]
# ## a) The "temperature versus V-band luminosity" diagram
#
# 2. We correct the color for reddening, $(B-V)_0 = (B-V) - E(B-V)$, and find the temperature
#    with the Ballesteros formula from the statement.
# 3. Extinction $A_V = 3.1\,E(B-V)$, absolute magnitude $M_V = V - A_V - 5\lg(d/10\ \text{pc})$
#    and luminosity $L_V/L_\odot = 10^{0.4(4.83 - M_V)}$.

# %%
E, d = 0.12, 4300
BV0 = BV - E
T = 4600 * (1 / (0.92 * BV0 + 1.7) + 1 / (0.92 * BV0 + 0.62))
MV = V - 3.1 * E - 5 * np.log10(d / 10)
LV = 10 ** (0.4 * (4.83 - MV))

plt.figure(figsize=(8, 5))
plt.scatter(T, LV, s=8)
plt.xscale("log")
plt.yscale("log")
plt.gca().invert_xaxis()
plt.xticks([4000, 5000, 6000, 7000, 8000, 9000], ["4000", "5000", "6000", "7000", "8000", "9000"])
plt.xlabel("$T$, K")
plt.ylabel("$L_V$, $L_\\odot$")
plt.show()
print("T from", round(T.min()), "to", round(T.max()), "K;  L_V from", round(LV.min(), 2), "to", round(LV.max()), "L_sun")

# %% [markdown]
# We see the main sequence (5000–7000 K) and the giant branch to the right and above. There are almost no hot, bright
# main-sequence stars: the cluster is old.
#
# ## b) Masses of stars with $L \le 10 L_\odot$
#
# 4. Bolometric correction $BC_V = \sum_k c_k(\lg T)^k$, with the coefficients taken from the table for
#    the star's temperature class. Then $M_{bol} = M_V + BC_V$ and $L/L_\odot = 10^{0.4(4.74 - M_{bol})}$.

# %%
lgT = np.log10(T)
cls = np.where(lgT < 3.70, "class1", np.where(lgT < 3.90, "class2", "class3"))
BC = np.zeros_like(lgT)
for name in ["class1", "class2", "class3"]:
    c = coef[name].dropna().values
    m = cls == name
    BC[m] = sum(c[k] * lgT[m] ** k for k in range(len(c)))
L = 10 ** (0.4 * (4.74 - (MV + BC)))

# %% [markdown]
# 5. We select the stars with $L \le 10 L_\odot$. All of them are brighter than $0.23 \cdot 0.43^{2.3} = 0.033 L_\odot$,
#    so one piece of the relation works for all of them: $L = \mathfrak M^4$, that is, $\mathfrak M = L^{1/4}$.

# %%
sel = L <= 10
M = L[sel] ** 0.25

plt.figure(figsize=(8, 4))
plt.hist(M, bins=np.arange(0.55, 1.85, 0.05), edgecolor="k")
plt.xlabel("$\\mathfrak{M}$, $\\mathfrak{M}_\\odot$")
plt.ylabel("number of stars")
plt.show()
print(sel.sum(), "stars; L from", round(L[sel].min(), 2), "L_sun;  mass from", round(M.min(), 2), "to", round(M.max(), 2),
      "M_sun, median", round(np.median(M), 2), "M_sun")

# %% [markdown]
# Most stars are around 0.75–0.85 $\mathfrak M_\odot$. There are few stars lighter than ~0.7 $\mathfrak M_\odot$
# because at 4.3 kpc they are already fainter than the photometric limit. Stars heavier than the turnoff point
# (~1.3 $\mathfrak M_\odot$) have already left the main sequence, and this relation
# overestimates their masses.
#
# ## Answer
#
# - a) The diagram is above: $T$ = 3700–9200 K, $L_V$ = 0.15–150 $L_\odot$.
# - b) Stars with $L \le 10 L_\odot$: 481, masses 0.60–1.75 $\mathfrak M_\odot$, median
#   0.97 $\mathfrak M_\odot$; the histogram is above.
