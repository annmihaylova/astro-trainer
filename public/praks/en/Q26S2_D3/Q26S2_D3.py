# %% [markdown]
# # Q26S2 · D3. Flares of Insight
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2026/Q26S2D.pdf) · data: `solar_flares_2025.tsv`
#
# We are given the GOES catalog of X-ray flares for 2025: start, peak and end times, class,
# flux and active region number. We need to look at the distributions of class and duration,
# the relation between flux and duration, the most active regions and the fraction of strong flares.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.stats import spearmanr

DATA = ""  # folder with the task files

# %% [markdown]
# 1. We read the data. The class letter (B, C, M, X) goes into a separate column.

# %%
df = pd.read_csv(DATA + "solar_flares_2025.tsv", sep="\t",
                 parse_dates=["start_time", "peak_time", "end_time"])
df["letter"] = df["class"].str[0]
print(len(df), "flares")
df.head()

# %% [markdown]
# ## a) Distribution by class

# %%
counts = df["letter"].value_counts().reindex(["B", "C", "M", "X"])
print(counts.to_string())

plt.figure(figsize=(8, 4))
plt.bar(counts.index, counts.values)
plt.yscale("log")
plt.xlabel("class")
plt.ylabel("number of flares")
plt.show()

# %% [markdown]
# Class C is the most common and X the rarest. There are fewer B flares than C, although weak flares
# are more common in nature: in 2025, near the cycle maximum, the solar background itself was at the C level,
# and weak flares are not visible against it.
#
# ## b) Durations

# %%
df["dur"] = (df["end_time"] - df["start_time"]).dt.total_seconds() / 60
med = df["dur"].median()

plt.figure(figsize=(8, 4))
plt.hist(df["dur"], bins=np.arange(0, 151, 2))
plt.axvline(med, color="C3", label="median")
plt.xlabel("duration, min")
plt.ylabel("number of flares")
plt.legend()
plt.show()
print("median duration:", round(med), "min")

# %% [markdown]
# The distribution has a long tail toward long flares, so the median works better here than the mean.
# The catalog gives times to the nearest minute, so the answer is $14 \pm 1$ min.
#
# ## c) Flux and duration

# %%
plt.figure(figsize=(8, 5))
plt.scatter(df["dur"], df["flux"], s=4, alpha=0.4)
plt.xscale("log")
plt.yscale("log")
plt.xlabel("duration, min")
plt.ylabel("$F$, W/m²")
plt.show()

rs, p = spearmanr(df["dur"], df["flux"])
print("Spearman coefficient r_s =", round(rs, 2))

# %% [markdown]
# The cloud is very wide: at a given duration the flux varies by two orders of magnitude. The rank correlation
# is positive but small, so the relation is weak: powerful flares last longer on average,
# but the power of a particular flare cannot be predicted from its duration.
#
# ## d) The most active regions
#
# 1. Flares without a region number are left out of the count.

# %%
reg = df.dropna(subset=["region"]).copy()
reg["region"] = reg["region"].astype(int)
print("flares with a region number:", len(reg))
top = reg["region"].value_counts().head(5).index
table = pd.DataFrame({
    "total": reg["region"].value_counts()[top],
    "M": reg[reg["letter"] == "M"]["region"].value_counts().reindex(top, fill_value=0),
    "X": reg[reg["letter"] == "X"]["region"].value_counts().reindex(top, fill_value=0),
})
table

# %% [markdown]
# ## e) Fraction of strong flares
#
# 1. The fraction is $f = N_{M+X}/N$, and its uncertainty is binomial, $\sigma_f = \sqrt{f(1-f)/N}$.

# %%
Ns = df["letter"].isin(["M", "X"]).sum()
N = len(df)
f = Ns / N
ef = np.sqrt(f * (1 - f) / N)
print("strong flares", Ns, "of", N, ": fraction", round(100 * f, 1), "±", round(100 * ef, 1), "%")
print("on average", round(Ns / 365, 2), "strong flares per day")

# %% [markdown]
# About one flare in eight in the catalog is strong, and the more powerful the class, the rarer the flares
# (M is several times rarer than C, and X rarer still). So strong flares are rare events, although the fraction
# is overestimated: weak flares on a high background are hardly ever recorded. At the same time, near the cycle
# maximum M flares happen almost every day, and only X flares are rare.
#
# ## Answer
#
# | Part | Result |
# |---|---|
# | a) Classes B / C / M / X | 122 / 2407 / 318 / 18; C is the most common, X the rarest |
# | b) Median duration | $14 \pm 1$ min |
# | c) Flux and duration | weak positive relation, $r_s = 0.24$ |
# | d) Five most active regions (total / M / X) | 4274: 55 / 6 / 4; 4246: 39 / 14 / 0; 4294: 39 / 9 / 0; 4168: 32 / 8 / 0; 4100: 26 / 6 / 0 |
# | e) Fraction of M and X | $11.7 \pm 0.6\,\%$ (336 of 2865), about 0.9 per day |
