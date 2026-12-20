# %% [markdown]
# # Q27S1 · D2. An Extragalactic Dipole of Galactic Origin
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2027/Q27S1D.pdf) · data: `proper_motions.txt`
#
# The barycenter of the Solar System moves around the Galactic center with an acceleration, so
# the aberration shift of distant sources changes slowly, and quasars acquire apparent
# proper motions toward the Galactic center. We need to estimate the effect theoretically, measure it
# from VLBI proper motions of quasars and use it to find the direction to the Galactic center.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
import astropy.units as u
from astropy.constants import G, c, M_sun

DATA = ""  # folder with the task files

# %% [markdown]
# 1. We read the data. The effect is of the order of a few microarcseconds per year, so we convert
# the proper motions and their uncertainties from mas/yr to μas/yr.

# %%
df = pd.read_csv(DATA + "proper_motions.txt", sep=r"\s+")
for k in ["mu_a", "dmu_a", "mu_d", "dmu_d"]:
    df[k] *= 1000  # mas/yr -> uas/yr
print(len(df), "sources, uncertainties from", round(df.dmu_a.min(), 1), "to", round(df.dmu_a.max()), "μas/yr")

# %% [markdown]
# The uncertainties differ by four orders of magnitude, so without weights the poor sources would drown the signal.
#
# ## 1) Acceleration of the barycenter and the mass of the Galaxy
#
# We take the Sun's orbit to be circular:
#
# $$a = \frac{V^2}{R},\qquad \frac{GM}{R^2} = \frac{V^2}{R}\ \Rightarrow\ M = \frac{V^2 R}{G}.$$

# %%
V, R = 236 * u.km / u.s, 8 * u.kpc
acc = (V**2 / R).to(u.m / u.s**2)
M = (V**2 * R / G).to(u.kg)
print("a =", np.format_float_scientific(acc.value, 3), "m/s^2")
print("M =", np.format_float_scientific(M.value, 2), "kg =", np.format_float_scientific((M / M_sun).decompose().value, 2), "M_sun")

# %% [markdown]
# ## 2) Theoretical amplitude of the drift
#
# The aberration shift is $\Delta\theta = \frac{v}{c}\sin\theta$, where $\theta$ is the angle between
# the direction to the source and the velocity. With acceleration $a$ its time derivative is largest for
# sources $90^\circ$ away from the Galactic center, and this is the drift amplitude:
#
# $$d = \frac{a}{c}.$$

# %%
d_theory = (acc / c * u.rad).to(u.uas / u.yr)
print("d_theory =", round(d_theory.value, 2), "μas/yr")

# %% [markdown]
# ## 3) Coefficients $d_1, d_2, d_3$
#
# 2. Each source gives two equations from the statement, linear in $(d_1, d_2, d_3)$. We write all $2N$ equations
# as $A\mathbf d = \mathbf y$. Weighted least squares is ordinary least squares in which each row
# (of both $A$ and $y$) is divided by its uncertainty $\sigma$. We solve it with `np.linalg.lstsq`.
#
# 3. The uncertainties of the coefficients come from the matrix $C = (A_w^T A_w)^{-1}$. It is correct if the uncertainties in the file
# are correct. Quasars have their own structure and variability, so $\chi^2$ per degree
# of freedom is greater than 1, and we multiply $C$ by $\chi^2_\nu$.

# %%
al, de = np.radians(df.ra_0.values), np.radians(df.dec_0.values)
A = np.vstack([np.c_[-np.sin(al), np.cos(al), np.zeros_like(al)],
               np.c_[-np.cos(al) * np.sin(de), -np.sin(al) * np.sin(de), np.cos(de)]])
y = np.r_[df.mu_a, df.mu_d]
s = np.r_[df.dmu_a, df.dmu_d]

# weighted rows
Aw, yw = A / s[:, None], y / s
d = np.linalg.lstsq(Aw, yw, rcond=None)[0]
chi2 = np.sum((yw - Aw @ d)**2) / (len(y) - 3)
C = np.linalg.inv(Aw.T @ Aw) * chi2
ed = np.sqrt(np.diag(C))

print("chi2_nu =", round(chi2, 2))
for k in range(3):
    print("d" + str(k + 1), "=", round(d[k], 2), "±", round(ed[k], 2), "μas/yr")

