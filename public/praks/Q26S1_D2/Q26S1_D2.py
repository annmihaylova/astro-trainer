# %% [markdown]
# # Q26S1 · D2. Войд не играет в хоккей
#
# [Условие (PDF)](https://astroedu.ru/assets/problems/hq/2026/Q26S1D.pdf) · данные: `apjs417480t3_mrt.txt`
#
# Дан каталог 2MRS: около 43 тысяч галактик с координатами, звёздными величинами $K_s$, типом и лучевой
# скоростью $cz$. Построить распределения по красному смещению, «хоккейную шайбу» и зависимость числа галактик
# на квадратный градус от галактической широты, посчитать спиральные галактики.

# %%
import numpy as np
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from astropy.table import Table

DATA = ""  # folder with the task files

# %% [markdown]
# ## a) Распределения по красному смещению
#
# Красное смещение $z = cz/c$.

# %%
cat = Table.read(DATA + "apjs417480t3_mrt.txt", format="ascii.mrt").to_pandas()
Kt = cat["Ktmag"].values
cz = cat["cz"].values.astype(float)
print(len(cat), "галактик, Ktmag до", Kt.max())

# %%
z = cz / 299792.458
bins = np.linspace(0, 0.1, 101)
plt.figure(figsize=(8, 4))
for m, lab in [(np.isfinite(Kt), "все"), (Kt < 11, "Ktmag < 11"), (Kt < 9, "Ktmag < 9")]:
    plt.hist(z[m], bins=bins, histtype="step", lw=1.5, label=lab)
    print(lab, ": N =", m.sum(), ", медиана z =", round(np.median(z[m]), 4))
plt.xlabel("$z$")
plt.ylabel("число галактик")
plt.legend()
plt.show()

# %% [markdown]
# Чем ярче предел, тем ближе галактики: далёкие попадают в выборку, только если сами очень яркие.
# Поэтому за максимумом число галактик падает, хотя в пространстве их не меньше. Отдельные пики дают
# крупные скопления и сверхскопления.
#
# ## b) «Хоккейная шайба»
#
# Вместо расстояния берём $cz$. В галактических координатах
#
# $$X = cz\cos b\cos l,\qquad Y = cz\cos b\sin l,\qquad Z = cz\sin b.$$
#
# Оставляем галактики с $cz\cos b \le 15\,000$ км/с (расстояние от оси) и $|Z| \le 4\,000$ км/с
# (расстояние от плоскости Галактики). Галактики с $cz \le 0$ отбрасываем.

# %%
l, b = np.radians(cat["GLON"].values), np.radians(cat["GLAT"].values)
X = cz * np.cos(b) * np.cos(l)
Y = cz * np.cos(b) * np.sin(l)
Z = cz * np.sin(b)
puck = (cz > 0) & (cz * np.cos(b) <= 15000) & (np.abs(Z) <= 4000)
print("в шайбе:", puck.sum(), "галактик")

plt.figure(figsize=(7, 7))
plt.scatter(X[puck] / 1000, Y[puck] / 1000, s=0.3, c="k", alpha=0.5)
plt.gca().set_aspect("equal")
plt.xlabel(r"$X$ (к центру Галактики), $10^3$ км/с")
plt.ylabel(r"$Y$ (к $l = 90°$), $10^3$ км/с")
plt.show()

# %% [markdown]
# Галактики собраны в нити и стенки, между ними пустоты (войды). К краю точек меньше, потому что далёкие
# слабые галактики в каталог не попали.
#
# ## c) Поверхностная плотность в зависимости от широты
#
# Полоса $b_1 \le |b| < b_2$ в обеих полусферах имеет площадь
#
# $$S = 4\pi(\sin b_2 - \sin b_1)\left(\frac{180}{\pi}\right)^2\ \text{кв. град}.$$

# %%
edges = np.arange(0, 91, 5)
S = 4 * np.pi * (np.sin(np.radians(edges[1:])) - np.sin(np.radians(edges[:-1]))) * (180 / np.pi)**2
absb = np.abs(cat["GLAT"].values)

plt.figure(figsize=(8, 4))
for lim in [9, 10, 11, 12]:
    dens = np.histogram(absb[Kt < lim], bins=edges)[0] / S
    plt.plot(edges[:-1] + 2.5, dens, "o-", ms=4, label=f"Ktmag < {lim}")
    print("Ktmag <", lim, ": при |b| > 10° от", round(dens[2:].min(), 2), "до", round(dens[2:].max(), 2), "гал./кв. град")
plt.yscale("log")
plt.xlabel("$|b|$, °")
plt.ylabel("галактик на кв. градус")
plt.legend(loc="lower center", bbox_to_anchor=(0.5, 1.0), ncol=4)
plt.show()

# %% [markdown]
# * Полоса $|b| < 5°$ пустая. Зону избегания у плоскости Галактики в каталог не включили из-за сильного
#   поглощения и обилия звёзд.
# * В полосе $5°$–$10°$ часть галактик теряется по той же причине.
# * Дальше плотность почти постоянна: в ближнем ИК поглощение мало, а галактики в среднем распределены
#   изотропно. Полосы у полюса маленькие, и одно богатое скопление заметно поднимает плотность.
# * При ослаблении предела на 1 звёздную величину галактик становится в 4–5 раз больше, как для
#   однородного распределения ($N \propto 10^{0.6m}$). От `< 11` к `< 12` рост меньше, потому что каталог
#   кончается на 11.75.
#
# ## d) Сколько спиральных галактик
#
# Код типа начинается с числа $T$, у спиралей от Sa до Sm оно от 1 до 9.

# %%
T = cat["type"].str.strip().str.extract(r"^(-?\d+)")[0].astype(int)
print("спиральных (T = 1…9):", ((T >= 1) & (T <= 9)).sum(), "из", len(cat))
print("тип неизвестен (T = 98):", (T == 98).sum())

# %% [markdown]
# ## Ответ
#
# | Пункт | Результат |
# |---|---|
# | a) | медианное $z$: 0.0070 (`Ktmag < 9`, 1367 галактик), 0.0213 (`< 11`, 20682), 0.0280 (все, 43533) |
# | b) | «шайба» из 19502 галактик: нити, стенки и пустоты (войды) |
# | c) | $\lvert b\rvert < 5°$ пусто, 5–10° понижено, выше почти постоянно; при `Ktmag < 12` 1.1–1.4 гал./кв. град (до 1.9 у полюса), при `< 9` 0.02–0.08 |
# | d) | 12754 спиральные галактики, $T = 1\ldots9$ (ещё у 17611 галактик тип неизвестен) |
