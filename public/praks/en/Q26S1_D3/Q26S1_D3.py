# %% [markdown]
# # Q26S1 · D3. Round and Round Goes the H I Disk
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2026/Q26S1D.pdf) · data: `disk_line.dat`
#
# We have the spectrum of a compact object around the H$\alpha$ line (6562.8 Å). The double-peaked line forms in a Keplerian
# accretion disk inclined at $i = 75°$. From the peaks and the width of the line, find the radial velocity of the object,
# the ratio of the disk radii and the mass of the central body.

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
# Near the maximum the profile looks like a parabola. On each side of the center we fit
# $f = a(\lambda - \lambda_p)^2 + f_p$ to the points within ±1.2 Å of the highest one.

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
# The wings drop to the continuum almost in a straight line. We fit a line to each wing and find where it
# crosses the level 1. This way the noise at the very base does not spoil the FWZI.

# %%
kb, bb = np.polyfit(lam[(lam > 6531) & (lam < 6546)], f[(lam > 6531) & (lam < 6546)] - 1, 1)
kr, br = np.polyfit(lam[(lam > 6580) & (lam < 6594)], f[(lam > 6580) & (lam < 6594)] - 1, 1)
lb, lr = -bb / kb, -br / kr
fwzi = lr - lb
print("line edges:", round(lb, 1), "and", round(lr, 1), "Å, FWZI =", round(fwzi, 1), "Å")

# %% [markdown]
# ## c) Radial velocity of the object
#
# The disk is symmetric, so the shift of the line center gives the velocity of the whole system:
# $v_r = c(\lambda_c - \lambda_0)/\lambda_0$. We take the center $\lambda_c$ in two ways, as the midpoint of the peaks and as the midpoint of the edges.

# %%
for name, lc in [("from peaks", (l1 + l2) / 2), ("from edges", (lb + lr) / 2)]:
    print("v_r", name, "=", round((lc - lam0) / lam0 * c), "km/s")

# %% [markdown]
# Both centers are within ~0.2 Å of 6562.8 Å. This gives $|v_r| \lesssim 10$ km/s, zero within the accuracy.
#
# ## d) Why the profile is double-peaked
#
# A disk ring of radius $R$ rotates with speed $v(R) = \sqrt{GM/R}$, and the radial velocities of its points lie
# between $-v\sin i$ and $+v\sin i$. Most points have velocities near these limits, so the ring gives
# two "horns" at $\pm v(R)\sin i$. The line is the sum of all rings.
#
# * The peaks come from the outer rings because they hold the most material (ring area $\propto R\,dR$).
#   Half the distance between the peaks corresponds to $v_\text{out}\sin i$.
# * The edges of the line come from the inner rings, which are the fastest. Half of the FWZI corresponds to $v_\text{in}\sin i$.
# * There is a dip in the center because only the parts moving across the line of sight have zero radial velocity.
#
# ## e) Ratio of the radii
#
# For a Keplerian disk $v \propto R^{-1/2}$, and $\sin i$ cancels:
#
# $$\frac{R_\text{out}}{R_\text{in}} = \left(\frac{v_\text{in}}{v_\text{out}}\right)^2 = \left(\frac{\Delta\lambda_\text{FWZI}}{\lambda_2 - \lambda_1}\right)^2.$$

# %%
v_out = (l2 - l1) / 2 / lam0 * c
v_in = fwzi / 2 / lam0 * c
print("v_out sin i =", round(v_out), "km/s, v_in sin i =", round(v_in), "km/s")
print("R_out / R_in =", round((fwzi / (l2 - l1))**2, 1))

# %% [markdown]
# The estimate is rough: the peaks are slightly smeared, and the ends of the wings are lost in the noise.
#
# ## f) Mass of the central body
#
# At the inner edge $v_\text{in}^2 = GM/R_\text{in}$, where $R_\text{in} = 5R_\text{WD} = 4.5\cdot10^9$ cm.
# To get $v_\text{in}$ we divide the measured $v_\text{in}\sin i$ by $\sin 75°$:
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
# | Peaks | $\lambda_1 = 6547.97 \pm 0.05$ Å, $\lambda_2 = 6577.53 \pm 0.06$ Å |
# | FWZI | $63.6$ Å (edges at 6531.2 and 6594.8 Å) |
# | Radial velocity of the object | $\approx 0$, $\lvert v_r\rvert \lesssim 10$ km/s |
# | Profile shape | disk rotation: outer rings give the peaks, inner rings the edges |
# | $v_\text{out}\sin i$, $v_\text{in}\sin i$ | 675 km/s, 1452 km/s |
# | $R_\text{out}/R_\text{in}$ | $\approx 4.6$ |
# | Mass | $1.5\cdot10^{33}$ g $\approx 0.77\ M_\odot$ |
# | A white dwarf? | yes: $M < M_\text{Ch}$, and a main-sequence star of this mass would not fit inside the disk |
