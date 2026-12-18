# %% [markdown]
# # Q23S3 · D1. Большая чистка
#
# [Условие (PDF)](https://astroedu.ru/assets/problems/hq/2023/Q23S3D.pdf) · данные: `tab_galaxies.dat`
#
# Дана часть каталога галактик Wang et al. (2016): размер и масса HI-диска, расстояние,
# $M_B$, оптический размер $D_{25}$ и др. Нужно найти зависимость «размер HI — масса HI»,
# корреляцию $M_B$ с $\lg D_{25}$ и посмотреть, связана ли $M_B$ с расстоянием.
# Название намекает, что таблицу сначала придётся почистить.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.optimize import curve_fit

DATA = ""  # folder with the task files

# %% [markdown]
# 1. Прочитаем данные. Пропуски в файле обозначены дефисом.

# %%
cols = ["DHI", "lgM", "d", "PA", "ba", "MB", "D25"]
raw = pd.read_csv(DATA + "tab_galaxies.dat", sep=r"\s+", comment="!", names=cols, na_values="-")
print(len(raw), "строк, M_B от", raw["MB"].min(), "до", raw["MB"].max())

# %% [markdown]
# 2. Почистим таблицу. Часть строк повторяется целиком, их выбрасываем. У трёх галактик
#    $M_B \approx -127$: таких галактик не бывает, это испорченные записи, считаем их пропусками.
#    В каждом пункте дальше берём только строки, где нужные столбцы заполнены.

# %%
df = raw.drop_duplicates().copy()
df.loc[df["MB"] < -30, "MB"] = np.nan
print("повторов:", len(raw) - len(df), ", осталось", len(df), "галактик")

# %% [markdown]
# ## a) $\lg D_{HI}$ против $\lg \mathfrak{M}_{HI}$
#
# 1. Подгоним прямую $\lg D_{HI} = k \lg\mathfrak{M}_{HI} + b$ методом наименьших квадратов,
#    ошибки из подгонки.

# %%
x, y = df["lgM"].values, np.log10(df["DHI"].values)

def line(x, k, b):
    return k * x + b

popt, pcov = curve_fit(line, x, y)
k, b = popt
dk, db = np.sqrt(np.diag(pcov))

xx = np.linspace(x.min(), x.max(), 2)
plt.figure(figsize=(8, 4))
plt.scatter(x, y, s=8)
plt.plot(xx, line(xx, k, b), "r")
plt.xlabel(r"$\lg(\mathfrak{M}_{HI}/\mathfrak{M}_\odot)$")
plt.ylabel(r"$\lg(D_{HI}$/кпк$)$")
plt.show()
print("k =", round(k, 3), "±", round(dk, 3), ", b =", round(b, 2), "±", round(db, 2),
      ", разброс", round(np.std(y - line(x, k, b)), 2), "dex")

# %% [markdown]
# Зависимость очень тесная, наклон близок к $1/2$: $D_{HI} \propto \mathfrak{M}_{HI}^{1/2}$,
# то есть средняя поверхностная плотность HI у всех галактик почти одинаковая.
#
# ## b) Корреляция $M_B$ и $\lg D_{25}$
#
# 1. Коэффициент Пирсона через `np.corrcoef`, погрешность оценим как $\sigma_r \approx (1-r^2)/\sqrt{N-1}$.

# %%
g = df.dropna(subset=["MB", "D25"])
N = len(g)
r = np.corrcoef(g["MB"], np.log10(g["D25"]))[0, 1]
print("N =", N, ", r =", round(r, 3), "±", round((1 - r**2) / np.sqrt(N - 1), 3))

# %% [markdown]
# Сильная корреляция: чем ярче галактика, тем она больше. Знак «минус» только потому,
# что звёздная величина меньше у ярких объектов.
#
# ## c) Расстояние и $M_B$
#
# 1. Посчитаем корреляцию и построим график. На него же нанесём линии постоянной видимой
#    величины $M_B = m - 5\lg d - 25$ ($d$ в Мпк).

# %%
g = df.dropna(subset=["MB"])
d, M = g["d"].values, g["MB"].values
N = len(g)
r = np.corrcoef(d, M)[0, 1]

dd = np.logspace(np.log10(d.min()), np.log10(d.max()), 100)
plt.figure(figsize=(8, 4))
plt.scatter(d, M, s=8, label="галактики")
plt.plot(dd, 14 - 5 * np.log10(dd) - 25, "r:", label="$m_B = 14$")
plt.plot(dd, 16 - 5 * np.log10(dd) - 25, "r--", label="$m_B = 16$")
plt.xscale("log")
plt.gca().invert_yaxis()
plt.xlabel("$d$, Мпк")
plt.ylabel("$M_B$")
plt.legend()
plt.show()
print("N =", N, ", r =", round(r, 2), "±", round((1 - r**2) / np.sqrt(N - 1), 2))
print("самые частые расстояния:", g["d"].value_counts().head(2).to_dict())

# %% [markdown]
# Корреляция есть: далёкие галактики в среднем ярче. Но физической связи здесь нет, это
# селекция (смещение Малмквиста). В каталог попадают галактики не слабее какой-то видимой
# величины, поэтому издалека видны только яркие. Граница облака точек снизу (по светимости)
# идёт параллельно линиям постоянной видимой величины.
#
# Вторая особенность — вертикальные «столбики» на 16.5 и 18.6 Мпк: десятки галактик на одном
# расстоянии. Это члены скоплений (в Деве и в Большой Медведице), им всем приписано расстояние
# скопления. При одном $d$ разброс $M_B$ в столбике огромный.
#
# ## Ответ
#
# Чистка: убраны 8 повторных строк, три значения $M_B \approx -127$ считаются пропусками.
#
# | Пункт | Результат |
# |---|---|
# | a) | $\lg(D_{HI}/\text{кпк}) = (0.506 \pm 0.004)\,\lg(\mathfrak{M}_{HI}/\mathfrak{M}_\odot) - (3.29 \pm 0.03)$, разброс 0.07 dex |
# | b) | $r(M_B, \lg D_{25}) = -0.854 \pm 0.014$ ($N = 377$) |
# | c) | $r(d, M_B) = -0.62 \pm 0.03$ ($N = 379$); связь не физическая: селекция по видимой величине (Малмквист) и скопления на 16.5 и 18.6 Мпк |
#
# Погрешности в a) из подгонки, в b) и c) — оценка $\sigma_r \approx (1-r^2)/\sqrt{N-1}$.
