# %% [markdown]
# # Q27S1 · D3. Slow and Steady Shines the Longest
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2027/Q27S1D.pdf) · data:
# `photometry_r.csv`, `iax_r.csv`, `bolometric_model.csv`, `coii_reconstructed.csv`
#
# SN 2024vjm is a type Iax supernova. From the $r$-band light curve we find the maximum and the decline
# rate and compare them with a catalog of Iax. From the bolometric light curve and a model of radioactive heating
# we find the nickel mass and the gamma-ray escape time $t_0$. From the Co II lines we find the ejecta
# velocity, and all of this together gives the mass and energy of the ejected material.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
import astropy.units as u
from astropy.constants import M_sun
from scipy.optimize import curve_fit
from scipy.integrate import cumulative_trapezoid
from scipy.stats import linregress

DATA = ""  # folder with the task files

# %% [markdown]
# We read the data. Time $t$ is everywhere in days since the explosion (MJD 60565.58).

# %%
ph = pd.read_csv(DATA + "photometry_r.csv")
ph["t"] = ph.MJD - 60565.58
iax = pd.read_csv(DATA + "iax_r.csv")
bol = pd.read_csv(DATA + "bolometric_model.csv")
co = pd.read_csv(DATA + "coii_reconstructed.csv")
ph.head()

# %% [markdown]
# ## D3.1. Light curve
#
# ### 1) Light curve in the $r$ band

# %%
plt.figure(figsize=(8, 4))
for ins, g in ph.groupby("instrument"):
    plt.errorbar(g.t, g.mag, g.mag_err, fmt="o", ms=4, label=ins)
plt.gca().invert_yaxis()
plt.xlabel("$t$ since explosion, d")
plt.ylabel("$r$, mag")
plt.legend()
plt.show()

# %% [markdown]
# ### 2) Maximum, absolute magnitude and $\Delta m_{15}(r)$
#
# 1. We need a smooth model for both the rise and the decline. We take the Bazin function, which is often
# used for supernova light curves:
#
# $$m(t) = m_0 - 2.5\lg\frac{e^{-(t-t_1)/\tau_f}}{1 + e^{-(t-t_1)/\tau_r}},$$
#
# $\tau_r$ is the rise time, $\tau_f$ is the decline time. We add the scatter of 0.03 mag from the hint
# in quadrature to the measurement uncertainties.
#
# 2. We find the maximum from the model on a fine grid, $\Delta m_{15} = m(t_{\max} + 15) - m(t_{\max})$,
# and the absolute magnitude is $M_r = m_{\max} - \mu - A_r$.

# %%
def bazin(t, m0, t1, tr, tf):
    return m0 - 2.5 * np.log10(np.exp(-(t - t1) / tf) / (1 + np.exp(-(t - t1) / tr)))


sig = np.hypot(ph.mag_err, 0.03)
pb, cb = curve_fit(bazin, ph.t, ph.mag, p0=[16, 5, 2, 20], sigma=sig)

tp = np.arange(1, 34, 0.01)
mp = bazin(tp, *pb)
tm, mm = tp[mp.argmin()], mp.min()
dm15 = bazin(tm + 15, *pb) - mm
Mr = mm - 29.86 - 0.675

plt.figure(figsize=(8, 4))
plt.errorbar(ph.t, ph.mag, sig, fmt="o", ms=4, color="k", label="data")
plt.plot(tp, mp, label="Bazin model")
plt.gca().invert_yaxis()
plt.xlabel("$t$ since explosion, d")
plt.ylabel("$r$, mag")
plt.legend()
plt.show()
print("t_max =", round(tm, 1), "d, m_max =", round(mm, 2), ", M_r =", round(Mr, 2), ", dm15(r) =", round(dm15, 2))

# %% [markdown]
# The model passes through the points within the scatter of 0.03 mag, and this is also the accuracy of $m_{\max}$
# and $\Delta m_{15}$.
#
# ## D3.2. Comparing the supernovae
#
# ### 3) The $\Delta m_{15}(r)$ — $M_r$ diagram

# %%
bright = iax[iax.M_r <= -15]
faint = iax[iax.M_r > -15]

