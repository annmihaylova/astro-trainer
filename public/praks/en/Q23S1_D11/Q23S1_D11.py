# %% [markdown]
# # Q23S1 · D11. Ocean's Eleventh Circle
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2023/Q23S1D.pdf) · data: `delSct.dat`
#
# For δ Sct variables in eclipsing binaries we have two estimates of the effective temperature:
# from TESS and from GAIA. We need the correlation coefficient between them and its significance
# for the whole sample and for two temperature ranges, and in the 6000–9000 K range a straight line
# TeffGAIA = k · TeffTESS.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy import stats
from scipy.optimize import curve_fit

DATA = ""  # folder with the task files

# %% [markdown]
# 1. We read the data.

# %%
df = pd.read_csv(DATA + "delSct.dat", sep=r"\s+")
x, y = df["TeffTESS"].values, df["TeffGAIA"].values
print(len(df), "stars, the coolest: TeffTESS =", x.min(), "K, TeffGAIA =", y.min(), "K")

# %% [markdown]
# No star is cooler than 6000 K by either estimate, so the "below 6000 K" sample is empty
# and the correlation cannot be computed there.
#
# ## a) Correlation and its significance
#
# 1. We compute the correlation coefficient $r$ with the formula from the statement (`np.corrcoef` gives the same).
#    The 6000–9000 K range includes the stars that have both temperatures in it.
# 2. Significance: $t = r\sqrt{(N-2)/(1-r^2)}$, and the probability of getting such $|r|$ by chance is
#    $P = 1 - S_{N-2}(t)$. We take the Student integral $S$ from `scipy.stats.t`.

# %%
mid = (x >= 6000) & (x <= 9000) & (y >= 6000) & (y <= 9000)
for name, m in [("whole sample", np.ones(len(x), bool)), ("6000–9000 K", mid)]:
    N = m.sum()
    r = np.corrcoef(x[m], y[m])[0, 1]
    t = r * np.sqrt((N - 2) / (1 - r**2))
    P = 2 * stats.t.sf(t, N - 2)
    print(name, ": N =", N, ", r =", round(r, 3), ", t =", round(t, 2), ", P =", np.format_float_scientific(P, 1))

# %% [markdown]
# By the table in the statement, the 99.9 % level corresponds to $t \approx 3.4$. We have $t = 6.5$ and $11.8$,
# so both correlations are significant. For the whole sample the correlation is moderate ($r = 0.46$): it is spoiled
# by the stars for which GAIA gives 9000–11000 K. In the 6000–9000 K range the correlation is strong ($r = 0.72$).
#
# ## b) The line TeffGAIA = k · TeffTESS
#
# 1. We fit a straight line through the origin to the stars in the 6000–9000 K range,
#    with the uncertainty of $k$ from the fit.

# %%
def line(x, k):
    return k * x

popt, pcov = curve_fit(line, x[mid], y[mid])
k, dk = popt[0], np.sqrt(pcov[0, 0])

xx = np.linspace(6000, 9000, 10)
plt.figure(figsize=(6, 6))
plt.scatter(x[~mid], y[~mid], s=12, c="gray", label="outside the range")
plt.scatter(x[mid], y[mid], s=12, label="6000–9000 K")
plt.plot(xx, k * xx, "r", label="fit")
plt.xlabel("TeffTESS, K")
plt.ylabel("TeffGAIA, K")
plt.legend()
plt.show()
print("k =", round(k, 3), "±", round(dk, 3))

# %% [markdown]
# The slope is slightly above one: on average GAIA gives a temperature about 1.5 % higher than TESS.
#
# ## Answer
#
# | Sample | N | r | t | P |
# |---|---|---|---|---|
# | all | 162 | 0.455 | 6.47 | $1.2\cdot10^{-9}$, significant |
# | below 6000 K | 0 | — | — | no stars |
# | 6000–9000 K | 129 | 0.723 | 11.81 | $3.5\cdot10^{-22}$, significant |
#
# Line in the 6000–9000 K range: $k = 1.015 \pm 0.004$ (uncertainty from the fit).
