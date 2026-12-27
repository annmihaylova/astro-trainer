# %% [markdown]
# # Q25S2 · D3. Confidence in Tomorrow
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2025/Q25S2D.pdf) · no data
#
# The Sun has risen for $N$ days in a row. What is the probability that it rises on day $(N+1)$?
# Plot it for Murmansk and as a map over latitude and $N$, find the latitudes where it drops fastest
# and where the 90th sunrise in a row is more likely than 95 %, and work out the case "$N$ days with sunrises, then $N$ without".

# %%
import numpy as np
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
import astropy.units as u
from astropy.time import Time
from astropy.coordinates import get_sun

# %% [markdown]
# ## Model
#
# There is no sunrise during the polar day and the polar night, when $|\delta| > 90° - |\varphi|$.
# We take the solar declination at the start of each day of 2025.

# %%
dec = get_sun(Time("2025-01-01") + np.arange(365) * u.day).dec.deg

def rises(phi):
    # True for days with a sunrise
    return np.abs(dec) < 90 - abs(phi)

# %% [markdown]
# Beyond the polar circle the days with sunrises form two runs of lengths $M_1$ and $M_2$, in spring and in autumn.
# We get the probability from the calendar. We take all days of the year that follow $N$ sunrises in a row
# and find the fraction of them that also have a sunrise. A run of length $M$ gives $M - N + 1$ such days,
# and only the last one, right after the run, has no sunrise:
#
# $$P(N) = \frac{\sum_k \max(M_k - N, 0)}{\sum_k \max(M_k - N + 1, 0)} \approx 1 - \frac{1}{M - N + 1}.$$
#
# If the Sun rises every day, $P = 1$. If $N$ is larger than the longest run, the probability is undefined.

# %%
def runs(r):
    # lengths of series of sunrise days, the year is cyclic
    r = np.roll(r, -np.argmin(r))  # start from a day without sunrise
    M, n = [], 0
    for x in r:
        if x:
            n += 1
        elif n:
            M.append(n)
            n = 0
    if n:
        M.append(n)
    return np.array(M)

def P(r, N):
    if r.all():
        return np.ones(len(N))
    M = runs(r)[:, None]
    num = np.clip(M - N, 0, None).sum(axis=0)
    den = np.clip(M - N + 1, 0, None).sum(axis=0)
    return np.where(den > 0, num / np.maximum(den, 1), np.nan)

# %% [markdown]
# ## a) Murmansk

# %%
r_m = rises(68 + 58 / 60)
print("runs of sunrises:", runs(r_m), "days; runs without sunrises:", runs(~r_m), "days")

N = np.arange(1, 140)
P_m = P(r_m, N)
plt.figure(figsize=(8, 4))
plt.plot(N, P_m)
plt.xlabel("$N$")
plt.ylabel("$P$")
plt.show()
for n in [1, 90, 130, 131]:
    print("N =", n, ": P =", round(P_m[n - 1], 3))

# %% [markdown]
# $P$ decreases slowly and drops to zero when $N$ reaches the length of the run: after that the polar day
# or night begins.
#
# ## b) Map over latitude and $N$

# %%
lats = np.arange(-90, 90.01, 0.25)
Ns = np.arange(1, 184)
Pmap = np.array([P(rises(f), Ns) for f in lats])

fig, ax = plt.subplots(figsize=(8, 5))
im = ax.pcolormesh(Ns, lats, Pmap, shading="nearest", vmin=0, vmax=1)
ax.set_facecolor("lightgray")
plt.colorbar(im, label="$P$")
ax.set_xlabel("$N$")
ax.set_ylabel(r"latitude $\varphi$, °")
ax.set_ylim(60, 90)
plt.show()

# %% [markdown]
# The map shows the northern polar region. For $|\varphi| < 66.6°$ we have $P = 1$ everywhere, and the southern
# hemisphere is almost a mirror image of the northern one. Gray marks where $N$ sunrises in a row never happen.
#
# ## c) Where confidence drops fastest
#
# $P \approx 1 - 1/(M - N + 1)$ drops faster when the run of sunrises $M$ is shorter.

# %%
for f in [67, 70, 75, 80, 85, 89.5]:
    print(f"φ = {f:4}°: runs of sunrises {runs(rises(f))} days")

# %% [markdown]
# The runs get shorter toward the pole: about 25 days at $85°$ and only 2–3 days at $89.5°$. So confidence
# drops fastest near the poles. Just beyond the polar circle the runs last almost half a year,
# and at lower latitudes $P = 1$ and does not decrease.
#
# ## d) The 90th sunrise in a row with probability above 95 %
#
# This is a sunrise on day $N + 1 = 90$, so $N = 89$.

# %%
p89 = Pmap[:, 88]
good = lats[p89 > 0.95]  # NaN compares as False
print("P > 0.95 for", good.min(), "° ≤ φ ≤", good.max(), "°")

# %% [markdown]
# ## e) $N$ days with sunrises, then $N$ days without
#
# For Murmansk we go through windows of $2N$ days: first $N$ with a sunrise, then $N$ without.
# The probability we want is the fraction of windows followed by a sunrise.

# %%
d = np.tile(r_m, 2).astype(int)  # cyclic year

def P_e(N):
    pattern = np.r_[np.ones(N), np.zeros(N)]
    good = hit = 0
    for s in range(365):
        if np.array_equal(d[s:s + 2 * N], pattern):
            good += 1
            hit += d[s + 2 * N]
    return hit / good if good else np.nan

Ne = np.arange(1, 100)
Pe = np.array([P_e(n) for n in Ne])

plt.figure(figsize=(8, 4))
plt.plot(Ne, Pe, "o", ms=3)
plt.xlabel("$N$")
plt.ylabel("$P$")
plt.show()
print("P = 1/2 for N =", Ne[Pe == 0.5], "; P = 1 for N =", Ne[Pe == 1], "; for N >", Ne[~np.isnan(Pe)].max(), "undefined")

# %% [markdown]
# Such a window covers the start of the polar night (50 days) or of the polar day (54 days).
#
# For $N < 50$ neither of them is over yet, and $P = 0$. At $N = 50$ the polar night ends
# but the polar day still goes on: $P = 1/2$. For $51 \le N \le 53$ only the polar day fits,
# it is not over, and $P = 0$. At $N = 54$ it ends: $P = 1$. For $N > 54$ there are no such windows.
#
# ## Answer
#
# | Item | Result |
# |---|---|
# | a) | $P(N) \approx 1 - 1/(M - N + 1)$; in Murmansk the runs of sunrises are 130 and 131 days, $P(1) = 0.992$, $P(90) = 0.976$, $P(130) = 0.33$, $P(131) = 0$ |
# | b) | map in the solution: $P = 1$ for $\lvert\varphi\rvert < 66.6°$, beyond the polar circle a cutoff at $N \approx M(\varphi)$ |
# | c) | near the poles: the runs of sunrises are shortest there |
# | d) | $\lvert\varphi\rvert \le 71.25°$ ($N = 89$) |
# | e) | for Murmansk: $P = 0$ for $N < 50$, $1/2$ for $N = 50$, $0$ for $51 \le N \le 53$, $1$ for $N = 54$, undefined beyond that |
