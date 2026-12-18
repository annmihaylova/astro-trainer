# %% [markdown]
# # Q27S1 · D2. Внегалактический диполь галактического происхождения
#
# [Условие (PDF)](https://astroedu.ru/assets/problems/hq/2027/Q27S1D.pdf) · данные: `proper_motions.txt`
#
# Барицентр Солнечной системы движется вокруг центра Галактики с ускорением, поэтому
# аберрационное смещение далёких источников медленно меняется, и у квазаров появляются кажущиеся
# собственные движения к центру Галактики. Нужно оценить эффект теоретически, найти его
# из РСДБ-собственных движений квазаров и по нему определить направление на центр Галактики.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
import astropy.units as u
from astropy.constants import G, c, M_sun

DATA = ""  # folder with the task files

# %% [markdown]
# 1. Прочитаем данные. Эффект порядка нескольких микросекунд дуги в год, поэтому переведём
# собственные движения и ошибки из мсд/год в мксд/год.

# %%
df = pd.read_csv(DATA + "proper_motions.txt", sep=r"\s+")
for k in ["mu_a", "dmu_a", "mu_d", "dmu_d"]:
    df[k] *= 1000  # mas/yr -> uas/yr
print(len(df), "источников, ошибки от", round(df.dmu_a.min(), 1), "до", round(df.dmu_a.max()), "мксд/год")

# %% [markdown]
# Ошибки различаются на четыре порядка, поэтому без весов плохие источники задавят сигнал.
#
# ## 1) Ускорение барицентра и масса Галактики
#
# Орбиту Солнца считаем круговой:
#
# $$a = \frac{V^2}{R},\qquad \frac{GM}{R^2} = \frac{V^2}{R}\ \Rightarrow\ M = \frac{V^2 R}{G}.$$

# %%
V, R = 236 * u.km / u.s, 8 * u.kpc
acc = (V**2 / R).to(u.m / u.s**2)
M = (V**2 * R / G).to(u.kg)
print("a =", np.format_float_scientific(acc.value, 3), "м/с^2")
print("M =", np.format_float_scientific(M.value, 2), "кг =", np.format_float_scientific((M / M_sun).decompose().value, 2), "M_sun")

# %% [markdown]
# ## 2) Теоретическая амплитуда дрейфа
#
# Аберрационное смещение $\Delta\theta = \frac{v}{c}\sin\theta$, где $\theta$ — угол между
# направлением на источник и скоростью. Производная по времени при ускорении $a$ наибольшая для
# источников в $90^\circ$ от центра Галактики, это и есть амплитуда дрейфа:
#
# $$d = \frac{a}{c}.$$

# %%
d_theory = (acc / c * u.rad).to(u.uas / u.yr)
print("d_теор =", round(d_theory.value, 2), "мксд/год")

# %% [markdown]
# ## 3) Коэффициенты $d_1, d_2, d_3$
#
# 2. Каждый источник даёт два уравнения из условия, линейных по $(d_1, d_2, d_3)$. Все $2N$ уравнений
# записываем как $A\mathbf d = \mathbf y$. Взвешенный МНК — это обычный МНК, в котором каждую строку
# (и $A$, и $y$) разделили на её ошибку $\sigma$. Решаем `np.linalg.lstsq`.
#
# 3. Ошибки коэффициентов — из матрицы $C = (A_w^T A_w)^{-1}$. Она верна, если ошибки в файле
# правильные. У квазаров есть собственная структура и переменность, поэтому $\chi^2$ на степень
# свободы больше 1, и $C$ домножаем на $\chi^2_\nu$.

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
    print("d" + str(k + 1), "=", round(d[k], 2), "±", round(ed[k], 2), "мксд/год")

# %% [markdown]
# ## 4) Координаты центра Галактики
#
# 4. Из формул условия
#
# $$d = \sqrt{d_1^2 + d_2^2 + d_3^2},\qquad \alpha_0 = \operatorname{atan2}(d_2, d_1),\qquad
# \delta_0 = \arcsin\frac{d_3}{d}.$$
#
# 5. Ошибки — по обычной формуле переноса ошибок через частные производные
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

print("d       =", round(D, 2), "±", round(eD, 2), "мксд/год")
print("alpha_0 =", round(a0, 1), "±", round(ea0, 1), "°")
print("delta_0 =", round(d0, 1), "±", round(ed0, 1), "°")

# %% [markdown]
# Настоящий центр Галактики (Sgr A*) находится на $\alpha = 266.4^\circ$, $\delta = -28.9^\circ$,
# то есть в пределах найденной ошибки.
#
# ## 5) Сравнение с теорией

# %%
print("отношение d / d_теор =", round(D / d_theory.value, 2), ", разность", round((D - d_theory.value) / eD, 1), "sigma")

# %% [markdown]
# Амплитуда из РСДБ-данных согласуется с теоретической $a/c$ в пределах погрешности.
#
# ## 6) Поле собственных движений
#
# Сетка с шагом $10^\circ$, в каждой точке вектор $(\mu_{\alpha*}, \mu_\delta)$ по формулам
# из условия с найденными $d_1, d_2, d_3$.

# %%
ag, dg = np.meshgrid(np.arange(0, 360, 10), np.arange(-80, 81, 10))
ar, dr = np.radians(ag), np.radians(dg)
mua = -d1 * np.sin(ar) + d2 * np.cos(ar)
mud = -d1 * np.cos(ar) * np.sin(dr) - d2 * np.sin(ar) * np.sin(dr) + d3 * np.cos(dr)

plt.figure(figsize=(12, 6.5))
# arrow of 10 deg on the plot = 6 uas/yr
plt.quiver(ag, dg, mua, mud, angles="xy", scale_units="xy", scale=0.6, width=0.0025)
plt.title("масштаб стрелок: 10° = 6 мксд/год")
plt.plot(a0, d0, "r*", ms=16, label="найденный центр Галактики")
plt.xlim(365, -5)
plt.ylim(-90, 90)
plt.xlabel(r"$\alpha$, °")
plt.ylabel(r"$\delta$, °")
plt.legend(loc="lower left")
plt.show()

# %% [markdown]
# Стрелки сходятся к центру Галактики и расходятся из антицентра.
#
# ## Ответ
#
# | Величина | Значение |
# |---|---|
# | Ускорение барицентра $a = V^2/R$ | $2.26\cdot10^{-10}$ м/с² |
# | Масса Галактики внутри орбиты Солнца | $2.06\cdot10^{41}$ кг $= 1.04\cdot10^{11}\,M_\odot$ |
# | Теоретическая амплитуда дрейфа $a/c$ | 4.9 мксд/год |
# | $d_1, d_2, d_3$ | $-0.29 \pm 0.62$, $-5.13 \pm 0.61$, $-2.56 \pm 0.73$ мксд/год |
# | Амплитуда $d$ из данных | $5.74 \pm 0.63$ мксд/год |
# | Центр Галактики | $\alpha_0 = 266.8^\circ \pm 6.9^\circ$, $\delta_0 = -26.5^\circ \pm 7.1^\circ$ |
# | Сравнение с теорией | $d/d_{\text{теор}} = 1.17$, расхождение 1.3σ |
#
# Ошибки коэффициентов — из взвешенного МНК, увеличенные в $\sqrt{\chi^2_\nu}$ раз.