plt.figure(figsize=(8, 5))
plt.errorbar(bright.M_r, bright.dm15_r, bright.dm15_r_err, bright.M_r_err, fmt="o", label="Iax, $M_r \\leq -15$")
plt.errorbar(faint.M_r, faint.dm15_r, faint.dm15_r_err, faint.M_r_err, fmt="o", label="Iax, $M_r > -15$")
plt.plot(Mr, dm15, "r*", ms=16, label="SN 2024vjm")
plt.gca().invert_xaxis()
plt.xlabel("$M_r$, mag")
plt.ylabel("$\\Delta m_{15}(r)$, mag")
plt.legend()
plt.show()

# %% [markdown]
# SN 2024vjm is one of the faintest Iax, and it declines more slowly than the other faint Iax.
#
# ### 4) Phillips relation
#
# The brighter the supernova, the more slowly it declines: as $M_r$ grows (fainter), $\Delta m_{15}$ grows, so the slope is positive.
# For each group we compute a linear regression $\Delta m_{15} = kM_r + b$ and the Pearson coefficient $r$
# (`linregress` also gives $p$, the probability of getting such a correlation by chance).

# %%
for g, name in ((bright, "M_r <= -15"), (faint, "M_r > -15")):
    r = linregress(g.M_r, g.dm15_r)
    print(name, ": N =", len(g), ", k =", round(r.slope, 3), "±", round(r.stderr, 3), ", r =", round(r.rvalue, 2), ", p =", round(r.pvalue, 2))

# %% [markdown]
# - Bright Iax: the slope is positive, as in the Phillips relation, but the correlation is moderate and not significant
#   at the 5 % level ($p \approx 0.06$).
# - Faint Iax: the slope is negative, that is, an inverse relation, but there are only 7 points, and the slope
#   is driven mostly by one supernova with a large uncertainty (the rightmost one on the diagram).
#
# With 12 and 7 objects and a scatter in $\Delta m_{15}$ of 0.1–0.2 mag no firm conclusion can
# be drawn: bright Iax show a trend similar to the Phillips relation, faint ones do not.
#
# ## D3.3. Radioactive energy release
#
# ### 5) Bolometric light curve

# %%
tb = bol.t_d.values
L = bol.L_1e40_erg_s.values * 1e40
sL = bol.sigma_L_1e40_erg_s.values * 1e40

plt.figure(figsize=(8, 4))
plt.errorbar(tb, L, sL, fmt="o", ms=3)
plt.xlabel("$t$ since explosion, d")
plt.ylabel("$L$, erg/s")
plt.show()

# %% [markdown]
# ### 6) Maximum and radiated energy
#
# The peak is noisy, so we fit a parabola through the points at 8–14 d and take its vertex.
# The energy over 57 days is the integral $\int L\,dt$ by the trapezoidal rule.

# %%
win = (tb >= 8) & (tb <= 14)
c2, c1, c0 = np.polyfit(tb[win], L[win], 2)
tpk, Lpk = -c1 / (2 * c2), c0 - c1**2 / (4 * c2)
E57 = np.trapezoid(L, tb * 86400)
print("t_peak =", round(tpk, 1), "d, L_max =", np.format_float_scientific(Lpk, 3), "erg/s")
print("E(0-57 d) =", np.format_float_scientific(E57, 3), "erg")

# %% [markdown]
# ### 7) Proof (★)
#
# We multiply the balance equation by $t$. On the left $t\dfrac{dE}{dt} + E = \dfrac{d(tE)}{dt}$, so
#
# $$\frac{d(tE)}{dt} = tQ - tL.$$
#
# We integrate from 0 to $t$, using $tE \to 0$ at the start:
#
# $$tE(t) = \int_0^t \tilde t Q\,d\tilde t - \int_0^t \tilde t L\,d\tilde t.$$
#
# At the late stage $tE$ is small compared with $\int_0^t \tilde t Q\,d\tilde t$, hence
# $\int_0^t \tilde t L\,d\tilde t \approx \int_0^t \tilde t Q\,d\tilde t$. Together with $L \approx Q$ this gives (★).
#
# $Q$ is proportional to $\mathfrak M_{\text{Ni}}$, and on the right-hand side of (★) the mass cancels: what remains is
# a function of $t$ and $t_0$ only. Therefore $t_0$ can be found without knowing $\mathfrak M_{\text{Ni}}$. ∎
#
# ### 8) $t_0$ from (★) and the nickel mass
#
# 1. We compute the left-hand side of (★) from the data: $\int_0^t \tilde t L\,d\tilde t$ is the cumulative integral
# by the trapezoidal rule (`cumulative_trapezoid`).
# 2. We compute the right-hand side from the formulas for $Q$ with $\mathfrak M_{\text{Ni}} = 1\,\mathfrak M_\odot$ on a fine time
# grid. We scan $t_0$ from 15 to 300 d in steps of 0.1 d and choose the one for which
# the sum of squared relative differences between the two sides of (★) at 45–57 d is smallest.
# 3. From the equality of the denominators at $t_1 = 57$ d:
# $\mathfrak M_{\text{Ni}} = \int_0^{57} tL\,dt \big/ \int_0^{57} tQ_1\,dt$, where $Q_1$ is $Q$ for one solar mass.

