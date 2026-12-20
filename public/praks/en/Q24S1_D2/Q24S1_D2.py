# %% [markdown]
# # Q24S1 · D2. Mr. Globular
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2024/Q24S1D.pdf) · data: `gc.dat`
#
# For 32 globular clusters we are given $\alpha$, $\delta$, radial velocities and two distance estimates
# (Harris 2010 and Zhou et al. 2023). We need to plot maps in Galactic coordinates, compare the
# distances, check whether $V_r$ depends on longitude, and find the clusters inside the bar, the thick disk and the thin disk.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from matplotlib.patches import Ellipse
from scipy.optimize import curve_fit

DATA = ""  # folder with the task files

# %% [markdown]
# 1. We read the data. `D_TW` comes with an uncertainty after "±", which gives two extra columns.

# %%
df = pd.read_csv(DATA + "gc.dat", sep=r"\s+", comment="!",
                 names=["name", "ra", "dec", "rv", "DH", "DT", "pm", "eDT"])
df.head()

# %% [markdown]
# 2. We convert the coordinates to Galactic ones with the formulas and constants from the statement
# ($\alpha_{NGP} = 12^h51.4^m$, $\delta_{NGP} = 27.13°$, $l' = 122.9°$):
#
# $$\sin b = \sin\delta\sin\delta_{NGP} + \cos\delta\cos\delta_{NGP}\cos(\alpha-\alpha_{NGP}),$$
# $$\cos b\,\sin(l'-l) = \cos\delta\sin(\alpha-\alpha_{NGP}),$$
# $$\cos b\,\cos(l'-l) = \sin\delta\cos\delta_{NGP} - \cos\delta\sin\delta_{NGP}\cos(\alpha-\alpha_{NGP}).$$

# %%
aG, dG, lp = np.radians(15 * (12 + 51.4 / 60)), np.radians(27.13), np.radians(122.9)
ra, dec = np.radians(df["ra"]), np.radians(df["dec"])
b = np.arcsin(np.sin(dec) * np.sin(dG) + np.cos(dec) * np.cos(dG) * np.cos(ra - aG))
l = lp - np.arctan2(np.cos(dec) * np.sin(ra - aG),
                    np.sin(dec) * np.cos(dG) - np.cos(dec) * np.sin(dG) * np.cos(ra - aG))
l = l % (2 * np.pi)

# %% [markdown]
# 3. Cartesian coordinates centered on the Sun ($X$ toward the Galactic center, $Y$ toward $l = 90°$,
# $Z$ toward the north Galactic pole) and the distance from the Galactic axis $R$, with $R_0 = 8.1$ kpc:
#
# $$X = D\cos b\cos l, \quad Y = D\cos b\sin l, \quad Z = D\sin b, \quad R = \sqrt{(R_0 - X)^2 + Y^2}.$$

# %%
R0 = 8.1
D = df["DT"]
X, Y, Z = D * np.cos(b) * np.cos(l), D * np.cos(b) * np.sin(l), D * np.sin(b)
R = np.hypot(R0 - X, Y)

# %% [markdown]
# ## a) Map in the Galactic plane

# %%
plt.figure(figsize=(7, 7))
plt.scatter(X, Y, s=20, label="clusters")
plt.plot(0, 0, "o", c="orange", label="Sun")
plt.plot(R0, 0, "k+", ms=12, label="Galactic center")
plt.gca().set_aspect("equal")
plt.xlabel("$X$, kpc")
plt.ylabel("$Y$, kpc")
plt.legend()
plt.show()

# %% [markdown]
# All the clusters lie at $X > 0$ and gather around the Galactic center: the system of globular
# clusters is spherical and centered on the center of the Galaxy.
#
# ## b) $Z$ versus $R$

# %%
plt.figure(figsize=(8, 4))
plt.scatter(R, Z, s=20)
plt.xlabel("$R$, kpc")
plt.ylabel("$Z$, kpc")
plt.show()

# %% [markdown]
# The clusters are not confined to the plane, $|Z|$ reaches 10–17 kpc: this is the halo.
#
# ## c) Correlation of the two distance estimates

# %%
print("r =", round(np.corrcoef(df["DH"], df["DT"])[0, 1], 3))

# %% [markdown]
# The correlation is almost perfect: the two distance scales practically coincide.
#
# ## d) Radial velocity and Galactic longitude
#
# If the clusters are on average at rest relative to the Galactic center, their radial velocity
# reflects the motion of the Sun, which moves toward $l = 90°$, $b = 0$ with speed $V$:
#
# $$V_r = V_0 - V\cos b\,\sin l.$$
#
# We fit this dependence.

