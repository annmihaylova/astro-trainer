# %% [markdown]
# # Q26S2 · D1. Радиозвезда в каталоге
#
# [Условие (PDF)](https://astroedu.ru/assets/problems/hq/2026/Q26S2D.pdf) · данные: `radiostar.dat`, `ephem_all.dat`
#
# Be-звезда 1550-238 попала в каталог радиоисточников ICRF3. По 14 сеансам РСДБ даны поправки
# к её координатам, по эфемеридам даны барицентрические координаты Земли. Надо найти параллакс,
# собственное движение и расстояние до звезды.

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
# 1. Прочитаем данные. $\Delta\alpha$ дана в секундах времени, $\Delta\delta$ в секундах дуги.
# Переведём обе в миллисекунды дуги (mas):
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

# %% [markdown]
# 2. Построим графики.

# %%
fig, ax = plt.subplots(2, 1, figsize=(8, 6), sharex=True)
ax[0].errorbar(t, da, sa, fmt="o", capsize=2)
ax[0].set_ylabel(r"$\Delta\alpha\cos\delta$, mas")
ax[1].errorbar(t, dd, sd, fmt="o", capsize=2, color="C1")
ax[1].set_ylabel(r"$\Delta\delta$, mas")
ax[1].set_xlabel("$t$, год")
plt.show()

# %% [markdown]
# Обе поправки почти линейно уменьшаются со временем: это собственное движение.
# Годичных колебаний от параллакса на глаз не видно.
#
# ## b), c) Координаты Земли
#
# 1. Координаты Земли на моменты наблюдений найдём линейной интерполяцией `np.interp` по MJD.

# %%
mjd = star["mjd"].values
X = np.interp(mjd, eph["t"], eph["x"])
Y = np.interp(mjd, eph["t"], eph["y"])
Z = np.interp(mjd, eph["t"], eph["z"])
pd.DataFrame({"t": t, "X, а.е.": X, "Y, а.е.": Y, "Z, а.е.": Z}).round(4)

# %% [markdown]
# 2. Построим $X(t)$, $Y(t)$, $Z(t)$ и отметим на них найденные точки.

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
# 1. Момент $t_0$ неизвестен, поэтому возьмём $t_0 = 2021.0$ и добавим к каждой формуле
# свободный сдвиг $c_\alpha$, $c_\delta$ (это та же модель):
#
# $$\Delta\alpha\cos\delta = \varpi\,P_\alpha + \mu_{\alpha}\cos\delta\,(t - t_0) + c_\alpha,
# \qquad P_\alpha = X\sin\alpha - Y\cos\alpha,$$
# $$\Delta\delta = \varpi\,P_\delta + \mu_\delta\,(t - t_0) + c_\delta,
# \qquad P_\delta = X\sin\delta\cos\alpha + Y\sin\delta\sin\alpha - Z\cos\delta.$$
#
# 2. Параллакс общий, поэтому подгоняем обе координаты вместе: склеим их в один массив из 28 точек.
# Ошибки точек различаются в десятки раз, поэтому МНК взвешенный. Корреляцию `corr`
# между $\Delta\alpha\cos\delta$ и $\Delta\delta$ одного сеанса передаём в `curve_fit`
# через ковариационную матрицу.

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
# Ошибки из `pcov`; по умолчанию `curve_fit` масштабирует их по реальному разбросу точек
# (он больше заявленных ошибок).
#
# 3. Расстояние $d = 1000/\varpi$ пк ($\varpi$ в mas), относительная ошибка та же, что у параллакса.

# %%
d = 1000 / plx
ed = d * eplx / plx
print("d =", round(d), "±", round(ed), "пк")

# %% [markdown]
# Параллакс больше своей ошибки в 10 раз, значит он значим: это звезда Галактики
# примерно в 100 пк от нас, а не внегалактический источник.
#
# ## Ответ
#
# | Величина | Значение |
# |---|---|
# | Параллакс $\varpi$ | $8.6 \pm 0.8$ mas |
# | $\mu_\alpha\cos\delta$ | $-12.9 \pm 0.3$ mas/год |
# | $\mu_\delta$ | $-24.0 \pm 0.3$ mas/год |
# | Расстояние $d$ | $116 \pm 10$ пк |
