# %% [markdown]
# # Q23S1 · D12. Чёрный юмор
#
# [Условие (PDF)](https://astroedu.ru/assets/problems/hq/2023/Q23S1D.pdf) · данные: `zT.dat`
#
# Дана температура реликтового излучения $T$ с ошибкой $\sigma$ на разных красных смещениях $z$.
# Нужно подобрать параметры $m$ и $\Omega_m$ модели Gelo et al. (2022) по тепловой карте суммы
# квадратов невязок $S^2$ и сравнить эту модель с простой $T = T_0(1+z)$.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"

DATA = ""  # folder with the task files

# %% [markdown]
# 1. Прочитаем данные.

# %%
df = pd.read_csv(DATA + "zT.dat", sep=r"\s+", comment="!", names=["z", "T", "sigma"])
z, T, s = df["z"].values, df["T"].values, df["sigma"].values
print(len(df), "точек, z от", z.min(), "до", z.max())

# %% [markdown]
# ## a) Тепловая карта $S^2(m, \Omega_m)$
#
# 1. Запишем модель из условия ($w_r = 1/3$, $T_0 = 2.7255$ K) и взвешенную сумму квадратов невязок
#
# $$S^2 = \sum_i \frac{\left(T_i - f(z_i)\right)^2}{\sigma_i^2}.$$

# %%
T0, wr = 2.7255, 1 / 3

def model(z, m, Om):
    return T0 * (1 + z) ** (3 * wr) * (((m - 3 * Om) + m * (Om - 1) * (1 + z) ** (m - 3))
                                     / ((m - 3) * Om)) ** wr

def S2(m, Om):
    return np.sum(((T - model(z, m, Om)) / s) ** 2)

# %% [markdown]
# 2. Посчитаем $S^2$ на сетке с шагом 0.01, найдём наименьшее значение и нарисуем карту.
#    Цвет в логарифмической шкале, иначе долину минимума не видно.

# %%
mg = np.round(np.arange(0.03, 0.405, 0.01), 2)
Og = np.round(np.arange(0.20, 0.405, 0.01), 2)
grid = np.array([[S2(m, Om) for m in mg] for Om in Og])
i, j = np.unravel_index(grid.argmin(), grid.shape)
m_best, Om_best = mg[j], Og[i]

plt.figure(figsize=(8, 5))
plt.imshow(np.log10(grid), origin="lower", aspect="auto", cmap="viridis_r",
           extent=[mg[0] - 0.005, mg[-1] + 0.005, Og[0] - 0.005, Og[-1] + 0.005])
plt.colorbar(label="$\\lg S^2$")
plt.plot(m_best, Om_best, "r*", ms=14)
plt.xlabel("$m$")
plt.ylabel("$\\Omega_m$")
plt.show()
print("минимум: m =", m_best, ", Omega_m =", Om_best, ", S2 =", round(grid[i, j], 3))

# %% [markdown]
# 3. Минимум лежит на краю сетки ($m = 0.03$), вдоль левого края тянется пологая долина.
#    Посмотрим, что за краем: при $m = 0.01$ переберём $\Omega_m$ от 0.01 до 1 с мелким шагом.

# %%
Om_fine = np.arange(0.01, 1, 0.001)
print("на сетке S2 =", round(grid[i, j], 4), ", при m = 0.01 S2 =", round(min(S2(0.01, Om) for Om in Om_fine), 4))

# %% [markdown]
# За краем сетки $S^2$ ещё немного меньше, так что найденная точка — не глобальный минимум.
# Но разница лишь в четвёртом знаке: $S^2$ вдоль долины почти постоянна. Данные определяют только
# положение долины (одну комбинацию $m$ и $\Omega_m$), а сами параметры по отдельности не определяются.
#
# ## b) $T(z)$ и простая модель
#
# 1. Для $T = T_0(1+z)$ свободных параметров нет, $S^2$ считается сразу. Нарисуем обе модели.

# %%
S2_simple = np.sum(((T - T0 * (1 + z)) / s) ** 2)

zz = np.linspace(0, 3.4, 300)
plt.figure(figsize=(8, 4))
plt.errorbar(z, T, s, fmt="o", ms=3, capsize=2, label="данные")
plt.plot(zz, T0 * (1 + zz), "k--", label="$T_0(1+z)$")
plt.plot(zz, model(zz, m_best, Om_best), "r", label="модель Gelo")
plt.xlabel("$z$")
plt.ylabel("$T$, K")
plt.legend()
plt.show()
print("S2 простой модели =", round(S2_simple, 2), ", модели Gelo =", round(grid[i, j], 2))

# %% [markdown]
# Кривые почти совпадают. Модель Gelo уменьшает $S^2$ примерно на 1 ценой двух лишних
# параметров, а лишний параметр и сам по себе в среднем уменьшает $S^2$ на 1. Так что данные
# не требуют отклонения от $T_0(1+z)$.
#
# ## Ответ
#
# | Величина | Значение |
# |---|---|
# | Минимум на сетке | $m = 0.03$, $\Omega_m = 0.29$, $S^2 = 22.09$ |
# | Глобальный ли минимум | нет: он на краю сетки, за краем $S^2$ ещё чуть меньше; минимум вытянут в долину |
# | $S^2$ простой модели $T_0(1+z)$ | 23.26 |