# %% [markdown]
# ## 4) Coordinates of the Galactic center
#
# 4. From the formulas of the statement
#
# $$d = \sqrt{d_1^2 + d_2^2 + d_3^2},\qquad \alpha_0 = \operatorname{atan2}(d_2, d_1),\qquad
# \delta_0 = \arcsin\frac{d_3}{d}.$$
#
# 5. The uncertainties follow from the usual error propagation through partial derivatives
# ($\rho = \sqrt{d_1^2 + d_2^2}$):
#
# $$\sigma_d = \frac{\sqrt{\sum d_k^2\sigma_k^2}}{d},\quad
# \sigma_{\alpha_0} = \frac{\sqrt{d_2^2\sigma_1^2 + d_1^2\sigma_2^2}}{\rho^2},\quad
# \sigma_{\delta_0} = \frac{\sqrt{d_1^2 d_3^2\sigma_1^2 + d_2^2 d_3^2\sigma_2^2 + \rho^4\sigma_3^2}}{d^2\rho}.$$

# %%
d1, d2, d3 = d
s1, s2, s3 = ed
D = np.sqrt(d1**2 + d2**2 + d3**2)
rho = np.hypot(d1, d2)
a0 = np.degrees(np.arctan2(d2, d1)) % 360
d0 = np.degrees(np.arcsin(d3 / D))

eD = np.sqrt((d1 * s1)**2 + (d2 * s2)**2 + (d3 * s3)**2) / D
ea0 = np.degrees(np.sqrt((d2 * s1)**2 + (d1 * s2)**2) / rho**2)
ed0 = np.degrees(np.sqrt((d1 * d3 * s1)**2 + (d2 * d3 * s2)**2 + (rho**2 * s3)**2) / (D**2 * rho))

print("d       =", round(D, 2), "±", round(eD, 2), "μas/yr")
print("alpha_0 =", round(a0, 1), "±", round(ea0, 1), "°")
print("delta_0 =", round(d0, 1), "±", round(ed0, 1), "°")

# %% [markdown]
# The actual Galactic center (Sgr A*) is at $\alpha = 266.4^\circ$, $\delta = -28.9^\circ$,
# that is, within the uncertainty we found.
#
# ## 5) Comparison with theory

# %%
print("ratio d / d_theory =", round(D / d_theory.value, 2), ", difference", round((D - d_theory.value) / eD, 1), "sigma")

# %% [markdown]
# The amplitude from the VLBI data agrees with the theoretical $a/c$ within the uncertainty.
#
# ## 6) Proper motion field
#
# A grid with a step of $10^\circ$; at each point the vector $(\mu_{\alpha*}, \mu_\delta)$ from the formulas
# of the statement with the $d_1, d_2, d_3$ we found.

# %%
ag, dg = np.meshgrid(np.arange(0, 360, 10), np.arange(-80, 81, 10))
ar, dr = np.radians(ag), np.radians(dg)
mua = -d1 * np.sin(ar) + d2 * np.cos(ar)
mud = -d1 * np.cos(ar) * np.sin(dr) - d2 * np.sin(ar) * np.sin(dr) + d3 * np.cos(dr)

plt.figure(figsize=(12, 6.5))
# arrow of 10 deg on the plot = 6 uas/yr
plt.quiver(ag, dg, mua, mud, angles="xy", scale_units="xy", scale=0.6, width=0.0025)
plt.title("arrow scale: 10° = 6 μas/yr")
plt.plot(a0, d0, "r*", ms=16, label="Galactic center found")
plt.xlim(365, -5)
plt.ylim(-90, 90)
plt.xlabel(r"$\alpha$, °")
plt.ylabel(r"$\delta$, °")
plt.legend(loc="lower left")
plt.show()

# %% [markdown]
# The arrows converge toward the Galactic center and diverge from the anticenter.
#
# ## Answer
#
# | Quantity | Value |
# |---|---|
# | Acceleration of the barycenter $a = V^2/R$ | $2.26\cdot10^{-10}$ m/s² |
# | Mass of the Galaxy inside the Sun's orbit | $2.06\cdot10^{41}$ kg $= 1.04\cdot10^{11}\,M_\odot$ |
# | Theoretical drift amplitude $a/c$ | 4.9 μas/yr |
# | $d_1, d_2, d_3$ | $-0.29 \pm 0.62$, $-5.13 \pm 0.61$, $-2.56 \pm 0.73$ μas/yr |
# | Amplitude $d$ from the data | $5.74 \pm 0.63$ μas/yr |
# | Galactic center | $\alpha_0 = 266.8^\circ \pm 6.9^\circ$, $\delta_0 = -26.5^\circ \pm 7.1^\circ$ |
# | Comparison with theory | $d/d_{\text{theory}} = 1.17$, difference 1.3σ |
#
# Uncertainties of the coefficients come from weighted least squares, scaled up by a factor of $\sqrt{\chi^2_\nu}$.
