# %% [markdown]
# # Q26S2 · D1. Радиозвезда в каталоге
#
# [Условие (PDF)](https://astroedu.ru/assets/problems/hq/2026/Q26S2D.pdf) · данные: `radiostar.dat`, `ephem_all.dat`
#
# Для Be-звезды 1550-238 даны поправки к координатам по 14 сеансам РСДБ и барицентрические
# координаты Земли. Найти параллакс, собственное движение и расстояние до звезды.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.optimize import curve_fit
from astropy.time import Time

DATA = ""  # folder with the task files

# %% [markdown]
# ## a) Поправки к координатам
#
# Переводим $\Delta\alpha$ из секунд времени, а $\Delta\delta$ из секунд дуги в миллисекунды дуги (mas):
#
# $$\Delta\alpha\cos\delta = \Delta\alpha\,[\text{s}]\cdot 15\cdot 1000\cdot\cos\delta,
# \qquad \Delta\delta = 1000\,\Delta\delta\,[''].$$

# %%
star = pd.read_csv(DATA + "radiostar.dat", sep=r"\s+")
eph = pd.read_csv(DATA + "ephem_all.dat", sep=r"\s+")

alpha = np.radians(star["ra"][0])
delta = np.radians(star["dec"][0])
t = star["t"].values

# corrections and errors in mas
da = star["delta_ra"].values * 15e3 * np.cos(delta)
sa = star["delta_ra_err"].values * 15e3 * np.cos(delta)
dd = star["delta_dec"].values * 1e3
sd = star["delta_dec_err"].values * 1e3
star.head()

# %%
fig, ax = plt.subplots(2, 1, figsize=(8, 6), sharex=True)
ax[0].errorbar(t, da, sa, fmt="o", capsize=2)
ax[0].set_ylabel(r"$\Delta\alpha\cos\delta$, mas")
ax[1].errorbar(t, dd, sd, fmt="o", capsize=2, color="C1")
ax[1].set_ylabel(r"$\Delta\delta$, mas")
ax[1].set_xlabel("$t$, год")
plt.show()

# %% [markdown]
# Линейный ход — это собственное движение. Годичных колебаний от параллакса на глаз не видно.
#
# ## b), c) Координаты Земли

# %%
mjd = star["mjd"].values
X = np.interp(mjd, eph["t"], eph["x"])
Y = np.interp(mjd, eph["t"], eph["y"])
Z = np.interp(mjd, eph["t"], eph["z"])
pd.DataFrame({"t": t, "X, а.е.": X, "Y, а.е.": Y, "Z, а.е.": Z}).round(4)

# %%
te = Time(eph["t"].values, format="mjd").decimalyear

fig, ax = plt.subplots(3, 1, figsize=(8, 7), sharex=True)
for a, col, val in zip(ax, ["x", "y", "z"], [X, Y, Z]):
    a.plot(te, eph[col], lw=0.8, label="эфемериды")
    a.plot(t, val, "o", color="C3", label="моменты наблюдений")
    a.set_ylabel(col.upper() + ", а. е.")
ax[0].legend(loc="lower right")
ax[2].set_xlabel("$t$, год")
plt.show()

# %% [markdown]
# ## d) Параллакс и собственное движение
#
# Эпоха $t_0$ не задана. Берём $t_0 = 2021.0$ и добавляем свободные сдвиги $c_\alpha$, $c_\delta$:
#
# $$\Delta\alpha\cos\delta = \varpi\,P_\alpha + \mu_{\alpha}\cos\delta\,(t - t_0) + c_\alpha,
# \qquad P_\alpha = X\sin\alpha - Y\cos\alpha,$$
# $$\Delta\delta = \varpi\,P_\delta + \mu_\delta\,(t - t_0) + c_\delta,
# \qquad P_\delta = X\sin\delta\cos\alpha + Y\sin\delta\sin\alpha - Z\cos\delta.$$
#
# Параллакс общий для обеих координат, поэтому подгоняем их вместе. Ошибки точек различаются
# в десятки раз, а $\Delta\alpha$ и $\Delta\delta$ одного сеанса коррелируют. И то и другое учитывает
# ковариационная матрица.

# %%
t0 = 2021.0
n = len(t)
Pa = X * np.sin(alpha) - Y * np.cos(alpha)
Pd = X * np.sin(delta) * np.cos(alpha) + Y * np.sin(delta) * np.sin(alpha) - Z * np.cos(delta)

# first n points are RA, next n are Dec
y = np.r_[da, dd]
k = np.arange(n)
C = np.diag(np.r_[sa, sd] ** 2)
C[k, n + k] = C[n + k, k] = star["corr"].values * sa * sd

def model(i, plx, mua, mud, ca, cd):
    ra = plx * Pa + mua * (t - t0) + ca
    dec = plx * Pd + mud * (t - t0) + cd
    return np.r_[ra, dec]

popt, pcov = curve_fit(model, np.arange(2 * n), y, sigma=C)
plx, mua, mud = popt[:3]
eplx, emua, emud = np.sqrt(np.diag(pcov))[:3]
print("plx =", round(plx, 1), "±", round(eplx, 1), "mas")
print("mu_a cos(delta) =", round(mua, 1), "±", round(emua, 1), "mas/год")
print("mu_d =", round(mud, 1), "±", round(emud, 1), "mas/год")

# %% [markdown]
# Разброс точек больше заявленных ошибок, поэтому ошибки параметров приведены к нему:
# так делает `curve_fit` по умолчанию.
#
# Расстояние $d = 1000/\varpi$ пк, где $\varpi$ в mas. Относительная ошибка та же, что у параллакса.

# %%
d = 1000 / plx
ed = d * eplx / plx
print("d =", round(d), "±", round(ed), "пк")

# %% [markdown]
# Параллакс в 10 раз больше своей ошибки. Источник лежит в нашей Галактике, примерно в 100 пк от нас.
#
# ## Ответ
#
# | Величина | Значение |
# |---|---|
# | Параллакс $\varpi$ | $8.6 \pm 0.8$ mas |
# | $\mu_\alpha\cos\delta$ | $-12.9 \pm 0.3$ mas/год |
# | $\mu_\delta$ | $-24.0 \pm 0.3$ mas/год |
# | Расстояние $d$ | $116 \pm 10$ пк |
