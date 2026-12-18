# %% [markdown]
# # Q23S1 · D11. Одиннадцатый круг Оушена
#
# [Условие (PDF)](https://astroedu.ru/assets/problems/hq/2023/Q23S1D.pdf) · данные: `delSct.dat`
#
# Для переменных типа δ Sct в затменных двойных даны две оценки эффективной температуры:
# по TESS и по GAIA. Нужно найти коэффициент корреляции между ними и его значимость
# для всей выборки и для двух диапазонов температур, а в диапазоне 6000–9000 K провести
# прямую TeffGAIA = k · TeffTESS.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy import stats
from scipy.optimize import curve_fit

DATA = ""  # folder with the task files

# %% [markdown]
# 1. Прочитаем данные.

# %%
df = pd.read_csv(DATA + "delSct.dat", sep=r"\s+")
x, y = df["TeffTESS"].values, df["TeffGAIA"].values
print(len(df), "звёзд, самая холодная: TeffTESS =", x.min(), "K, TeffGAIA =", y.min(), "K")

# %% [markdown]
# Звёзд холоднее 6000 K нет ни по одной из оценок, так что в диапазоне «до 6000 K» выборка пуста
# и корреляцию там посчитать нельзя.
#
# ## a) Корреляция и её значимость
#
# 1. Коэффициент корреляции $r$ считаем по формуле из условия (её же считает `np.corrcoef`).
#    В диапазон 6000–9000 K берём звёзды, у которых в нём обе температуры.
# 2. Значимость: $t = r\sqrt{(N-2)/(1-r^2)}$, вероятность получить такое $|r|$ случайно
#    $P = 1 - S_{N-2}(t)$. Интеграл Стьюдента $S$ берём из `scipy.stats.t`.

# %%
mid = (x >= 6000) & (x <= 9000) & (y >= 6000) & (y <= 9000)
for name, m in [("вся выборка", np.ones(len(x), bool)), ("6000–9000 K", mid)]:
    N = m.sum()
    r = np.corrcoef(x[m], y[m])[0, 1]
    t = r * np.sqrt((N - 2) / (1 - r**2))
    P = 2 * stats.t.sf(t, N - 2)
    print(name, ": N =", N, ", r =", round(r, 3), ", t =", round(t, 2), ", P =", np.format_float_scientific(P, 1))

# %% [markdown]
# По таблице из условия уровню 99.9 % соответствует $t \approx 3.4$. У нас $t = 6.5$ и $11.8$,
# так что обе корреляции значимы. Для всей выборки она умеренная ($r = 0.46$): её портят звёзды,
# у которых GAIA даёт 9000–11000 K. В диапазоне 6000–9000 K корреляция сильная ($r = 0.72$).
#
# ## b) Прямая TeffGAIA = k · TeffTESS
#
# 1. Подгоняем прямую через начало координат к звёздам из диапазона 6000–9000 K,
#    ошибка $k$ из подгонки.

# %%
def line(x, k):
    return k * x

popt, pcov = curve_fit(line, x[mid], y[mid])
k, dk = popt[0], np.sqrt(pcov[0, 0])

xx = np.linspace(6000, 9000, 10)
plt.figure(figsize=(6, 6))
plt.scatter(x[~mid], y[~mid], s=12, c="gray", label="вне диапазона")
plt.scatter(x[mid], y[mid], s=12, label="6000–9000 K")
plt.plot(xx, k * xx, "r", label="подгонка")
plt.xlabel("TeffTESS, K")
plt.ylabel("TeffGAIA, K")
plt.legend()
plt.show()
print("k =", round(k, 3), "±", round(dk, 3))

# %% [markdown]
# Наклон чуть больше единицы: в среднем GAIA даёт температуру примерно на 1.5 % выше, чем TESS.
#
# ## Ответ
#
# | Выборка | N | r | t | P |
# |---|---|---|---|---|
# | вся | 162 | 0.455 | 6.47 | $1.2\cdot10^{-9}$, значима |
# | до 6000 K | 0 | — | — | звёзд нет |
# | 6000–9000 K | 129 | 0.723 | 11.81 | $3.5\cdot10^{-22}$, значима |
#
# Прямая в диапазоне 6000–9000 K: $k = 1.015 \pm 0.004$ (ошибка из подгонки).
