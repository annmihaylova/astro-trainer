# %% [markdown]
# # Q23S3 · D2. Утро 1 января
#
# [Условие (PDF)](https://astroedu.ru/assets/problems/hq/2023/Q23S3D.pdf) · данные: `engauge.txt`
#
# Аппарат сел на планету у звезды F5 V. Горизонтальный датчик площадью 10 см² за каждые местные
# сутки накапливает энергию излучения звезды; в файле время (земные сутки) и энергия за сутки (кДж).
# По годовому ходу этой энергии нужно найти наклон экватора планеты к орбите и широту места
# посадки, а потом оценить среднюю температуру планеты.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.optimize import curve_fit
import astropy.units as u
import astropy.constants as c

DATA = ""  # folder with the task files

# %% [markdown]
# 1. Прочитаем данные.

# %%
df = pd.read_csv(DATA + "engauge.txt", sep=r"\s+", names=["t", "E"])
t, E = df["t"].values, df["E"].values
print(len(df), "точек за", round(t.max() - t.min()), "сут")

# %% [markdown]
# ## a) Наклон экватора и широта
#
# 1. Модель. Мощность на горизонтальную площадку пропорциональна $\sin h$, где
#    $\sin h = \sin\varphi\sin\delta + \cos\varphi\cos\delta\cos H$ ($\varphi$ — широта, $\delta$ — склонение
#    звезды, $H$ — часовой угол). Интеграл по $H$ от восхода до захода
#    ($\cos H_0 = -\operatorname{tg}\varphi \operatorname{tg}\delta$) даёт энергию за сутки
#
# $$E = C\left(H_0 \sin\varphi\sin\delta + \cos\varphi\cos\delta\sin H_0\right).$$
#
#    Орбиту считаем круговой, тогда $\sin\delta = \sin\varepsilon \sin\left(2\pi (t - t_0)/P\right)$,
#    где $\varepsilon$ — наклон экватора к орбите, $P$ — год планеты. Масштаб $C$ неизвестен,
#    но отношение энергий летом и зимой от него не зависит и задаёт $\varphi$ и $\varepsilon$.

# %%
def model(t, C, phi, eps, P, t0):
    phi, eps = np.radians(phi), np.radians(eps)
    dec = np.arcsin(np.sin(eps) * np.sin(2 * np.pi * (t - t0) / P))
    # clip handles polar day and polar night
    H0 = np.arccos(np.clip(-np.tan(phi) * np.tan(dec), -1, 1))
    return C * (H0 * np.sin(phi) * np.sin(dec) + np.cos(phi) * np.cos(dec) * np.sin(H0))

# %% [markdown]
# 2. Подгоним модель ко всем точкам. Несколько точек резко проваливаются вниз — это пасмурные
#    (пыльные) дни: облака могут только уменьшить энергию. Выбросим точки, которые ниже модели
#    больше чем на 50 кДж (у остальных отклонения меньше 30 кДж), и подгоним заново.
#    Ошибки из подгонки.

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
# Модель хорошо ложится на «ясные» точки. По этим данным северное и южное полушарие
# не различить, поэтому широта дана по модулю.
#
# ## b) Средняя температура
#
# 1. Параметры звезды F5 V берём из таблиц: $T_{эфф} \approx 6500$ К, $R \approx 1.4\,R_\odot$,
#    $\mathfrak{M} \approx 1.35\,\mathfrak{M}_\odot$. Светимость $L = R^2 (T/T_\odot)^4$ (в солнечных единицах).
# 2. Радиус орбиты по третьему закону Кеплера: $a^3 = \mathfrak{M} P^2$ (а. е., годы, массы Солнца).
# 3. Равновесная температура быстро вращающейся планеты с альбедо $A$ (берём земное, 0.3):
#
# $$T = \left(\frac{L (1 - A)}{16 \pi \sigma a^2}\right)^{1/4}.$$
#
#    Табличная светимость F5 V известна примерно с точностью 20 %, $T \propto L^{1/4}$,
#    так что ошибка температуры около 5 %.

# %%
L = 1.4**2 * (6500 / 5772) ** 4 * u.L_sun
a = (1.35 * (P * u.day).to(u.year).value ** 2) ** (1 / 3) * u.au
T = (L * (1 - 0.3) / (16 * np.pi * c.sigma_sb * a**2)) ** 0.25
S = L / (4 * np.pi * a**2)
print("L =", round(L.value, 2), "L_sun, a =", round(a.value, 2), "а. е.")
print("поток в", round((S / (1361 * u.W / u.m**2)).decompose().value, 1), "раза больше земного")
print("T =", round(T.to(u.K).value), "±", round(0.05 * T.to(u.K).value), "К")

# %% [markdown]
# Средняя температура около 280 К ($\approx +5\,°$C) без парникового эффекта — почти как у Земли
# (у Земли такая же оценка даёт 255 К). Вода на поверхности может быть жидкой, планета в зоне
# обитаемости, хотя ближе к её внутреннему краю. Смущают большой наклон оси (резкие сезоны)
# и более жёсткое УФ-излучение F-звезды, но ничего, что исключало бы жизнь, нет: искать стоит.
#
# ## Ответ
#
# | Величина | Значение |
# |---|---|
# | Наклон экватора к орбите $\varepsilon$ | $30.3 \pm 1.4°$ |
# | Широта посадки $\lvert\varphi\rvert$ | $45.2 \pm 1.4°$ |
# | Год планеты $P$ | $567 \pm 2$ земных суток |
# | Радиус орбиты $a$ | 1.48 а. е. |
# | Средняя (равновесная) температура | $279 \pm 14$ К при $A = 0.3$; жизнь искать стоит |
