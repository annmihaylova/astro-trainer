# %% [markdown]
# # Q27S1 · D1. Heads and Tails
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2027/Q27S1D.pdf) · data: `kometovoye.csv`
#
# We are given a catalog of comets with orbital elements $e, a, i, \Omega, \omega$ and the orbital elements of Jupiter.
# We need to compute the Tisserand parameter $T_J$, split the comets into dynamical classes,
# find the MOID (minimum distance between the comet's orbit and Jupiter's orbit)
# and see how $T_J$ and MOID are related.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.optimize import minimize

DATA = ""  # folder with the task files

# %% [markdown]
# 1. We read the data. Names in the catalog repeat (SOHO, PANSTARRS, LINEAR…), and some
# comets have no name, so we append the row number to the name.

# %%
df = pd.read_csv(DATA + "kometovoye.csv")
df["name"] = df["name"].fillna("unnamed")
df["label"] = df["name"] + " #" + df.index.astype(str)
print(len(df), "comets, of which e < 1:", (df.e < 1).sum(), ", e = 1:", (df.e == 1).sum(), ", e > 1:", (df.e > 1).sum())

# %% [markdown]
# ## 1) Tisserand parameter
#
# 2. We compute $T_J$ with the formula from the statement for $e < 1$, and the period from Kepler's third law,
# $P = a^{3/2}$ years for $a$ in AU.

# %%
aJ, eJ, iJ, OmJ, wJ = 5.204, 0.0489, 1.303, 100.46, 273.87

el = df[df.e < 1].copy()
el["TJ"] = aJ / el.a + 2 * np.sqrt(el.a / aJ * (1 - el.e**2)) * np.cos(np.radians(el.i))
el["P"] = el.a**1.5

imax, imin = el.TJ.idxmax(), el.TJ.idxmin()
print("largest T_J =", round(el.TJ[imax], 3), ":", el.label[imax])
print("smallest T_J =", round(el.TJ[imin], 3), ":", el.label[imin])

# %% [markdown]
# The smallest $T_J$ belongs to a retrograde comet: there $\cos i < 0$.
#
# ## 2) Dynamical classes
#
# 3. We take the boundaries exactly as in the statement. Comets that fit none of the rules
# ($T_J > 3$; $2 < T_J < 3$ with $P > 20$ years; $e = 1$, for which $a$ is not given) are counted separately.

# %%
def classify(r):
    if r.e > 1:
        return "hyperbolic"
    if r.e < 1 and 2 < r.TJ < 3 and r.P < 20:
        return "JFC"
    if r.e < 1 and r.TJ < 2 and r.P < 200:
        return "HTC"
    if r.e < 1 and r.TJ < 2 and r.P > 200:
        return "LPC"
    return "no class"


df = df.join(el[["TJ", "P"]])
df["cls"] = df.apply(classify, axis=1)
el["cls"] = df.cls[el.index]
print(df.cls.value_counts().to_string())

# %% [markdown]
# Almost half of the catalog are orbits with $e = 1.0000$ (mostly SOHO sungrazing comets), and
# the rules of the statement cannot classify them.
#
# ## 3) Histogram of $T_J$

# %%
plt.figure(figsize=(8, 4))
plt.hist(el.TJ, bins=np.arange(-4, 4.01, 0.1))
plt.xlabel("$T_J$")
plt.ylabel("number of comets")
plt.show()

# %% [markdown]
# The narrow peak at $T_J \approx 2.5$–$3$ is the Jupiter-family comets. The broad distribution from $-4$ to $2$ is
# the long-period comets: their inclinations are almost random, so $\cos i$ is smeared out.
#
# ## 4) Five comets with the smallest $T_J$
#
# 4. Coordinates of an orbit point with true anomaly $\nu$: $r = \dfrac{a(1-e^2)}{1+e\cos\nu}$,
# argument of latitude $u = \omega + \nu$, and
#
# $$x = r(\cos\Omega\cos u - \sin\Omega\sin u\cos i),\quad
# y = r(\sin\Omega\cos u + \cos\Omega\sin u\cos i),\quad
# z = r\sin u\sin i.$$
#
# We plot orbits three times, so we write a function. Long-period comets have their aphelia very far out,
# so we plot only the part of the orbit inside $r_{\max}$.

