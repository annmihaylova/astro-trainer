# %% [markdown]
# # Q26S1 · D3. Round and Round Goes the H I Disk
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2026/Q26S1D.pdf) · data: `disk_line.dat`
#
# We are given a normalized spectrum of a compact object around the H$\alpha$ line (6562.8 Å). The line is double-peaked:
# it forms in a Keplerian accretion disk inclined at $i = 75°$. From the peaks and the width of
# the line at its base we need to find the radial velocity of the object, the ratio of the disk radii and the mass
# of the central body.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.optimize import curve_fit
import astropy.units as u
from astropy.constants import G, M_sun

DATA = ""  # folder with the task files

# %% [markdown]
# ## a) Line profile
#
# 1. We read the data and plot the spectrum.

# %%
df = pd.read_csv(DATA + "disk_line.dat", sep=r"\s+", comment="#", names=["lam", "f", "s"])
lam, f, s = df["lam"].values, df["f"].values, df["s"].values
lam0 = 6562.8  # A
c = 299792.458  # km/s

plt.figure(figsize=(8, 4))
plt.errorbar(lam, f, s, fmt=".", ms=3, lw=0.5)
plt.axhline(1, color="gray", ls="--", lw=1)
plt.xlabel(r"$\lambda$, Å")
plt.ylabel("flux / continuum")
plt.show()

# %% [markdown]
# ## b) Peaks and full width at zero intensity
#
# 2. Peaks. Near the maximum the profile looks like a parabola. We fit a parabola
# $f = a(\lambda - \lambda_p)^2 + f_p$ to the points within ±1.2 Å of the highest point
# on each side of the center; the uncertainty of $\lambda_p$ comes from `pcov`.

# %%
def parabola(x, a, xp, fp):
    return a * (x - xp)**2 + fp

peaks = []
for side in [lam < lam0, lam > lam0]:
    k = np.argmax(np.where(side, f, 0))
    m = np.abs(lam - lam[k]) < 1.21
    p, cov = curve_fit(parabola, lam[m], f[m], p0=[-0.1, lam[k], f[k]], sigma=s[m], absolute_sigma=True)
    peaks.append((p[1], np.sqrt(cov[1, 1])))
(l1, e1), (l2, e2) = peaks
print("λ1 =", round(l1, 2), "±", round(e1, 2), "Å")
print("λ2 =", round(l2, 2), "±", round(e2, 2), "Å")

# %% [markdown]
# 3. FWZI. The wings drop to the continuum almost along a straight line. We fit a line to each wing
# and find where it crosses the level 1, so the noise at the very base does not get in the way.

# %%
kb, bb = np.polyfit(lam[(lam > 6531) & (lam < 6546)], f[(lam > 6531) & (lam < 6546)] - 1, 1)
kr, br = np.polyfit(lam[(lam > 6580) & (lam < 6594)], f[(lam > 6580) & (lam < 6594)] - 1, 1)
lb, lr = -bb / kb, -br / kr
fwzi = lr - lb
print("line edges:", round(lb, 1), "and", round(lr, 1), "Å, FWZI =", round(fwzi, 1), "Å")

# %% [markdown]
# ## c) Radial velocity of the object
#
# 4. The disk is symmetric, so the line center shows the motion of the whole system:
# $v_r = c(\lambda_c - \lambda_0)/\lambda_0$. We take the center as the midpoint of the peaks and as the midpoint of the edges.

# %%
for name, lc in [("from peaks", (l1 + l2) / 2), ("from edges", (lb + lr) / 2)]:
    print("v_r", name, "=", round((lc - lam0) / lam0 * c), "km/s")

# %% [markdown]
# Both centers are within ~0.2 Å of 6562.8 Å: $|v_r| \lesssim 10$ km/s, which is zero within the accuracy.
#
# ## d) Why the profile is double-peaked
#
# A disk ring of radius $R$ rotates with speed $v(R) = \sqrt{GM/R}$; its points have radial
# velocities from $-v\sin i$ to $+v\sin i$. Most points of the ring move almost along the line of sight,
# so each ring gives two "horns" at $\pm v(R)\sin i$, and the line is the sum of the rings.
#
# * The peaks come from the outer rings: they hold the most material (ring area $\propto R\,dR$),
#   so the peak positions give $v_\text{out}\sin i$.
# * The line edges come from the fastest, inner rings: the FWZI gives $v_\text{in}\sin i$.
# * The dip in the center: only the parts moving across the line of sight have zero radial velocity.
#
# ## e) Ratio of the radii
#
# 5. For a Keplerian disk $v \propto R^{-1/2}$, and $\sin i$ cancels:
#
# $$\frac{R_\text{out}}{R_\text{in}} = \left(\frac{v_\text{in}}{v_\text{out}}\right)^2 = \left(\frac{\Delta\lambda_\text{FWZI}}{\lambda_2 - \lambda_1}\right)^2.$$

# %%
v_out = (l2 - l1) / 2 / lam0 * c
v_in = fwzi / 2 / lam0 * c
print("v_out sin i =", round(v_out), "km/s, v_in sin i =", round(v_in), "km/s")
print("R_out / R_in =", round((fwzi / (l2 - l1))**2, 1))

# %% [markdown]
# The estimate is rough: the peaks are slightly smeared and the outermost points of the wings are lost in the noise, but we have no other information
# about how the material is distributed.
#
# ## f) Mass of the central body
#
# 6. At the inner edge $v_\text{in}^2 = GM/R_\text{in}$, where $v_\text{in}$ is $v_\text{in}\sin i$
# divided by $\sin 75°$, and $R_\text{in} = 5R_\text{WD} = 4.5\cdot10^9$ cm:
#
# $$M = \frac{v_\text{in}^2 R_\text{in}}{G}.$$

# %%
M = ((v_in / np.sin(np.radians(75)) * u.km / u.s)**2 * 5 * 9e8 * u.cm / G).to(u.g)
print("M =", np.format_float_scientific(M.value, 2), "g =", round((M / M_sun).decompose().value, 2), "M_sun")

# %% [markdown]
# ## g) A white dwarf?
#
# Yes. A mass of about $0.8\ M_\odot$ is typical for a white dwarf and is below the Chandrasekhar limit
# $1.44\ M_\odot$. A main-sequence star of this mass would have a radius of
# $\approx 0.8\ R_\odot \approx 6\cdot10^{10}$ cm and would not fit inside a disk with
# $R_\text{in} = 4.5\cdot10^9$ cm.
#
# ## Answer
#
# | Quantity | Value |
# |---|---|
# | Peaks | $\lambda_1 = 6547.97 \pm 0.05$ Å, $\lambda_2 = 6577.53 \pm 0.06$ Å (uncertainties from the fit) |
# | FWZI | $63.6$ Å (edges at 6531.2 and 6594.8 Å) |
# | Radial velocity of the object | $\approx 0$, $|v_r| \lesssim 10$ km/s |
# | $v_\text{out}\sin i$, $v_\text{in}\sin i$ | 675 km/s, 1452 km/s |
# | $R_\text{out}/R_\text{in}$ | $\approx 4.6$ |
# | Mass | $1.5\cdot10^{33}$ g $\approx 0.77\ M_\odot$ |
# | A white dwarf? | yes: $M < M_\text{Ch}$, and a main-sequence star of this mass would not fit inside the disk |
