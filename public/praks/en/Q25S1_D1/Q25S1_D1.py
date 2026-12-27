# %% [markdown]
# # Q25S1 · D1. Forever and Palomar 1
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2025/Q25S1D.pdf) · data: `Pal1.dat`
#
# We have a computed orbit of the globular cluster Palomar 1 for the next 50 billion years with a step of 1 Myr:
# time, coordinates $X, Y, Z$ (kpc) and velocities $U, V, W$ (km/s). Plot the orbit in two projections,
# find the conserved component of the angular momentum, the peri- and apocenter, the eccentricity
# and the periods in $r$ and in longitude $\lambda$.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"

DATA = ""  # folder with the task files

# %%
df = pd.read_csv(DATA + "Pal1.dat", sep=r"\s+", names=["t", "X", "Y", "Z", "U", "V", "W"])
t, X, Y, Z = df["t"].values, df["X"].values, df["Y"].values, df["Z"].values
U, V, W = df["U"].values, df["V"].values, df["W"].values
df.head(3)

# %% [markdown]
# ## 1) Orbit in the $(X; Y)$ plane

# %%
fig, ax = plt.subplots(figsize=(7, 7))
ax.plot(X, Y, lw=0.05)
ax.plot(X[0], Y[0], "o", color="C3", ms=10, label="now")
ax.plot(0, 0, "k+", ms=12, label="Galactic center")
ax.set_aspect("equal")
ax.set_xlabel("$X$, kpc")
ax.set_ylabel("$Y$, kpc")
ax.legend(loc="upper right")
plt.show()

# %% [markdown]
# ## 2) Orbit in the $(R; Z)$ plane
#
# $R = \sqrt{X^2 + Y^2}$.

# %%
R = np.hypot(X, Y)

fig, ax = plt.subplots(figsize=(7, 7))
ax.plot(R, Z, lw=0.05)
ax.plot(R[0], Z[0], "o", color="C3", ms=10, label="now")
ax.set_aspect("equal")
ax.set_xlabel("$R$, kpc")
ax.set_ylabel("$Z$, kpc")
ax.legend(loc="upper right")
plt.show()

# %% [markdown]
# ## 3) Which component of the angular momentum is conserved
#
# The potential does not change under rotation about the $Z$ axis, so the torque about this axis
# is zero and $L_z$ is conserved. Per unit mass
#
# $$\vec L = \vec r \times \vec v = (YW - ZV,\; ZU - XW,\; XV - YU).$$

# %%
Lx, Ly, Lz = Y * W - Z * V, Z * U - X * W, X * V - Y * U
for name, L in [("Lx", Lx), ("Ly", Ly), ("Lz", Lz)]:
    print(name, "from", round(L.min(), 2), "to", round(L.max(), 2), "kpc·km/s")

# %% [markdown]
# $L_x$ and $L_y$ vary by thousands of units, while $L_z$ is constant. Its relative spread $\delta L_z$:

# %%
dLz = abs((Lz.max() - Lz.min()) / Lz.max())
print("max Lz =", round(Lz.max(), 13))
print("min Lz =", round(Lz.min(), 13))
print("dLz =", np.format_float_scientific(dLz, 1))

# %% [markdown]
# The numbers in the file have 16 significant digits, so their precision is about $10^{-16}$. $\delta L_z$ is
# 2–3 orders of magnitude larger because of integrator errors accumulated over 50 thousand steps.
#
# ## 4) Peri- and apocenter, eccentricity
#
# We take the minimum and maximum of $r = \sqrt{X^2+Y^2+Z^2}$ and of $R$ over the whole file. The orbit is
# a rosette, so the ellipse formula is only approximate here:
#
# $$e = \frac{r_\alpha - r_\pi}{r_\alpha + r_\pi}.$$

# %%
r = np.sqrt(X**2 + Y**2 + Z**2)
e_r = (r.max() - r.min()) / (r.max() + r.min())
e_R = (R.max() - R.min()) / (R.max() + R.min())
print("r_pi =", round(r.min(), 3), "kpc, r_alpha =", round(r.max(), 3), "kpc, e =", round(e_r, 3))
print("R_pi =", round(R.min(), 3), "kpc, R_alpha =", round(R.max(), 3), "kpc, e =", round(e_R, 3))

# %% [markdown]
# The estimates from $r$ and from $R$ are close because the orbit is fairly flat.
#
# ## 5) Periods in $r$ and in $\lambda$
#
# The longitude comes from $\cos\lambda = X/R$, $\sin\lambda = Y/R$.

# %%
lam = np.degrees(np.arctan2(Y, X)) % 360
m = t <= 10000

fig, axs = plt.subplots(2, 1, figsize=(8, 6), sharex=True)
axs[0].plot(t[m], r[m], lw=0.8)
axs[0].set_ylabel("$r$, kpc")
axs[1].plot(t[m], lam[m], ".", ms=0.5)
axs[1].set_ylabel(r"$\lambda$, °")
axs[1].set_xlabel("$t$, Myr")
plt.show()

# %% [markdown]
# The period in $r$ is the interval between neighboring apocenters (local maxima of $r$).

# %%
k_apo = np.where((r[1:-1] > r[:-2]) & (r[1:-1] > r[2:]))[0] + 1
P_r = np.diff(t[k_apo])
print("period values:", np.unique(P_r), "Myr, mean", round(P_r.mean(), 1), "Myr")

# %% [markdown]
# We get 306 or 307 Myr. The difference equals the data step, so we cannot tell
# whether the period changes.
#
# The period in $\lambda$ is the interval between passages through zero longitude. The longitude decreases,
# so at that moment $\lambda$ jumps from $0°$ to $360°$.

# %%
k0 = np.where(np.diff(lam) > 180)[0] + 1
P_lam = np.diff(t[k0])
print("T_lambda from", round(P_lam.min()), "to", round(P_lam.max()), "Myr, mean", round(P_lam.mean(), 1), "Myr")

plt.figure(figsize=(8, 4))
plt.plot(np.arange(1, len(P_lam) + 1), P_lam, ".")
plt.xlabel("revolution number $N$")
plt.ylabel(r"$T_\lambda$, Myr")
plt.show()

# %% [markdown]
# The period in longitude changes in waves from one revolution to the next. The orbital plane precesses and changes
# its inclination ($L_x$, $L_y$ are not conserved), so the angle projected onto the disk plane changes unevenly.
#
# ## Answer
#
# | Item | Result |
# |---|---|
# | 3) Conserved | $L_z = -3205.875$ kpc·km/s |
# | 3) $\delta L_z$ | $2\cdot10^{-13}$, 2–3 orders of magnitude above the precision of the numbers in the file (integrator errors) |
# | 4) $r_\pi$, $r_\alpha$ | $13.633$ and $16.670$ kpc, $e = 0.100$ |
# | 4) $R_\pi$, $R_\alpha$ | $13.369$ and $16.637$ kpc, $e = 0.109$ |
# | 5) $T_r$ | from 306 to 307 Myr (mean 306.4), the difference equals the data step |
# | 5) $T_\lambda$ | from 409 to 446 Myr (mean 427.1), changes from one revolution to the next |