# %%
def xyz(a, e, i, Om, w, nu):
    i, Om, w = np.radians([i, Om, w])
    r = a * (1 - e**2) / (1 + e * np.cos(nu))
    u = w + nu
    x = r * (np.cos(Om) * np.cos(u) - np.sin(Om) * np.sin(u) * np.cos(i))
    y = r * (np.sin(Om) * np.cos(u) + np.cos(Om) * np.sin(u) * np.cos(i))
    z = r * np.sin(u) * np.sin(i)
    return np.array([x, y, z])


def plot_orbits(rows, rmax):
    nu = np.linspace(-np.pi, np.pi, 4001)
    fig, axs = plt.subplots(1, 2, figsize=(12, 6))
    for _, r in rows.iterrows():
        x, y, z = xyz(r.a, r.e, r.i, r.om, r.w, nu)
        far = np.sqrt(x**2 + y**2 + z**2) > rmax
        x[far] = np.nan
        axs[0].plot(x, y, label=r.label)
        axs[1].plot(x, z, label=r.label)
    x, y, z = xyz(aJ, eJ, iJ, OmJ, wJ, nu)
    axs[0].plot(x, y, "k--", label="Jupiter")
    axs[1].plot(x, z, "k--", label="Jupiter")
    for ax, yl in zip(axs, ("$Y$, AU", "$Z$, AU")):
        ax.plot(0, 0, "o", color="orange")
        ax.set_xlim(-rmax, rmax)
        ax.set_ylim(-rmax, rmax)
        ax.set_aspect("equal")
        ax.set_xlabel("$X$, AU")
        ax.set_ylabel(yl)
    axs[1].legend(fontsize=8)
    plt.show()


cols = ["label", "e", "a", "i", "om", "w", "TJ"]
low5 = el.nsmallest(5, "TJ")
print(low5[cols].round(3).to_string(index=False))
plot_orbits(low5, 15)

# %% [markdown]
# All five are retrograde ($i > 90^\circ$) long-period comets, and near the Sun their orbits
# are almost parabolas.
#
# ## 5) Five JFCs with the smallest $T_J$

# %%
jfc5 = el[el.cls == "JFC"].nsmallest(5, "TJ")
print(jfc5[cols].round(3).to_string(index=False))
plot_orbits(jfc5, 13)

# %% [markdown]
# These comets are at the lower boundary of the class ($T_J \approx 2.1$): inclined elongated orbits
# with aphelia near Jupiter's orbit or beyond.
#
# ## 6) MOID
#
# 5. For each comet we compute the distances between points of the two orbits on a grid: $\nu_1$ in steps of
# $0.5^\circ$, $\nu_2$ in steps of $1^\circ$, and take the minimum. The grid step along Jupiter's orbit is about
# 0.09 AU, so for nearly intersecting orbits the grid gives the MOID with an error of up to 0.05 AU.
# To find the smallest MOIDs correctly (item 7), we run one `minimize` over $(\nu_1, \nu_2)$
# starting from the best grid point.

# %%
nu1 = np.radians(np.arange(0, 360, 0.5))
nu2 = np.radians(np.arange(0, 360, 1.0))
J = xyz(aJ, eJ, iJ, OmJ, wJ, nu2)

moid = []
for _, r in el.iterrows():
    C = xyz(r.a, r.e, r.i, r.om, r.w, nu1)
    # all pairwise distances, shape (len(nu1), len(nu2))
    d = np.sqrt(((C[:, :, None] - J[:, None, :])**2).sum(0))
    k1, k2 = np.unravel_index(d.argmin(), d.shape)
    f = lambda x: np.sum((xyz(r.a, r.e, r.i, r.om, r.w, x[0]) - xyz(aJ, eJ, iJ, OmJ, wJ, x[1]))**2)
    moid.append(np.sqrt(minimize(f, [nu1[k1], nu2[k2]]).fun))
el["MOID"] = moid
print("MOID for", len(el), "comets: median", round(el.MOID.median(), 3), "AU, from", round(el.MOID.min(), 5), "to", round(el.MOID.max(), 1), "AU")

# %% [markdown]
# ## 7) Five comets with the smallest MOID

# %%
moid5 = el.nsmallest(5, "MOID")
print(moid5[cols + ["MOID", "cls"]].round(4).to_string(index=False))
plot_orbits(moid5, 12)

# %% [markdown]
# All five have MOID below 0.002 AU: the orbits practically intersect, and in both projections
# the comet's curve crosses Jupiter's orbit at one point.
#
# ## 8) $T_J$ versus MOID
#
# Color is $\min(i, 180^\circ - i)$, retrograde orbits are crosses, MOID is on a log scale.

