# %% [markdown]
# # Q24S3 · D2. Shoot While the Night Is Young
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2024/Q24S3D.pdf) · data: `SAIskybrightness.tsv`
#
# An astronomer images a faint nebula (50 photons per pixel per second) from midnight to 4:00,
# and the sky background rises steeply toward morning. We need to plot the signal-to-noise ratio against time, find
# the best moment to stop, and say how many times better the SNR would have been then.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.integrate import cumulative_trapezoid

DATA = ""  # folder with the task files

# %% [markdown]
# 1. We read the data: time from midnight in days and the background brightness $B$. The exposure started
# at midnight, so we take $t \ge 0$.

# %%
df = pd.read_csv(DATA + "SAIskybrightness.tsv", sep="\t")
df.columns = ["t", "B"]
df = df[df["t"] >= 0]

plt.figure(figsize=(8, 4))
plt.plot(df["t"] * 24, df["B"])
plt.yscale("log")
plt.xlabel("time from midnight, h")
plt.ylabel("$B$, photons/px/s")
plt.show()

# %% [markdown]
# At night the background is about 900; twilight begins at 1:30, and by 4:00 the background has grown by a factor of $10^4$.
#
# 2. SNR. Over time $t$ a pixel receives $St$ photons from the nebula and $\int_0^t B\,dt'$
# from the sky. For a Poisson flux the noise is the square root of the total number of photons, so
#
# $$\text{SNR}(t) = \frac{St}{\sqrt{St + \int_0^t B(t')\,dt'}}.$$
#
# With a constant background $\text{SNR} \propto \sqrt t$, but when the background rises quickly, the noise grows
# faster than the signal. We compute the integral with the trapezoidal rule, with time in seconds.

# %%
S = 50
t = df["t"].values * 86400
Bint = cumulative_trapezoid(df["B"].values, t)  # integral from midnight to each later point
t = t[1:]
snr = S * t / np.sqrt(S * t + Bint)
h = t / 3600

plt.figure(figsize=(8, 4))
plt.plot(h, snr)
plt.xlabel("end of exposure from midnight, h")
plt.ylabel("SNR")
plt.show()

# %% [markdown]
# 3. We find the maximum and compare it with the SNR at 4:00.

# %%
i = np.argmax(snr)
snr4 = snr[np.argmin(np.abs(h - 4))]
print("stop at t =", round(h[i], 2), "h, SNR =", round(snr[i], 1))
print("at 4:00 SNR =", round(snr4, 1), ", which is", round(snr[i] / snr4, 1), "times worse")

# %% [markdown]
# $2.1$ h is 2:06. After that the photons of the dawn bring only noise, and the SNR drops quickly.
# The data step is 2 minutes, so the moment is found to that accuracy.
#
# ## Answer
#
# | Quantity | Value |
# |---|---|
# | Best moment to stop | about 2:06 |
# | SNR at that moment | $\approx 136$ (per pixel) |
# | SNR when stopping at 4:00 | $\approx 7.7$ |
# | Gain | a factor of $\approx 17.7$ |
