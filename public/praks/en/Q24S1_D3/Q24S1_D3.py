# %% [markdown]
# # Q24S1 · D3. Analemma
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2024/Q24S1D.pdf) · data: `xyz.dat`
#
# We are given the initial coordinates (AU) and velocities (in units of the Earth's orbital velocity) of three bodies
# of mass $1\,\mathfrak{M}_\odot$ each. We need to integrate the motion over 10 years, check conservation
# of energy and angular momentum, and find what change in $v_y$ of the first body noticeably changes the motion.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.integrate import solve_ivp
import astropy.units as u
import astropy.constants as c

DATA = ""  # folder with the task files

# %% [markdown]
# 1. We read the data. All $z$ and $v_z$ are zero, so the motion is planar.

# %%
df = pd.read_csv(DATA + "xyz.dat", sep=r"[,\s]+", engine="python", comment="#",
                 names=["i", "x", "y", "z", "vx", "vy", "vz"])
df

# %% [markdown]
# 2. Units. We take $G = \mathfrak{M}_\odot = 1$, length in AU, velocity in
# $v_\oplus = \sqrt{G\mathfrak{M}_\odot/1\text{ AU}}$. Then the numbers from the file go in as they are,
# and the unit of time is $\tau = 1\text{ AU}/v_\oplus = 1\text{ yr}/2\pi$. The equations of motion:
#
# $$\ddot{\vec r}_i = \sum_{j \ne i} \frac{\vec r_j - \vec r_i}{|\vec r_j - \vec r_i|^3}.$$
#
# We solve them with `solve_ivp` (the high-order Runge–Kutta method DOP853).

# %%
T10 = 10 * 2 * np.pi      # 10 years in units of tau
s0 = np.concatenate([df[["x", "y"]].values.ravel(), df[["vx", "vy"]].values.ravel()])

def rhs(t, s):
    r = s[:6].reshape(3, 2)
    a = np.zeros((3, 2))
    for i in range(3):
        for j in range(3):
            if i != j:
                a[i] += (r[j] - r[i]) / np.linalg.norm(r[j] - r[i]) ** 3
    return np.concatenate([s[6:], a.ravel()])

tt = np.linspace(0, T10, 5000)
sol = solve_ivp(rhs, (0, T10), s0, t_eval=tt, method="DOP853", rtol=1e-11, atol=1e-12)
r = sol.y[:6].reshape(3, 2, -1)
v = sol.y[6:].reshape(3, 2, -1)
years = tt / (2 * np.pi)

# %% [markdown]
# ## a) Trajectories over 10 years

# %%
# paths coincide, so draw them with different widths and mark the start points
plt.figure(figsize=(8, 4))
for i, w in enumerate([7, 4, 1.5]):
    plt.plot(r[i, 0], r[i, 1], lw=w, color=f"C{i}", label=f"body {i + 1}")
    plt.plot(r[i, 0, 0], r[i, 1, 0], "o", ms=10, color=f"C{i}", mec="k")
plt.gca().set_aspect("equal")
plt.xlabel("$x$, AU")
plt.ylabel("$y$, AU")
plt.legend(loc="upper center", bbox_to_anchor=(0.5, -0.22), ncol=3)
plt.show()

# period: first return of body 1 to its start point after half a year
d1 = np.hypot(r[0, 0] - r[0, 0, 0], r[0, 1] - r[0, 1, 0])
m = (years > 0.5) & (years < 1.5)
print("orbital period", round(years[m][np.argmin(d1[m])], 2), "yr")

# %% [markdown]
# All three bodies chase each other along one figure eight (the Chenciner–Montgomery solution),
# a third of a period apart, so their trajectories coincide: on the plot the lines
# are drawn with different widths, and the circles mark the initial positions of the bodies. This is where
# the name of the problem, "Analemma", comes from. Over 10 years the figure eight does not spread out.
#
# ## b) Energy and angular momentum
#
# $$E = \sum_i \frac{m v_i^2}{2} - \sum_{i<j} \frac{G m^2}{r_{ij}}, \qquad L = \sum_i m\,(x_i v_{y,i} - y_i v_{x,i}).$$
#
# In our units $E$ is measured in $\mathfrak{M}_\odot v_\oplus^2$ and $L$ in
# $\mathfrak{M}_\odot \cdot \text{AU} \cdot v_\oplus$; we convert them to SI.

# %%
vE = np.sqrt(c.G * c.M_sun / c.au)
E_unit = (c.M_sun * vE**2).to(u.J).value
L_unit = (c.M_sun * c.au * vE).to(u.kg * u.m**2 / u.s).value

kin = 0.5 * np.sum(v**2, axis=(0, 1))
pot = -sum(1 / np.linalg.norm(r[i] - r[j], axis=0) for i, j in [(0, 1), (0, 2), (1, 2)])
E = (kin + pot) * E_unit
Li = (r[:, 0] * v[:, 1] - r[:, 1] * v[:, 0]) * L_unit   # each body
L = Li.sum(axis=0)