# %%
def Q(t, t0, mni):
    qg = (6.54 * np.exp(-t / 8.76) + 1.38 * np.exp(-t / 111.4)) * 1e43
    qp = (np.exp(-t / 111.4) - np.exp(-t / 8.76)) * 4.64e41
    return mni * (qg * (1 - np.exp(-(t0 / t)**2)) + qp)


late = (tb >= 45) & (tb <= 57)
IL = cumulative_trapezoid(tb * L, tb, initial=0)
lhs = L[late] / IL[late]

tf = np.arange(0.05, 57.001, 0.05)  # fine time grid for the model
t0s = np.arange(15, 300, 0.1)
cost = []
for t0 in t0s:
    q = Q(tf, t0, 1)
    IQ = cumulative_trapezoid(tf * q, tf, initial=0)
    rhs = np.interp(tb[late], tf[1:], q[1:] / IQ[1:])
    cost.append(np.sum((rhs / lhs - 1)**2))

t0_1 = t0s[np.argmin(cost)]
mni_1 = IL[-1] / np.trapezoid(tf * Q(tf, t0_1, 1), tf)
print("t0 =", round(t0_1, 1), "d, M_Ni =", round(mni_1 * 1e3, 2), "* 1e-3 M_sun")

# %% [markdown]
# ### 9) Direct fit $L(t) = Q(t)$
#
# We fit $t_0$ and $\mathfrak M_{\text{Ni}}$ together to the points at 45–57 d, with uncertainties from `curve_fit`.

# %%
pq, cq = curve_fit(Q, tb[late], L[late], p0=[50, 0.005], sigma=sL[late], absolute_sigma=True)
t0_2, mni_2 = pq
e_t0_2, e_mni_2 = np.sqrt(np.diag(cq))
print("t0 =", round(t0_2, 1), "±", round(e_t0_2, 1), "d, M_Ni = (", round(mni_2 * 1e3, 2), "±", round(e_mni_2 * 1e3, 2), ") * 1e-3 M_sun")

tt = np.linspace(1, 57, 300)
plt.figure(figsize=(8, 4))
plt.errorbar(tb, L, sL, fmt="o", ms=3, color="k", label="$L$")
plt.plot(tt, Q(tt, t0_1, mni_1), label="$Q$, method (*)")
plt.plot(tt, Q(tt, t0_2, mni_2), "--", label="$Q$, direct fit")
plt.yscale("log")
plt.ylim(5e39, 3e41)
plt.xlabel("$t$ since explosion, d")
plt.ylabel("$L$, erg/s")
plt.legend()
plt.show()

# %% [markdown]
# Before the maximum $L < Q$: energy is stored in the opaque envelope. At 45–57 d $L$ and $Q$ are already close.
#
# ### 10) Comparison of the methods and the fraction of absorbed gamma rays
#
# Both methods give similar $t_0 \approx 80$–$90$ d and $\mathfrak M_{\text{Ni}} \approx 0.0036$–$0.0037\,\mathfrak M_\odot$:
# they rely on the same approximation $L \approx Q$. The fraction of absorbed gamma radiation
# in the model is $f_\gamma = 1 - e^{-(t_0/t)^2}$:

# %%
for name, t0 in (("typical Ia", 40), ("SN 2024vjm, method (*)", t0_1), ("SN 2024vjm, direct fit", t0_2)):
    print(name, ": t0 =", round(t0), "d, f_gamma(57 d) =", round(1 - np.exp(-(t0 / 57)**2), 2))

