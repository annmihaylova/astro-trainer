# %% [markdown]
# # Q23S3 · D1. Большая чистка
#
# [Условие (PDF)](https://astroedu.ru/assets/problems/hq/2023/Q23S3D.pdf) · данные: `tab_galaxies.dat`
#
# Дана часть каталога галактик Wang et al. (2016): диаметр и масса диска HI, расстояние, $M_B$,
# оптический диаметр $D_{25}$ и другие столбцы. Найти зависимость размера диска HI от массы HI,
# корреляцию $M_B$ с $\lg D_{25}$ и проверить, связана ли $M_B$ с расстоянием.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.optimize import curve_fit

DATA = ""  # folder with the task files

# %%
cols = ["DHI", "lgM", "d", "PA", "ba", "MB", "D25"]
raw = pd.read_csv(DATA + "tab_galaxies.dat", sep=r"\s+", comment="!", names=cols, na_values="-")
print(len(raw), "строк, M_B от", raw["MB"].min(), "до", raw["MB"].max())

# %% [markdown]
# ## Чистка таблицы
#
# Полные повторы строк выбрасываем. У трёх галактик $M_B \approx -127$. Таких ярких галактик не бывает,
# считаем эти значения пропусками. В каждом пункте берём строки, где нужные столбцы заполнены.

# %%
df = raw.drop_duplicates().copy()
df.loc[df["MB"] < -30, "MB"] = np.nan
print("повторов:", len(raw) - len(df), ", осталось", len(df), "галактик")

# %% [markdown]
# ## a) $\lg D_{HI}$ против $\lg \mathfrak{M}_{HI}$
#
# Методом наименьших квадратов подгоняем прямую $\lg D_{HI} = k \lg\mathfrak{M}_{HI} + b$.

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
# Наклон близок к $1/2$, $D_{HI} \propto \mathfrak{M}_{HI}^{1/2}$. Средняя поверхностная плотность HI
# у всех галактик почти одинаковая.
#
# ## b) Корреляция $M_B$ и $\lg D_{25}$
#
# Погрешность коэффициента корреляции здесь и в пункте c) оцениваем как $\sigma_r \approx (1-r^2)/\sqrt{N-1}$.

# %%
g = df.dropna(subset=["MB", "D25"])
N = len(g)
r = np.corrcoef(g["MB"], np.log10(g["D25"]))[0, 1]
print("N =", N, ", r =", round(r, 3), "±", round((1 - r**2) / np.sqrt(N - 1), 3))

# %% [markdown]
# Корреляция сильная: чем ярче галактика, тем она больше. Минус из-за того, что у ярких объектов звёздная величина меньше.
#
# ## c) Расстояние и $M_B$
#
# На график наносим линии постоянной видимой величины $M_B = m - 5\lg d - 25$ ($d$ в Мпк).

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
# Корреляция есть, далёкие галактики в среднем ярче. Это эффект селекции (смещение Малмквиста):
# в каталог попадают галактики не слабее некоторой видимой величины, поэтому издалека
# видны только яркие. Нижняя граница облака точек идёт параллельно линиям постоянной видимой величины.
#
# Вторая особенность — вертикальные столбики из десятков галактик на 16.5 и 18.6 Мпк. Это члены скоплений
# в Деве и в Большой Медведице, им всем приписано расстояние скопления. Разброс $M_B$ в столбике огромный.
#
# ## Ответ
#
# При чистке убраны 8 повторных строк, три значения $M_B \approx -127$ считаются пропусками.
#
# | Пункт | Результат |
# |---|---|
# | a) | $\lg(D_{HI}/\text{кпк}) = (0.506 \pm 0.004)\,\lg(\mathfrak{M}_{HI}/\mathfrak{M}_\odot) - (3.29 \pm 0.03)$, разброс 0.07 dex |
# | b) | $r(M_B, \lg D_{25}) = -0.854 \pm 0.014$ ($N = 377$) |
# | c) | $r(d, M_B) = -0.62 \pm 0.03$ ($N = 379$), эффект селекции; столбики скоплений на 16.5 и 18.6 Мпк |
