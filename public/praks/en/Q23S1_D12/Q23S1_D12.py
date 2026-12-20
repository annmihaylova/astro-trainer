# %% [markdown]
# # Q23S1 · D12. Black Humor
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2023/Q23S1D.pdf) · data: `zT.dat`
#
# We are given the temperature of the cosmic microwave background $T$ with uncertainty $\sigma$ at different redshifts $z$.
# We need to find the parameters $m$ and $\Omega_m$ of the Gelo et al. (2022) model from a heat map of the sum
# of squared residuals $S^2$ and compare this model with the simple $T = T_0(1+z)$.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"

DATA = ""  # folder with the task files

# %% [markdown]
# 1. We read the data.

# %%
df = pd.read_csv(DATA + "zT.dat", sep=r"\s+", comment="!", names=["z", "T", "sigma"])
z, T, s = df["z"].values, df["T"].values, df["sigma"].values
print(len(df), "points, z from", z.min(), "to", z.max())

# %% [markdown]
# ## a) Heat map of $S^2(m, \Omega_m)$
#
# 1. We write down the model from the statement ($w_r = 1/3$, $T_0 = 2.7255$ K) and the weighted sum of squared residuals
#
# $$S^2 = \sum_i \frac{\left(T_i - f(z_i)\right)^2}{\sigma_i^2}.$$

# %%
T0, wr = 2.7255, 1 / 3

def model(z, m, Om):
    return T0 * (1 + z) ** (3 * wr) * (((m - 3 * Om) + m * (Om - 1) * (1 + z) ** (m - 3))
                                     / ((m - 3) * Om)) ** wr

def S2(m, Om):
    return np.sum(((T - model(z, m, Om)) / s) ** 2)

# %% [markdown]
# 2. We compute $S^2$ on a grid with step 0.01, find the smallest value and draw the map.
#    The color is on a log scale, otherwise the valley of the minimum is not visible.

# %%
mg = np.round(np.arange(0.03, 0.405, 0.01), 2)
Og = np.round(np.arange(0.20, 0.405, 0.01), 2)
grid = np.array([[S2(m, Om) for m in mg] for Om in Og])
i, j = np.unravel_index(grid.argmin(), grid.shape)
m_best, Om_best = mg[j], Og[i]

plt.figure(figsize=(8, 5))
plt.imshow(np.log10(grid), origin="lower", aspect="auto", cmap="viridis_r",
           extent=[mg[0] - 0.005, mg[-1] + 0.005, Og[0] - 0.005, Og[-1] + 0.005])
plt.colorbar(label="$\\lg S^2$")
plt.plot(m_best, Om_best, "r*", ms=14)
plt.xlabel("$m$")
plt.ylabel("$\\Omega_m$")
plt.show()
print("minimum: m =", m_best, ", Omega_m =", Om_best, ", S2 =", round(grid[i, j], 3))

# %% [markdown]
# 3. The minimum lies on the edge of the grid ($m = 0.03$), and a shallow valley runs along the left edge.
#    We look beyond the edge: at $m = 0.01$ we scan $\Omega_m$ from 0.01 to 1 with a fine step.

# %%
Om_fine = np.arange(0.01, 1, 0.001)
print("on the grid S2 =", round(grid[i, j], 4), ", at m = 0.01 S2 =", round(min(S2(0.01, Om) for Om in Om_fine), 4))

# %% [markdown]
# Beyond the edge of the grid $S^2$ is a little smaller still, so the point we found is not the global minimum.
# But the difference is only in the fourth digit: $S^2$ is almost constant along the valley. The data fix only
# the position of the valley (one combination of $m$ and $\Omega_m$), not the two parameters separately.
#
# ## b) $T(z)$ and the simple model
#
# 1. $T = T_0(1+z)$ has no free parameters, so $S^2$ is computed directly. We plot both models.

# %%
S2_simple = np.sum(((T - T0 * (1 + z)) / s) ** 2)

zz = np.linspace(0, 3.4, 300)
plt.figure(figsize=(8, 4))
plt.errorbar(z, T, s, fmt="o", ms=3, capsize=2, label="data")
plt.plot(zz, T0 * (1 + zz), "k--", label="$T_0(1+z)$")
plt.plot(zz, model(zz, m_best, Om_best), "r", label="Gelo model")
plt.xlabel("$z$")
plt.ylabel("$T$, K")
plt.legend()
plt.show()
print("S2 of the simple model =", round(S2_simple, 2), ", of the Gelo model =", round(grid[i, j], 2))

# %% [markdown]
# The curves almost coincide. The Gelo model lowers $S^2$ by about 1 at the cost of two extra
# parameters, and an extra parameter by itself lowers $S^2$ by 1 on average. So the data
# do not call for a departure from $T_0(1+z)$.
#
# ## Answer
#
# | Quantity | Value |
# |---|---|
# | Minimum on the grid | $m = 0.03$, $\Omega_m = 0.29$, $S^2 = 22.09$ |
# | Is it the global minimum | no: it is on the edge of the grid, beyond the edge $S^2$ is slightly smaller; the minimum is stretched into a valley |
# | $S^2$ of the simple model $T_0(1+z)$ | 23.26 |