# %%
def vmodel(lb, V0, V):
    return V0 - V * np.cos(lb[1]) * np.sin(lb[0])

popt, pcov = curve_fit(vmodel, [l, b], df["rv"])
V0, V = popt
dV = np.sqrt(pcov[1, 1])

ll = np.linspace(0, 2 * np.pi, 361)
plt.figure(figsize=(8, 4))
plt.scatter(np.degrees(l), df["rv"], s=20, label="clusters")
plt.plot(np.degrees(ll), vmodel([ll, 0], *popt), "r", label="fit at $b = 0$")
plt.xlabel("$l$, °")
plt.ylabel("$V_r$, km/s")
plt.legend()
plt.show()
print("V0 =", round(V0), "km/s,  V =", round(V), "±", round(dV), "km/s")

# %% [markdown]
# The dependence is there: a sine wave from the motion of the Sun, with $V$ 3.7 times its uncertainty. It is smaller
# than the speed of the Sun ($\approx 240$ km/s), so the cluster system rotates slightly in the same
# direction as the disk.
#
# ## e) Clusters in the bar
#
# 4. We move to the frame of the bar: origin at the Galactic center, axis $x'$ along the major semi-axis, turned
# by $\varphi = 25°$ from the Sun–center line (the near end of the bar is at $l > 0$):
#
# $$x' = -(X - R_0)\cos\varphi + Y\sin\varphi,\quad y' = (X - R_0)\sin\varphi + Y\cos\varphi.$$
#
# A cluster is inside the bar if $q^2 = (x'/a)^2 + (y'/b)^2 + (Z/c)^2 \le 1$. We compute this for both
# distance estimates.

# %%
A, B, C, phi = 3.14, 1.18, 0.81, np.radians(25)
for col in ["DT", "DH"]:
    D = df[col]
    Xd, Yd, Zd = D * np.cos(b) * np.cos(l), D * np.cos(b) * np.sin(l), D * np.sin(b)
    xp = -(Xd - R0) * np.cos(phi) + Yd * np.sin(phi)
    yp = (Xd - R0) * np.sin(phi) + Yd * np.cos(phi)
    q = np.sqrt((xp / A) ** 2 + (yp / B) ** 2 + (Zd / C) ** 2)
    print(col, ": inside the bar", list(df["name"][q <= 1]), ", q =", np.round(q[q <= 1].values, 2))

# %%
fig, ax = plt.subplots(figsize=(7, 7))
ax.add_patch(Ellipse((R0, 0), 2 * A, 2 * B, angle=180 - 25, alpha=0.3, label="bar"))
ax.scatter(X, Y, s=20, label="clusters")
ax.set_xlim(2, 14)
ax.set_ylim(-6, 6)
ax.set_aspect("equal")
ax.set_xlabel("$X$, kpc")
ax.set_ylabel("$Y$, kpc")
ax.legend()
plt.show()

# %% [markdown]
# Only BH 229 is inside the bar, with both distance scales. The other clusters that
# project onto the bar lie above or below it: with $c = 0.81$ kpc, already $|Z| \approx 1$ kpc
# takes a cluster out of the bar.
#
# ## f), g) Thick and thin disk
#
# 5. The boundary of the disk is the surface of equal density $\rho = \rho_0 e^{-3}$: it passes through
# $|z| = 3h_0$ on the axis and through $R = 3r_0$ in the plane. A cluster is inside if
#
# $$\frac{|Z|}{h_0} + \frac{R}{r_0} \le 3.$$

# %%
for name, h0, r0 in [("thick", 0.8, 2.6), ("thin", 0.25, 5.3)]:
    inside = np.abs(Z) / h0 + R / r0 <= 3
    print(name, "disk:", ", ".join(df["name"][inside]))

# %% [markdown]
# ## Answer
#
# | Item | Result |
# |---|---|
# | a), b) | maps above: the clusters gather toward the Galactic center, $\lvert Z\rvert$ up to 17 kpc, this is the halo |
# | c) | $r = 0.993$ |
# | d) | yes: $V_r = V_0 - V\cos b \sin l$, $V = 157 \pm 42$ km/s (reflects the motion of the Sun) |
# | e) | only BH 229 is in the bar, regardless of the distance scale |
# | f) | thick disk: BH 229, NGC 6273, 6293, 6304, 6316, 6380, 6388, 6569, 6656 |
# | g) | thin disk: BH 229, NGC 6304, 6656, 6838 |
