# %% [markdown]
# # Q24S3 · D3. Утро субботы
#
# [Условие (PDF)](https://astroedu.ru/assets/problems/hq/2024/Q24S3D.pdf) · данные: `loststick.dat`
#
# Даны положения конца тени $(X, Y)$ вертикальной цилиндрической палки за день, в метрах от её основания,
# без моментов времени. Найти широту, возможную дату, длину и толщину палки.

# %%
import warnings
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.optimize import differential_evolution

warnings.simplefilter("ignore", np.exceptions.RankWarning)
DATA = ""  # folder with the task files

# %%
x, y = np.loadtxt(DATA + "loststick.dat").T
S = np.hypot(x, y)

plt.figure(figsize=(7, 7))
plt.plot(x, y, "o", ms=4, label="конец тени")
plt.plot(0, 0, "r^", ms=10, label="палка")
plt.gca().set_aspect("equal")
plt.xlabel("$X$, м")
plt.ylabel("$Y$, м")
plt.legend()
plt.show()
print("первые точки S:", S[:5].round(2), " последние:", S[-5:].round(2))

# %% [markdown]
# ## Толщина палки
#
# Край тени задаёт верхний край Солнца, поэтому тень палки длиной $L$ имеет длину $S = L/\tan(h_\odot + \rho_\odot)$.
# Но с большого расстояния $S$ палка диаметром $D$ видна под углом $D/S$, меньшим диаметра Солнца $2\rho_\odot \approx 32'$,
# и не закрывает его целиком. Поэтому полная тень не длиннее
#
# $$S_\text{max} = \frac{D}{2\tan\rho_\odot}.$$
#
# Первые три и последние четыре точки лежат почти на одном расстоянии, это и есть $S_\text{max}$.

# %%
rho = np.radians(32 / 60 / 2)  # angular radius of the Sun
S_max = np.mean(np.r_[S[:3], S[-4:]])
D = 2 * S_max * np.tan(rho)
print("S_max =", round(S_max, 2), "м,  D =", round(D * 100, 1), "см")

# %% [markdown]
# ## Широта, склонение Солнца и длина палки
#
# Остальные точки ($S < 3.2$ м) описывают ход Солнца. Параметры модели: склонение Солнца $\delta$,
# широта $\varphi$, длина палки $L$ и поворот $A_0$ осей $XY$ относительно меридиана.
# Высота и азимут Солнца при часовом угле $t$:
#
# $$\sin h = \sin\varphi\sin\delta + \cos\varphi\cos\delta\cos t,$$
# $$\sin A = \frac{\cos\delta\sin t}{\cos h},\qquad \cos A = \frac{-\cos\varphi\sin\delta + \sin\varphi\cos\delta\cos t}{\cos h}.$$
#
# Тень длиной $S = L/\tan(h + 2\rho_\odot)$ лежит в направлении $A + A_0$ (поправка к высоте $32'$).
#
# Моментов времени нет, поэтому сравниваем форму кривых. Минимизируем расстояние между коэффициентами
# полиномов 5-й степени $Y(X)$ для данных и для модели. Дифференциальная эволюция может застрять
# в локальном минимуме, поэтому запускаем её несколько раз и берём лучший результат.

# %%
X, Y = x[S < 3.2], y[S < 3.2]
coef = np.polyfit(X, Y, 5)
t = np.linspace(-np.pi, np.pi, 100)

def trace(dec, phi, A0, L):
    # model shadow tip positions over the day
    h = np.arcsin(np.sin(phi) * np.sin(dec) + np.cos(phi) * np.cos(dec) * np.cos(t))
    A = np.arctan2(np.cos(dec) * np.sin(t), -np.cos(phi) * np.sin(dec) + np.sin(phi) * np.cos(dec) * np.cos(t))
    s = L / np.tan(h + 2 * rho)
    m = (h > 0) & (s < S_max)
    return s[m] * np.cos(A[m] + A0), s[m] * np.sin(A[m] + A0)

def cost(p):
    tx, ty = trace(*p)
    if len(tx) < 6:
        return np.inf
    return np.linalg.norm(coef - np.polyfit(tx, ty, 5))

eps = np.radians(23.5)
bounds = [(-eps, eps), (-np.pi / 2, np.pi / 2), (0, np.pi / 2), (0.5, 1.5)]
res = min((differential_evolution(cost, bounds, seed=s) for s in range(4)), key=lambda r: r.fun)
dec, phi, A0, L = res.x
print("δ =", round(np.degrees(dec), 1), "°,  φ =", round(np.degrees(phi), 1), "°,  L =", round(L, 2), "м")

tx, ty = trace(*res.x)
plt.figure(figsize=(7, 7))
plt.plot(X, Y, "o", ms=4, label="данные")
plt.plot(tx, ty, "r-", lw=3, alpha=0.5, label="модель")
plt.plot(0, 0, "k^", ms=10)
plt.gca().set_aspect("equal")
plt.xlabel("$X$, м")
plt.ylabel("$Y$, м")
plt.legend()
plt.show()

# %% [markdown]
# По одной кривой нельзя отличить северное полушарие от южного: та же кривая получается
# на $43.9°$ ю. ш. при $\delta = -21.5°$ (лето Южного полушария).
#
# ## Дата
#
# Склонение Солнца приближённо меняется по синусоиде с нулём в весеннее равноденствие
# (20 марта, 79-й день года):
#
# $$\delta(N) = 23.5° \sin\left(\frac{N - 79}{365.25}\cdot 360°\right).$$
#
# Отсюда $\Delta N = \frac{365.25}{360°}\arcsin(|\delta|/23.5°)$. При $\delta > 0$ это дни
# $79 + \Delta N$ и $79 + 182.6 - \Delta N$, при $\delta < 0$ — $79 + 182.6 + \Delta N$ и $79 + 365.25 - \Delta N$.

# %%
dN = 365.25 / 360 * np.degrees(np.arcsin(abs(dec) / eps))
for name, N in [("δ > 0", 79 + dN), ("δ > 0", 79 + 182.6 - dN), ("δ < 0", 79 + 182.6 + dN), ("δ < 0", 79 + 365.25 - dN)]:
    date = pd.Timestamp("2023-01-01") + pd.Timedelta(days=round(N) - 1)
    print(name, ":", date.strftime("%d.%m"))

# %% [markdown]
# Синусоида — это приближение, поэтому даты известны с точностью до нескольких дней.
#
# ## Ответ
#
# | Величина | Значение |
# |---|---|
# | Широта и дата, северное полушарие | $43.9°$ с. ш., 26 мая или 13 июля (± несколько дней) |
# | Широта и дата, южное полушарие | $43.9°$ ю. ш., 25 ноября или 12 января (± несколько дней) |
# | Склонение Солнца | $\pm 21.5°$ |
# | Длина палки | $L \approx 1.1$ м |
# | Диаметр палки | $D \approx 3$ см |