# %%
el["incl"] = np.minimum(el.i, 180 - el.i)
pro, ret = el[el.i <= 90], el[el.i > 90]

plt.figure(figsize=(9, 5))
plt.scatter(pro.MOID, pro.TJ, c=pro.incl, vmin=0, vmax=90, s=10, label="prograde")
plt.scatter(ret.MOID, ret.TJ, c=ret.incl, vmin=0, vmax=90, s=18, marker="x", label="retrograde")
plt.colorbar(label="$\\min(i,\\ 180^\\circ - i)$, °")
plt.xscale("log")
plt.xlabel("MOID, AU")
plt.ylabel("$T_J$")
plt.legend(loc="lower right")
plt.show()

# %% [markdown]
# Inclination grows from top to bottom: at $T_J < 0$ there are only retrograde orbits. Most comets have
# MOID from 0.1 to 3 AU at any $T_J$. The smallest MOIDs belong to prograde orbits with $T_J \approx 2.5$–$3$.
#
# ## 9) Can a comet with $2 < T_J < 3$ have a large MOID?
#
# Yes: $T_J$ is built from $a, e, i$ and does not depend on $\Omega$ and $\omega$, that is, on where the
# nodes of the orbit lie. We look at the comets with $2 < T_J < 3$ and the largest MOID; $q$ and $Q$ are the perihelion and aphelion.

# %%
mid = el[(el.TJ > 2) & (el.TJ < 3)].copy()
mid["q"], mid["Q"] = mid.a * (1 - mid.e), mid.a * (1 + mid.e)
print(mid.nlargest(5, "MOID")[["label", "a", "e", "i", "q", "Q", "TJ", "MOID", "cls"]].round(2).to_string(index=False))

# %% [markdown]
# An example is Kowalski #3137: $T_J = 2.63$, MOID about 5 AU. Its perihelion is $q = 9.5$ AU, so the orbit
# lies entirely outside Jupiter's orbit. There are also JFCs with a large MOID: Kowalski #3028 (MOID 2.3 AU)
# has $q < 5.2 < Q$, but its orbit is inclined by $30^\circ$ and at 5.2 AU from the Sun passes
# far from the plane of Jupiter's orbit.
#
# ## 10) Relation between MOID and $T_J$ for JFCs

# %%
jfc = el[el.cls == "JFC"]
rp = np.corrcoef(jfc.TJ, jfc.MOID)[0, 1]
print("JFC: N =", len(jfc), ", Pearson coefficient r =", round(rp, 2))

plt.figure(figsize=(8, 4))
plt.scatter(jfc.TJ, jfc.MOID, s=10)
plt.xlabel("$T_J$")
plt.ylabel("MOID, AU")
plt.show()

# %% [markdown]
# There is no strong dependence: $r \approx -0.25$, so the relation explains about $r^2 \approx 6\,\%$
# of the scatter in MOID. At any $T_J$ the MOID is spread from zero to 1–2 AU. The reason is the same as in item 9:
# $T_J$ does not contain $\Omega$ and $\omega$, while MOID depends first of all on the position of the nodes.
#
# ## Answer
#
# | Item | Result |
# |---|---|
# | 1) $T_J$, largest | 3.844, LINEAR #2738 |
# | 1) $T_J$, smallest | −3.610, PANSTARRS #3647 |
# | 2) classes | JFC 598, HTC 128, LPC 700, hyperbolic 473; no class 2022 (of them 1814 with $e = 1$) |
# | 4) 5 smallest $T_J$ | PANSTARRS #3647, LINEAR #1928, Boattini #3025, PANSTARRS-Lemmon #3547, Bok #3785 (retrograde LPCs) |
# | 5) 5 JFCs with the smallest $T_J$ | Siding Spring #458, Shoemaker-Levy #186, du Toit #65, Neujmin #27, Siding Spring #476 ($T_J$ from 2.07 to 2.18) |
# | 6) MOID, 1634 comets | median 0.655 AU, from 0.0002 to 11.9 AU |
# | 7) 5 smallest MOID | PANSTARRS #3306 (0.0002 AU), Tombaugh-Tenagra #268, COIAS #3352 (0.0010 each), McNaught #3089, NEOWISE #3331 (0.0015 each) |
# | 9) large MOID with $2 < T_J < 3$ | yes: Kowalski #3137, $T_J = 2.63$, MOID ≈ 5.1 AU |
# | 10) relation between MOID and $T_J$ for JFCs | practically none, $r \approx -0.25$ |
