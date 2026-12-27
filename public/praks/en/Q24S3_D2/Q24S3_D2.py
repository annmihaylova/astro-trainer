# %% [markdown]
# # Q24S3 · D2. Shoot While the Night Is Young
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2024/Q24S3D.pdf) · data: `SAIskybrightness.tsv`
#
# An astronomer images a faint nebula (50 photons per pixel per second) from midnight to 4:00, and the sky
# background rises steeply toward morning. Plot the signal-to-noise ratio against time, find the best moment
# to stop, and say how many times better the SNR would have been then.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.integrate import cumulative_trapezoid

DATA = ""  # folder with the task files

# %% [markdown]
# ## Sky background
#
# Time in the file is counted from midnight in days. The exposure started at midnight, so we take $t \ge 0$.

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
# At night the background $B$ is about 900. It starts to rise at 1:30 with twilight and grows by a factor of $10^4$ by 4:00.
#
# ## Signal-to-noise ratio
#
# Over time $t$ a pixel receives $St$ photons from the nebula ($S = 50$ per second) and $\int_0^t B\,dt'$ from the sky.
# The flux is Poisson, so the noise is the square root of the total number of photons:
#
# $$\text{SNR}(t) = \frac{St}{\sqrt{St + \int_0^t B(t')\,dt'}}.$$
#
# With a constant background $\text{SNR} \propto \sqrt t$. When the background rises quickly, the noise grows faster than the signal.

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
# ## Best moment to stop

# %%
i = np.argmax(snr)
snr4 = snr[np.argmin(np.abs(h - 4))]
print("stop at t =", round(h[i], 2), "h, SNR =", round(snr[i], 1))
print("at 4:00 SNR =", round(snr4, 1), ", which is", round(snr[i] / snr4, 1), "times worse")

# %% [markdown]
# The best moment is 2:06, accurate to the data step of 2 minutes. After that the dawn brings only noise, and the SNR drops quickly.
#
# ## Answer
#
# | Quantity | Value |
# |---|---|
# | Best moment to stop | about 2:06 |
# | SNR at that moment | $\approx 136$ (per pixel) |
# | SNR when stopping at 4:00 | $\approx 7.7$ |
# | Gain | a factor of $\approx 17.7$ |
