# %% [markdown]
# # Q23S1 · D13. The Local Volume
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2023/Q23S1D.pdf) · data: `LVG.xlsx`
#
# We are given a table of galaxy groups around the Local Group: galactic coordinates $l, b$, distance
# modulus $\mu$, extinction $A$ and heliocentric radial velocity. We need the radius and volume
# of the region covered by these groups, and the Hubble constant with its uncertainty.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.optimize import curve_fit
from astropy.coordinates import SkyCoord
import astropy.units as u

DATA = ""  # folder with the task files

# %% [markdown]
# 1. We read the data (the table has extra columns on the right, we take the first eight).

# %%
df = pd.read_excel(DATA + "LVG.xlsx").iloc[:, :8]
df.columns = ["name", "group", "const", "l", "b", "mu", "A", "Vh"]
print(len(df), "groups")
df.head()

# %% [markdown]
# 2. Distances. The modulus $\mu$ includes extinction, the true modulus is $\mu - A$:
#
# $$D = 10^{\,0.2(\mu - A) + 1}\ \text{pc}.$$

# %%
D = 10 ** (0.2 * (df["mu"] - df["A"]) + 1) / 1e6   # Mpc

# %% [markdown]
# ## a) Radius and volume of the region
#
# 1. The radius of the region is the distance to the farthest group, and the volume is that of a sphere. The moduli are given
#    with a step of 0.1 mag; half a step gives a distance uncertainty of $0.2\ln 10 \cdot 0.05 \approx 2.3\,\%$,
#    and the relative uncertainty of the volume is three times larger.

# %%
R = D.max()
dR = R * 0.2 * np.log(10) * 0.05
V = 4 / 3 * np.pi * R**3
print("farthest group:", df.loc[D.idxmax(), "group"])
print("R =", round(R, 1), "±", round(dR, 1), "Mpc")
print("V =", round(V / 1e4, 1), "±", round(3 * V * dR / R / 1e4, 1), "· 10^4 Mpc^3")

# %% [markdown]
# ## b) The Hubble constant
#
# 1. We convert the velocities to the Local Group frame. The Sun moves toward the apex $(93°, -4°)$
#    at 316 km/s. If $\theta$ is the angle between a group and the apex, the Sun approaches
#    the group at $316\cos\theta$, so
#
# $$V_{LG} = V_{r\odot} + 316\cos\theta\ \text{km/s}.$$

# %%
gal = SkyCoord(l=df["l"].values * u.deg, b=df["b"].values * u.deg, frame="galactic")
apex = SkyCoord(l=93 * u.deg, b=-4 * u.deg, frame="galactic")
V = df["Vh"] + 316 * np.cos(gal.separation(apex).rad)

# %% [markdown]
# 2. The Hubble law works when peculiar velocities are small compared with $HD$. So we drop
#    the groups closer than 5 Mpc (there $HD \lesssim 400$ km/s, about the same as peculiar velocities) and the groups in the core
#    of the Virgo cluster, within 10° of M87 ($l = 283.8°$, $b = 74.5°$): their velocities are motion inside the cluster.

# %%
virgo = SkyCoord(l=283.8 * u.deg, b=74.5 * u.deg, frame="galactic")
near = D < 5
core = gal.separation(virgo).deg < 10
use = ~near & ~core
print("closer than 5 Mpc:", ", ".join(df.loc[near, "group"]))
print("Virgo core:", ", ".join(df.loc[core, "group"]))

# %% [markdown]
# 3. We fit a straight line $V = HD$ through the origin, with the uncertainty of $H$ from the fit.

# %%
def hubble(D, H):
    return H * D

popt, pcov = curve_fit(hubble, D[use], V[use])
H, dH = popt[0], np.sqrt(pcov[0, 0])

dd = np.linspace(0, 18, 10)
plt.figure(figsize=(8, 4))
plt.scatter(D[use], V[use], s=20, label="used")
plt.scatter(D[~use], V[~use], s=20, marker="x", label="excluded")
plt.plot(dd, H * dd, "r", label="$V = HD$")
plt.xlabel("$D$, Mpc")
plt.ylabel("$V_{LG}$, km/s")
plt.legend()
plt.show()
print("H =", round(H), "±", round(dH), "km/s/Mpc from", use.sum(), "groups")
print("used:", ", ".join(df.loc[use, "group"]))

# %% [markdown]
# The scatter of the points around the line is large (several hundred km/s): these are the peculiar velocities of the groups
# and the distance errors. The value of $H$ from these data is noticeably larger than the modern
# $H_0 \approx 70$ km/s/Mpc.
#
# ## Answer
#
# | Quantity | Value |
# |---|---|
# | Radius of the region $R$ | $17.4 \pm 0.4$ Mpc (the farthest group is NGC 3245) |
# | Volume $V = \frac43\pi R^3$ | $(2.2 \pm 0.2)\cdot 10^4$ Mpc³ |
# | Hubble constant | $H = 102 \pm 5$ km/s/Mpc (43 groups, uncertainty from the fit) |
#
# All groups are used except the five nearest and the five groups in the Virgo core; the list is printed above.