# %% [markdown]
# On day 57 the envelope of SN 2024vjm absorbs about 90 % of the gamma radiation, while for a typical Ia
# it is less than 40 %.
#
# ## D3.4. Velocity of the absorbing layer
#
# ### 11) Co II line profiles

# %%
lines = sorted(co.line_A.unique())
epochs = co.groupby("epoch").phase_B_d.first()

fig, axs = plt.subplots(4, 3, figsize=(12, 11), sharey=True)
for i, ep in enumerate(epochs.index):
    for j, l0 in enumerate(lines):
        g = co[(co.epoch == ep) & (co.line_A == l0)]
        axs[i, j].plot(g.lambda_rest_A, g.flux_rel, "k.", ms=2)
        axs[i, j].axvline(l0, color="gray", ls="--")
        axs[i, j].set_title("epoch " + str(ep) + ", " + str(l0) + " Å", fontsize=9)
for ax in axs[3]:
    ax.set_xlabel("$\\lambda$, Å")
for ax in axs[:, 0]:
    ax.set_ylabel("rel. flux")
fig.tight_layout()
plt.show()

# %% [markdown]
# An emission bump near $\lambda_0$ and an absorption trough on the blue side (P Cygni).
# Over time the trough moves closer to $\lambda_0$.
#
# ### 12) Velocity of the absorbing layer
#
# We fit each line separately with the model from the statement, take the velocity from the shift of the absorption center
# $v = c\,(\lambda_0 - \lambda_a)/\lambda_0$, and average over the three lines. The uncertainty is the scatter of the three
# values divided by $\sqrt 3$.

# %%
CK = 299792.458  # km/s


def pcyg(lam, a, b, Ae, le, se, Aa, la, sa):
    return a + b * (lam - l0) + Ae * np.exp(-(lam - le)**2 / (2 * se**2)) - Aa * np.exp(-(lam - la)**2 / (2 * sa**2))


v = []
for (ep, l0), g in co.groupby(["epoch", "line_A"]):
    x, y = g.lambda_rest_A.values, g.flux_rel.values
    p0 = [np.median(y), 0, y.max() - np.median(y), x[y.argmax()], 15, np.median(y) - y.min(), x[y.argmin()], 15]
    p, _ = curve_fit(pcyg, x, y, p0=p0, sigma=g.sigma_flux)
    v.append(CK * (l0 - p[6]) / l0)

v = np.array(v).reshape(4, 3)  # epochs x lines
vel = v.mean(axis=1)
ev = v.std(axis=1, ddof=1) / np.sqrt(3)
for k in range(4):
    print("epoch", k + 1, ":", round(epochs.iloc[k], 1), "d after B max, v =", round(vel[k]), "±", round(ev[k]), "km/s")

# %% [markdown]
# ### 13) Velocity versus time

# %%
plt.figure(figsize=(8, 4))
plt.errorbar(epochs, vel, ev, fmt="o-")
plt.xlabel("time since $B$-band maximum, d")
plt.ylabel("$v$, km/s")
plt.show()

# %% [markdown]
# The velocity drops from about 1500 to 650 km/s: the absorption forms in deeper and deeper,
# slower layers. This is very low: normal Ia have velocities of $\sim 10^4$ km/s.
#
# ## D3.5. Ejected mass
#
# ### 14) Expression for $\mathfrak M_{\text{ej}}$
#
# An envelope of radius $R = vt$, surface density $\Sigma = \mathfrak M_{\text{ej}}/4\pi R^2$,
# optical depth for gamma rays
#
# $$\tau = \kappa_\gamma\Sigma = \frac{\kappa_\gamma \mathfrak M_{\text{ej}}}{4\pi v^2 t^2} = \left(\frac{t_0}{t}\right)^2
# \quad\Rightarrow\quad \mathfrak M_{\text{ej}} = \frac{4\pi v^2 t_0^2}{\kappa_\gamma}.$$
#
# We take the median of the four velocities and $t_0$ from item 8.

# %%
kap = 0.025 * u.cm**2 / u.g
v_med = np.median(vel) * u.km / u.s
Mej = (4 * np.pi * v_med**2 * (t0_1 * u.day)**2 / kap).to(u.g)
print("v =", round(v_med.value), "km/s, M_ej =", round((Mej / M_sun).decompose().value, 3), "M_sun")

