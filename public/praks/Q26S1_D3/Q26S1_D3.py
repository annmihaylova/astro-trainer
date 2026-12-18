# %% [markdown]
# # Q26S1 · D3. Крутится, вертится диск H I
#
# [Условие (PDF)](https://astroedu.ru/assets/problems/hq/2026/Q26S1D.pdf) · данные: `disk_line.dat`
#
# Дан нормированный спектр около линии H$\alpha$ (6562.8 Å) компактного объекта. Линия двугорбая:
# она рождается в кеплеровском аккреционном диске, наклонённом на $i = 75°$. По пикам и ширине
# линии у основания нужно найти лучевую скорость объекта, отношение радиусов диска и массу
# центрального тела.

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
# ## a) Профиль линии
#
# 1. Прочитаем данные и построим спектр.

# %%
df = pd.read_csv(DATA + "disk_line.dat", sep=r"\s+", comment="#", names=["lam", "f", "s"])
lam, f, s = df["lam"].values, df["f"].values, df["s"].values
lam0 = 6562.8  # A
c = 299792.458  # km/s

plt.figure(figsize=(8, 4))
plt.errorbar(lam, f, s, fmt=".", ms=3, lw=0.5)
plt.axhline(1, color="gray", ls="--", lw=1)
plt.xlabel(r"$\lambda$, Å")
plt.ylabel("поток / континуум")
plt.show()

# %% [markdown]
# ## b) Пики и ширина у основания
#
# 2. **Пики.** Около максимума профиль похож на параболу. Подгоняем параболу
# $f = a(\lambda - \lambda_p)^2 + f_p$ по точкам в окне ±1.2 Å вокруг самой высокой точки
# слева и справа от центра; ошибка $\lambda_p$ из `pcov`.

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
# 3. **FWZI.** Крылья спускаются к континууму почти по прямой. Проводим прямую по каждому крылу
# и ищем, где она пересекает уровень 1: так шум у самого основания не мешает.

# %%
kb, bb = np.polyfit(lam[(lam > 6531) & (lam < 6546)], f[(lam > 6531) & (lam < 6546)] - 1, 1)
kr, br = np.polyfit(lam[(lam > 6580) & (lam < 6594)], f[(lam > 6580) & (lam < 6594)] - 1, 1)
lb, lr = -bb / kb, -br / kr
fwzi = lr - lb
print("края линии:", round(lb, 1), "и", round(lr, 1), "Å, FWZI =", round(fwzi, 1), "Å")

# %% [markdown]
# ## c) Лучевая скорость объекта
#
# 4. Диск симметричен, поэтому центр линии показывает движение всей системы:
# $v_r = c(\lambda_c - \lambda_0)/\lambda_0$. Центр возьмём как середину пиков и как середину краёв.

# %%
for name, lc in [("по пикам", (l1 + l2) / 2), ("по краям", (lb + lr) / 2)]:
    print("v_r", name, "=", round((lc - lam0) / lam0 * c), "км/с")

# %% [markdown]
# Оба центра в пределах ~0.2 Å от 6562.8 Å: $|v_r| \lesssim 10$ км/с, в пределах точности ноль.
#
# ## d) Почему профиль двугорбый
#
# Кольцо диска радиусом $R$ вращается со скоростью $v(R) = \sqrt{GM/R}$, его точки имеют лучевые
# скорости от $-v\sin i$ до $+v\sin i$. Больше всего точек кольца движется почти вдоль луча зрения,
# поэтому каждое кольцо даёт два «рога» на $\pm v(R)\sin i$, а линия — сумма колец.
#
# * Пики дают внешние кольца: там больше всего вещества (площадь кольца $\propto R\,dR$),
#   поэтому положение пиков — это $v_\text{out}\sin i$.
# * Края линии дают самые быстрые, внутренние кольца: FWZI — это $v_\text{in}\sin i$.
# * Провал в центре: нулевую лучевую скорость имеют только участки, движущиеся поперёк луча зрения.
#
# ## e) Отношение радиусов
#
# 5. Для кеплеровского диска $v \propto R^{-1/2}$, $\sin i$ сокращается:
#
# $$\frac{R_\text{out}}{R_\text{in}} = \left(\frac{v_\text{in}}{v_\text{out}}\right)^2 = \left(\frac{\Delta\lambda_\text{FWZI}}{\lambda_2 - \lambda_1}\right)^2.$$

# %%
v_out = (l2 - l1) / 2 / lam0 * c
v_in = fwzi / 2 / lam0 * c
print("v_out sin i =", round(v_out), "км/с, v_in sin i =", round(v_in), "км/с")
print("R_out / R_in =", round((fwzi / (l2 - l1))**2, 1))

# %% [markdown]
# Оценка грубая: пики немного размыты, а крайние точки крыльев тонут в шуме, но другой информации
# о распределении вещества у нас нет.
#
# ## f) Масса центрального тела
#
# 6. На внутреннем краю $v_\text{in}^2 = GM/R_\text{in}$, где $v_\text{in}$ — это $v_\text{in}\sin i$,
# делённое на $\sin 75°$, и $R_\text{in} = 5R_\text{WD} = 4.5\cdot10^9$ см:
#
# $$M = \frac{v_\text{in}^2 R_\text{in}}{G}.$$

# %%
M = ((v_in / np.sin(np.radians(75)) * u.km / u.s)**2 * 5 * 9e8 * u.cm / G).to(u.g)
print("M =", np.format_float_scientific(M.value, 2), "г =", round((M / M_sun).decompose().value, 2), "M_sun")

# %% [markdown]
# ## g) Белый карлик?
#
# Да. Масса около $0.8\ M_\odot$ — типичная для белого карлика и меньше предела Чандрасекара
# $1.44\ M_\odot$. Звезда главной последовательности такой массы имела бы радиус
# $\approx 0.8\ R_\odot \approx 6\cdot10^{10}$ см и не поместилась бы внутри диска с
# $R_\text{in} = 4.5\cdot10^9$ см.
#
# ## Ответ
#
# | Величина | Значение |
# |---|---|
# | Пики | $\lambda_1 = 6547.97 \pm 0.05$ Å, $\lambda_2 = 6577.53 \pm 0.06$ Å (ошибки из подгонки) |
# | FWZI | $63.6$ Å (края 6531.2 и 6594.8 Å) |
# | Лучевая скорость объекта | $\approx 0$, $|v_r| \lesssim 10$ км/с |
# | $v_\text{out}\sin i$, $v_\text{in}\sin i$ | 675 км/с, 1452 км/с |
# | $R_\text{out}/R_\text{in}$ | $\approx 4.6$ |
# | Масса | $1.5\cdot10^{33}$ г $\approx 0.77\ M_\odot$ |
# | Белый карлик? | да: $M < M_\text{Ch}$, звезда ГП такой массы не поместилась бы внутри диска |
