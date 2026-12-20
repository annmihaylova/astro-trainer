# %% [markdown]
# # Q25S2 · D2. Kepler's Great-Grandchildren
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2025/Q25S2D.pdf) · data: `Mars_trace.png`
#
# We are given a collage of images of Mars from April 2025: positions of Mars with dates, the point of its most recent
# station (II/23/14:20) and two bright stars. We need to name the stars, measure how the angular
# distance of Mars from the stationary point grows, fit the given model $D(t)$ and find the semi-major axis of Mars.

# %%
import numpy as np
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.optimize import curve_fit
import astropy.units as u
from astropy.time import Time

DATA = ""  # folder with the task files

# %% [markdown]
# 1. We read the image. The labels (month / day / time) are read from an enlarged image,
#    and the positions of the points are measured in pixels (center of the bright spot). We take the position
#    uncertainty as 2 pixels: the images of Mars are slightly blurred.

# %%
img = plt.imread(DATA + "Mars_trace.png")

station = ("2025-02-23 14:20", (2384.8, 2859.3))  # red dot
mars = {
    "2025-03-29 20:25": (1772.1, 2814.1),
    "2025-03-31 21:10": (1703.1, 2801.5),
    "2025-04-02 21:07": (1634.0, 2790.3),
    "2025-04-03 21:21": (1599.8, 2785.4),
    "2025-04-14 21:57": (1183.3, 2705.3),
    "2025-04-16 20:31": (1102.8, 2690.8),
}
stars = {"Castor": (2177.6, 2129.2), "Pollux": (1797.8, 2398.9)}
xy = np.array(list(mars.values()))

fig, ax = plt.subplots(figsize=(10, 6))
ax.imshow(img[2050:2950, 1000:2500], extent=(1000, 2500, 2950, 2050))
ax.plot(*xy.T, "o", mfc="none", mec="cyan", ms=10, label="Mars")
ax.plot(*station[1], "s", mfc="none", mec="red", ms=12, label="stationary point")
for name, (x, y) in stars.items():
    ax.text(x + 40, y, name, color="yellow", fontsize=12)
ax.set_xlabel("$x$, px")
ax.set_ylabel("$y$, px")
ax.legend(loc="upper left")
plt.show()

# %% [markdown]
# ## a) Bright stars
#
# In April 2025 Mars was moving through Gemini toward Cancer. The two bright stars above its track are **Castor
# and Pollux** ($\alpha$ and $\beta$ Geminorum). Near the bottom edge of the collage one more bright star is visible: Procyon.
#
# ## b) Distance traveled versus time
#
# $D$ is the distance of Mars from the stationary point in pixels (relative units),
# $t$ is the time since the stationary point in years.

# %%
t = (Time(list(mars.keys())) - Time(station[0])).to_value(u.yr)
D = np.hypot(xy[:, 0] - station[1][0], xy[:, 1] - station[1][1])
sD = 2 * np.sqrt(2)  # px: errors of Mars and station positions

for ti, Di in zip(t, D):
    print(f"t = {ti * 365.25:5.2f} d, D = {Di:6.1f} px")

plt.figure(figsize=(8, 4))
plt.errorbar(t * 365.25, D, yerr=sD, fmt="o")
plt.xlabel("$t$ since stationary point, d")
plt.ylabel("$D$, px")
plt.show()

# %% [markdown]
# The distance grows faster than linearly: after the stationary point Mars speeds up in direct motion.
#
# ## c) Semi-major axis
#
# 1. The model from the statement:
#
#    $$D(t) = 2\pi t - \operatorname{arccot}\frac{\cos 2\pi f_a(t + t_0) - 1/a}{\sin 2\pi f_a(t + t_0)} + \text{const},
#    \quad f_a = 1 - a^{-3/2},\quad t_0 = 0.058\ln a + 0.075.$$
#
#    We compute $\operatorname{arccot}(x/y)$ as `arctan2(y, x)`. We choose the constant so that $D(0) = 0$.
#
# 2. Our $D$ is in pixels, so we fit $D_{pix} = k\,D(t; a)$ with two parameters: $a$ and the scale $k$.

# %%
def D_raw(t, a):
    f = 1 - a**-1.5
    t0 = 0.058 * np.log(a) + 0.075
    ph = 2 * np.pi * f * (t + t0)
    return 2 * np.pi * t - np.arctan2(np.sin(ph), np.cos(ph) - 1 / a)

def D_model(t, a):
    # shifted so that D(0) = 0
    return D_raw(t, a) - D_raw(0, a)

popt, pcov = curve_fit(lambda t, a, k: k * D_model(t, a), t, D, p0=[1.5, 5000],
                       sigma=np.full_like(t, sD), absolute_sigma=True)
a, k = popt
da = np.sqrt(pcov[0, 0])

tt = np.linspace(0, 0.16, 200)
plt.figure(figsize=(8, 4))
plt.errorbar(t * 365.25, D, yerr=sD, fmt="o", label="image")
plt.plot(tt * 365.25, k * D_model(tt, a), label="model")
plt.xlabel("$t$ since stationary point, d")
plt.ylabel("$D$, px")
plt.legend()
plt.show()
print("a =", round(a, 2), "±", round(da, 2), "AU")

# %% [markdown]
# ## d) Uncertainty
#
# We take the uncertainty from the fit (`pcov`) with a position error of 2 pixels: $\pm 0.06$ AU.
# We take the moment of the stationary point from the collage as exact.
#
# ## e) Comparison with the known value
#
# Our estimate is 5 % below the tabulated value $a = 1.524$ AU, a little more than one uncertainty:
# the agreement is satisfactory. The model assumes circular orbits (Mars has $e = 0.09$),
# and the arc after the stationary point is short. Still, from six images over three weeks we got the semi-major axis
# to about 5 %.
#
# ## f) Meaning of $t_0$ and $f_a$
#
# $2\pi t$ is the rotation of the Earth along its orbit (year = 1), and $\operatorname{arccot}$ is the direction to Mars
# from the Earth in a frame rotating together with the Earth.
#
# * $f_a = 1 - a^{-3/2}$ is the difference between the angular velocities of the Earth and Mars in revolutions per year
#   (by Kepler's third law $T = a^{3/2}$), that is, the synodic frequency; $1/f_a$ is the synodic period.
# * $t_0$ is the time from opposition to the stationary point: at $t = -t_0$ the phase is zero (opposition),
#   and at $t = 0$ the planet is stationary.

# %%
a0 = 1.524
f0 = 1 - a0**-1.5
t0 = 0.058 * np.log(a0) + 0.075
print("synodic period", round(365.25 / f0), "d, t0 =", round(t0 * 365.25), "d")

# %% [markdown]
# The synodic period of Mars, 780 days, is a well-known value. Opposition was on January 16, 2025,
# and the stationary point on February 24, 39 days later; the formula gives 36 days.
#
# ## Answer
#
# | Item | Result |
# |---|---|
# | a) | Castor and Pollux ($\alpha$ and $\beta$ Geminorum) |
# | b) | table and plot of $D(t)$ above, $D$ from 614 to 1293 px over 34–52 d after the stationary point |
# | c) | $a = 1.45$ AU |
# | d) | $\pm 0.06$ AU (from the fit) |
# | e) | tabulated 1.524 AU; the estimate is 5 % lower: circular-orbit model and a short arc |
# | f) | $f_a$ is the synodic frequency (synodic period 780 d), $t_0$ is the time from opposition to the stationary point (36 d) |
