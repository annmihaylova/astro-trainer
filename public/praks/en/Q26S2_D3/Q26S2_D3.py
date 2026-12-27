# %% [markdown]
# # Q26S2 · D3. Flares of Insight
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2026/Q26S2D.pdf) · data: `solar_flares_2025.tsv`
#
# We have the GOES catalog of X-ray flares for 2025: start, peak and end times, class, flux
# and active region number. Study the distributions of class and duration and the relation between flux
# and duration, find the most active regions and the fraction of strong flares.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.stats import spearmanr

DATA = ""  # folder with the task files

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
# Class C is the most common and X is the rarest. There are fewer B flares than C, although weak flares are more
# common in nature: in 2025, near the cycle maximum, the solar background itself was at the C level and hid them.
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
# The distribution has a long tail, so we use the median and not the mean. The catalog gives times
# to the nearest minute, so the answer is $14 \pm 1$ min.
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
# The relation is weak and positive: powerful flares last longer on average. But at a given duration the flux
# varies by two orders of magnitude, so the duration does not predict the power of a particular flare.
#
# ## d) The most active regions
#
# We leave out flares without a region number.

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
# The fraction is $f = N_{M+X}/N$, with a binomial error $\sigma_f = \sqrt{f(1-f)/N}$.

# %%
Ns = df["letter"].isin(["M", "X"]).sum()
N = len(df)
f = Ns / N
ef = np.sqrt(f * (1 - f) / N)
print("strong flares", Ns, "of", N, ": fraction", round(100 * f, 1), "±", round(100 * ef, 1), "%")
print("on average", round(Ns / 365, 2), "strong flares per day")

# %% [markdown]
# Strong flares are rare: about one in eight in the catalog, M several times rarer than C, X rarer still.
# The true fraction is even lower, because weak flares are hardly ever recorded on a high background.
# But near the cycle maximum M flares happen almost every day, and in this sense only X flares are rare.
#
# ## Answer
#
# | Part | Result |
# |---|---|
# | a) Classes B / C / M / X | 122 / 2407 / 318 / 18; C is the most common, X the rarest |
# | b) Median duration | $14 \pm 1$ min |
# | c) Flux and duration | weak positive relation, $r_s = 0.24$ |
# | d) Five most active regions (total / M / X) | 4274: 55 / 6 / 4; 4246: 39 / 14 / 0; 4294: 39 / 9 / 0; 4168: 32 / 8 / 0; 4100: 26 / 6 / 0 |
# | e) Fraction of M and X | $11.7 \pm 0.6\,\%$ (336 of 2865): rare in the catalog, yet about 0.9 per day |
