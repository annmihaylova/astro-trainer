# %% [markdown]
# # Q25S2 · D1. An Ace up the Galactic Sleeve
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2025/Q25S2D.pdf) · data: `r_curve.txt`
#
# The Sagittarius and Perseus arms are given as logarithmic spirals $R(\lambda) = |R_0 - X_0|\,e^{\lambda\tan i}$.
# We need to draw the arms in heliocentric coordinates, find the distance from the Sun to each
# arm and plot the radial velocity of objects in the arms as a function of Galactic longitude $l$.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"

DATA = ""  # folder with the task files

# %% [markdown]
# Arm parameters from the statement and the rotation curve: $R$ (kpc) and circular velocity $\Theta$ (km/s).

# %%
R0 = 8.0
arms = {"Sagittarius": (1.3, -13.0), "Perseus": (-1.7, -6.2)}  # X0 (kpc), i (deg)

rc = pd.read_csv(DATA + "r_curve.txt", sep=r"\s+", names=["R", "V"])
Theta0 = np.interp(R0, rc.R, rc.V)
print("Theta(R0) =", round(Theta0, 1), "km/s")

# %% [markdown]
# ## a) Sketch of the arms
#
# 1. The $X$ axis points from the Sun to the center, $Y$ along the rotation, the center is at $(R_0, 0)$. This is the view from the north
#    Galactic pole, with clockwise rotation. The longitude $\lambda$ is measured from the direction
#    "center → Sun", also clockwise, so
#
#    $$X = R_0 - R\cos\lambda,\qquad Y = R\sin\lambda.$$
#
#    At $\lambda = 0$ the arm crosses the $X$ axis at $X_0$, as the statement says.
#
# 2. We take $\lambda \in [-90°; 90°]$: a quarter turn to each side of the "Sun – center" line.
#    This is the neighborhood of the Sun within a few kpc, where the arms are actually traced.

# %%
lam = np.radians(np.linspace(-90, 90, 2001))

def arm_xy(X0, i):
    R = abs(R0 - X0) * np.exp(lam * np.tan(np.radians(i)))
    return R0 - R * np.cos(lam), R * np.sin(lam), R

fig, ax = plt.subplots(figsize=(7, 7))
for name, (X0, i) in arms.items():
    X, Y, R = arm_xy(X0, i)
    ax.plot(X, Y, lw=2, label="arm of " + name)
ax.plot(0, 0, "o", color="gold", mec="k", ms=12, label="Sun")
ax.plot(R0, 0, "ko", ms=12, label="Galactic center")
ax.set_aspect("equal")
ax.set_xlabel("$X$, kpc")
ax.set_ylabel("$Y$, kpc")
ax.legend(loc="lower left")
plt.show()

# %% [markdown]
# The Sagittarius arm runs between the Sun and the center, the Perseus arm runs outside.
#
# ## b) Distance from the Sun to the arms
#
# The nearest point of an arm does not lie exactly on the $X$ axis: the spiral is inclined to a circle by the angle $i$.
# So we take the minimum of $\sqrt{X^2 + Y^2}$ over the points of the arm.

# %%
for name, (X0, i) in arms.items():
    X, Y, R = arm_xy(X0, i)
    print("arm of", name, ": d =", round(np.hypot(X, Y).min(), 2), "kpc")

# %% [markdown]
# This is slightly less than $|X_0|$. $X_0$ is given to $0.1$ kpc, so the uncertainty is about $0.05$ kpc.
#
# ## c) Radial velocity versus longitude
#
# The objects of an arm and the Sun move on circles. For circular rotation there is a well-known formula
#
# $$V_r = \left(\Theta(R)\,\frac{R_0}{R} - \Theta_0\right)\sin l,$$
#
# where $l$ is the Galactic longitude of the point, $\tan l = Y/X$. We get $\Theta(R)$ by interpolating the table.

# %%
plt.figure(figsize=(8, 4))
for name, (X0, i) in arms.items():
    X, Y, R = arm_xy(X0, i)
    l = np.degrees(np.arctan2(Y, X)) % 360
    Vr = (np.interp(R, rc.R, rc.V) * R0 / R - Theta0) * np.sin(np.radians(l))
    print("arm of", name, ": V_r from", round(Vr.min()), "to", round(Vr.max()), "km/s")
    plt.plot(l, Vr, ".", ms=2, label="arm of " + name)
plt.axhline(0, color="gray", lw=0.8)
plt.xticks(np.arange(0, 361, 45))
plt.xlabel("$l$, °")
plt.ylabel("$V_r$, km/s")
plt.legend()
plt.show()

# %% [markdown]
# The Sagittarius arm is inside the solar orbit, where the angular velocity is higher: in quadrant I the objects
# recede, in quadrant IV they approach. The loops are the stretches where the line of sight crosses the arm twice;
# the far part in quadrant IV goes beyond the solar circle, and there $V_r > 0$.
# The Perseus arm is outside, and the signs are reversed: in quadrant II $V_r < 0$, in III $V_r > 0$.
#
# ## Answer
#
# | Item | Result |
# |---|---|
# | a) | sketch above, $\lambda \in [-90°; 90°]$ |
# | b) Sagittarius arm | $1.27 \pm 0.05$ kpc |
# | b) Perseus arm | $1.69 \pm 0.05$ kpc |
# | c) | plot of $V_r(l)$ above: Sagittarius up to $+79$ km/s in quadrant I and down to $-24$ km/s in IV, Perseus from $-31$ to $+58$ km/s: $< 0$ in II and $> 0$ in III |
