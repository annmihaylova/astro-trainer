# %% [markdown]
# # Q23S3 · D2. Утро 1 января
#
# [Условие (PDF)](https://astroedu.ru/assets/problems/hq/2023/Q23S3D.pdf) · данные: `engauge.txt`
#
# Горизонтальный датчик площадью 10 см² на планете у звезды F5 V накапливает энергию излучения звезды
# за местные сутки. Даны время (земные сутки) и эта энергия (кДж). Найти наклон экватора планеты
# к орбите и широту места посадки, оценить среднюю температуру.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.optimize import curve_fit
import astropy.units as u
import astropy.constants as c

DATA = ""  # folder with the task files

# %%
df = pd.read_csv(DATA + "engauge.txt", sep=r"\s+", names=["t", "E"])
t, E = df["t"].values, df["E"].values
print(len(df), "точек за", round(t.max() - t.min()), "сут")

# %% [markdown]
# ## a) Наклон экватора и широта
#
# Мощность на горизонтальную площадку пропорциональна
# $\sin h = \sin\varphi\sin\delta + \cos\varphi\cos\delta\cos H$, где $\varphi$ — широта, $\delta$ — склонение
# звезды, $H$ — часовой угол. Интегрируем по $H$ от восхода до захода
# ($\cos H_0 = -\operatorname{tg}\varphi \operatorname{tg}\delta$) и получаем энергию за сутки:
#
# $$E = C\left(H_0 \sin\varphi\sin\delta + \cos\varphi\cos\delta\sin H_0\right).$$
#
# Орбиту считаем круговой, тогда $\sin\delta = \sin\varepsilon \sin\left(2\pi (t - t_0)/P\right)$,
# где $\varepsilon$ — наклон экватора к орбите, $P$ — год планеты. Масштаб $C$ неизвестен,
# но отношение энергий летом и зимой от него не зависит, оно и задаёт $\varphi$ и $\varepsilon$.

# %%
def model(t, C, phi, eps, P, t0):
    phi, eps = np.radians(phi), np.radians(eps)
    dec = np.arcsin(np.sin(eps) * np.sin(2 * np.pi * (t - t0) / P))
    # clip handles polar day and polar night
    H0 = np.arccos(np.clip(-np.tan(phi) * np.tan(dec), -1, 1))
    return C * (H0 * np.sin(phi) * np.sin(dec) + np.cos(phi) * np.cos(dec) * np.sin(H0))

# %% [markdown]
# Несколько точек лежат резко ниже остальных. Это пасмурные (пыльные) дни, облака могут только
# уменьшить энергию. После первой подгонки выбрасываем точки, которые ниже модели больше чем на 50 кДж
# (у остальных отклонения меньше 30 кДж), и подгоняем заново.

# %%
popt, _ = curve_fit(model, t, E, p0=[600, 40, 25, 580, -70])
ok = E - model(t, *popt) > -50
popt, pcov = curve_fit(model, t[ok], E[ok], p0=popt)
C, phi, eps, P, t0 = popt
dphi, deps, dP = np.sqrt(np.diag(pcov))[1:4]

tt = np.linspace(t.min(), t.max(), 500)
plt.figure(figsize=(8, 4))
plt.plot(t[ok], E[ok], "o", ms=4, label="данные")
plt.plot(t[~ok], E[~ok], "x", c="gray", label="пасмурные дни")
plt.plot(tt, model(tt, *popt), "r", label="модель")
plt.xlabel("$t$, земные сутки")
plt.ylabel("$E$ за сутки, кДж")
plt.legend()
plt.show()
print("выброшено", (~ok).sum(), "точек")
print("eps =", round(eps, 1), "±", round(deps, 1), "°, |phi| =", round(abs(phi), 1), "±", round(dphi, 1), "°")
print("P =", round(P), "±", round(dP), "земных суток")

# %% [markdown]
# Северное и южное полушарие по этим данным не различить, поэтому широта дана по модулю.
#
# ## b) Средняя температура
#
# Параметры звезды F5 V берём из таблиц: $T_{эфф} \approx 6500$ К, $R \approx 1.4\,R_\odot$,
# $\mathfrak{M} \approx 1.35\,\mathfrak{M}_\odot$. Светимость в солнечных единицах $L = R^2 (T/T_\odot)^4$.
# Радиус орбиты находим по третьему закону Кеплера, $a^3 = \mathfrak{M} P^2$ (а. е., годы, массы Солнца).
#
# Альбедо берём земное, $A = 0.3$. Равновесная температура быстро вращающейся планеты
#
# $$T = \left(\frac{L (1 - A)}{16 \pi \sigma a^2}\right)^{1/4}.$$
#
# Табличная светимость известна примерно с точностью 20 %, а $T \propto L^{1/4}$,
# поэтому ошибка температуры около 5 %.

# %%
L = 1.4**2 * (6500 / 5772) ** 4 * u.L_sun
a = (1.35 * (P * u.day).to(u.year).value ** 2) ** (1 / 3) * u.au
T = (L * (1 - 0.3) / (16 * np.pi * c.sigma_sb * a**2)) ** 0.25
S = L / (4 * np.pi * a**2)
print("L =", round(L.value, 2), "L_sun, a =", round(a.value, 2), "а. е.")
print("поток в", round((S / (1361 * u.W / u.m**2)).decompose().value, 1), "раза больше земного")
print("T =", round(T.to(u.K).value), "±", round(0.05 * T.to(u.K).value), "К")

# %% [markdown]
# Средняя температура около 280 К ($\approx +5\,°$C) без парникового эффекта. Для Земли такая же оценка
# даёт 255 К. Вода на поверхности может быть жидкой, планета в зоне обитаемости, ближе к внутреннему
# краю. Большой наклон оси даёт резкие сезоны, у F-звезды более жёсткое УФ-излучение, но жизнь это не исключает. Искать стоит.
#
# ## Ответ
#
# | Величина | Значение |
# |---|---|
# | Наклон экватора к орбите $\varepsilon$ | $30.3 \pm 1.4°$ |
# | Широта посадки $\lvert\varphi\rvert$ | $45.2 \pm 1.4°$ |
# | Год планеты $P$ | $567 \pm 2$ земных суток |
# | Радиус орбиты $a$ | 1.48 а. е. |
# | Средняя (равновесная) температура | $279 \pm 14$ К при $A = 0.3$ |
# | Искать ли жизнь | да |