fig, ax = plt.subplots(2, 1, figsize=(8, 6), sharex=True)
ax[0].plot(years, E)
ax[0].set_ylabel("$E$, J")
ax[1].plot(years, L)
ax[1].set_ylabel("$L$, kg·m²/s")
ax[1].set_xlabel("$t$, yr")
plt.show()

dE = np.max(np.abs(E - E[0])) / abs(E[0])
dL = np.max(np.abs(L - L[0])) / np.max(np.abs(Li))
print("E =", np.format_float_scientific(E[0], 3), "J, relative error", np.format_float_scientific(dE, 1))
print("L =", round(L[0]), "kg·m²/s;  L of one body up to", np.format_float_scientific(np.max(np.abs(Li)), 1),
      ", relative error", np.format_float_scientific(dL, 1))

# %% [markdown]
# The energy is negative: the system is bound. The total angular momentum is zero: bodies 1 and 2
# are placed symmetrically, and body 3 is at the origin. So we measure the error in $L$ relative to
# the angular momentum of one body. Both quantities are conserved to ~$10^{-10}$: this is the numerical error.
#
# ## c) Changing $v_y$ of the first body
#
# 3. We multiply $v_{y,1}$ by $(1 + \varepsilon)$. The system gains momentum, and the center of mass
# starts to drift, so we subtract the center-of-mass velocity from the velocities.
#
# 4. The sign that the figure eight has broken up is a close approach of the bodies. In the figure eight the bodies never come
# closer than 0.69 AU to each other; if the distance drops below 0.1 AU, the motion is already chaotic.
# For each $\varepsilon$ we integrate for 10 years and stop at the first close approach.

# %%
def start(eps):
    s = s0.copy()
    s[6 + 1] *= 1 + eps
    vv = s[6:].reshape(3, 2)
    s[6:] = (vv - vv.mean(axis=0)).ravel()   # centre-of-mass frame
    return s

def close(t, s):
    r = s[:6].reshape(3, 2)
    return min(np.linalg.norm(r[i] - r[j]) for i, j in [(0, 1), (0, 2), (1, 2)]) - 0.1
close.terminal = True

eps_grid = np.round(np.arange(-0.08, 0.0801, 0.0025), 4)
t_close = []
for eps in eps_grid:
    s = solve_ivp(rhs, (0, T10), start(eps), method="DOP853", rtol=1e-11, atol=1e-12, events=close)
    t_close.append(s.t[-1] / (2 * np.pi))
t_close = np.array(t_close)

plt.figure(figsize=(8, 4))
plt.scatter(eps_grid * 100, t_close, s=15)
plt.xlabel(r"$\varepsilon = \Delta v_y / v_y$, %")
plt.ylabel("time to close approach, yr")
plt.show()
broken = eps_grid[t_close < 9.99]
print("the figure eight breaks up at eps >=", round(broken[broken > 0].min() * 100, 2), "% and at eps <=", round(broken[broken < 0].max() * 100, 2), "%")

# %% [markdown]
# Points at the 10-year level mean there was no close approach during the whole run. Around
# $\varepsilon = 0$ there is a plateau, and at the edges a sharp drop. Trajectories for several values of $\varepsilon$:

# %%
fig, axs = plt.subplots(2, 3, figsize=(12, 7))
for ax, eps in zip(axs.ravel(), [0.01, -0.03, 0.03, 0.06, -0.06, 0.15]):
    s = solve_ivp(rhs, (0, T10), start(eps), t_eval=tt, method="DOP853", rtol=1e-11, atol=1e-12)
    for i in range(3):
        ax.plot(s.y[2 * i], s.y[2 * i + 1], lw=0.6)
    ax.set_aspect("equal")
    ax.set_xlim(-2.5, 2.5)
    ax.set_ylim(-2.5, 2.5)
    ax.set_title(f"$\\varepsilon = {eps * 100:+.0f}\\%$")
plt.tight_layout()
plt.show()

# %% [markdown]
# At $\pm 1$–$3\,\%$ the figure eight survives but slowly rotates (the system has gained angular
# momentum). At $\pm 6\,\%$ close approaches begin, and at $+15\,\%$ a close binary forms
# and the third body escapes.
#
# ## Answer
#
# | Quantity | Value |
# |---|---|
# | Trajectories | Chenciner–Montgomery figure eight, period $\approx 1.0$ yr |
# | Energy $E$ | $-2.27 \cdot 10^{39}$ J, relative error over 10 years $3 \cdot 10^{-10}$ |
# | Angular momentum $L$ | 0 (by symmetry); fluctuations $2 \cdot 10^{-10}$ of the angular momentum of one body $4.7 \cdot 10^{45}$ kg·m²/s |
# | Critical $\Delta v_y/v_y$ | $+4.75\,\%$ / $-6\,\%$ (grid step 0.25 %) |