# %% [markdown]
# ### 15) Kinetic energy and comparison with Ia
#
# $E_k = \mathfrak M_{\text{ej}} v^2/2$. For comparison we compute the same for a normal Ia and its $t_0$
# with the same formula: $t_0 = \sqrt{\kappa_\gamma \mathfrak M_{\text{ej}}/4\pi}\,/\,v$.

# %%
Ek = (Mej * v_med**2 / 2).to(u.erg)
M_Ia, v_Ia = 1.4 * M_sun, 1e4 * u.km / u.s
Ek_Ia = (M_Ia * v_Ia**2 / 2).to(u.erg)
t0_Ia = (np.sqrt(kap * M_Ia / (4 * np.pi)) / v_Ia).to(u.day)

print("SN 2024vjm: E_k =", np.format_float_scientific(Ek.value, 2), "erg, M_Ni/M_ej =", round((mni_1 * M_sun / Mej).decompose().value, 3))
print("normal Ia: E_k =", np.format_float_scientific(Ek_Ia.value, 2), "erg, M_Ni/M_ej =", round(0.6 / 1.4, 2), ", t0 =", round(t0_Ia.value), "d")

# %% [markdown]
# **Why a light envelope stays opaque for a long time.** $t_0 \propto \sqrt{\mathfrak M_{\text{ej}}}/v$: the mass enters
# under the square root, and the velocity to the first power. SN 2024vjm has about 10 times less mass, but its velocity
# is also 10 times lower: the envelope expands slowly and stays dense, so $t_0$ is even longer than
# for a normal Ia. Hence the name of the problem.
#
# **Fate of the white dwarf.** Only $\sim 0.15\,\mathfrak M_\odot$ was ejected, $\sim 0.004\,\mathfrak M_\odot$ of nickel
# was synthesized, and the kinetic energy is three orders of magnitude below that of an Ia and far below
# the binding energy of a white dwarf ($\sim 5\cdot10^{50}$ erg). The star was not completely destroyed: a weak explosion
# blew off only the outer layers, and most likely a bound white dwarf remnant is left.
#
# ## Answer
#
# | Item | Quantity | Value |
# |---|---|---|
# | 2 | maximum in $r$ | $t_{\max} = 9.7$ d after the explosion, $m_{\max} = 16.98$ |
# | 2 | absolute magnitude, decline | $M_r = -13.56$, $\Delta m_{15}(r) = 0.65$ |
# | 4 | Iax with $M_r \leq -15$ (12 objects) | $k = +0.095 \pm 0.044$, $r = +0.56$: resembles Phillips, but not significant |
# | 4 | Iax with $M_r > -15$ (7 objects) | $k = -0.124 \pm 0.042$, $r = -0.80$: inverse trend, few points |
# | 6 | bolometric maximum | $t = 11.0$ d, $L_{\max} = 1.19\cdot10^{41}$ erg/s |
# | 6 | energy over 57 d | $E = 2.80\cdot10^{47}$ erg |
# | 8 | method (★) | $t_0 = 87.9$ d, $\mathfrak M_{\text{Ni}} = 3.59\cdot10^{-3}\,\mathfrak M_\odot$ |
# | 9 | direct fit $L = Q$ | $t_0 = 80.0 \pm 3.9$ d, $\mathfrak M_{\text{Ni}} = (3.74 \pm 0.08)\cdot10^{-3}\,\mathfrak M_\odot$ |
# | 10 | fraction of absorbed γ on day 57 | SN 2024vjm 0.86–0.91, typical Ia 0.39 |
# | 12 | velocity of the absorbing layer | 1469, 1145, 873, 662 km/s at 8.8, 12.9, 20.8, 32.9 d after $B$ max |
# | 14 | ejected mass | $\mathfrak M_{\text{ej}} \approx 0.15\,\mathfrak M_\odot$ |
# | 15 | kinetic energy, $\mathfrak M_{\text{Ni}}/\mathfrak M_{\text{ej}}$ | $E_k \approx 1.5\cdot10^{48}$ erg (Ia: $1.4\cdot10^{51}$), 0.024 (Ia: 0.43) |
