# %% [markdown]
# # Q25S3 · D3. Абелева группа
#
# [Условие (PDF)](https://astroedu.ru/assets/problems/hq/2025/Q25S3D.pdf) · данные: `abell.tsv`
#
# Дан каталог галактик скопления Abell 1882: координаты, красные смещения, массы и индекс $D_n4000$.
# Найти барицентр, расположить галактики в пространстве, оценить дисперсию скоростей и размер
# скопления, построить профиль плотности массы и сравнить $D_n4000$ у галактик разной массы.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.spatial import cKDTree
from scipy.stats import gaussian_kde
from scipy.signal import savgol_filter

DATA = ""  # folder with the task files

# %% [markdown]
# ## a) Карта неба и барицентр
#
# Барицентр — среднее координат с весами по массе: $\alpha_c = \sum \mathfrak M_i\alpha_i / \sum \mathfrak M_i$,
# так же для $\delta_c$. Поле маленькое и лежит у экватора, поэтому множителем $\cos\delta$ пренебрегаем.

# %%
df = pd.read_csv(DATA + "abell.tsv", sep="\t").apply(pd.to_numeric, errors="coerce")
ra, dec, z = df["RAJ2000"].values, df["DEJ2000"].values, df["zspec"].values
M = 10**df["logMgal"].values  # galaxy masses, M_sun
print(len(df), "галактик")

# %%
ra_c = np.average(ra, weights=M)
dec_c = np.average(dec, weights=M)

plt.figure(figsize=(7, 7))
plt.scatter(ra, dec, s=M / 1e9, alpha=0.5, label="галактики (площадь ~ масса)")
plt.plot(ra_c, dec_c, "r+", ms=20, mew=2, label="барицентр")
plt.gca().set_aspect("equal")
plt.gca().invert_xaxis()
plt.xlabel(r"$\alpha$, °")
plt.ylabel(r"$\delta$, °")
plt.legend(loc="upper left")
plt.show()
print("барицентр: α =", round(ra_c, 3), "°, δ =", round(dec_c, 3), "°")

# %% [markdown]
# ## b) Пространственные координаты
#
# Расстояние берём по закону Хаббла с $H_0 = 68$ км/с/Мпк, углы $\Delta\alpha$, $\Delta\delta$ от барицентра
# в радианах:
#
# $$Z = \frac{cz}{H_0},\qquad X = Z\,\Delta\alpha,\qquad Y = Z\,\Delta\delta.$$

# %%
H0 = 68  # km/s/Mpc
c = 299792.458  # km/s
Z = c * z / H0
X = np.radians(ra - ra_c) * Z
Y = np.radians(dec - dec_c) * Z
Zc = np.average(Z, weights=M)

fig, axs = plt.subplots(1, 2, figsize=(9, 6), sharey=True)
for ax, q, name in [(axs[0], X, "X"), (axs[1], Y, "Y")]:
    ax.scatter(q, Z, s=M / 1e9, alpha=0.5)
    ax.plot(0, Zc, "r+", ms=20, mew=2)
    ax.set_aspect("equal")
    ax.set_xlabel(f"${name}$, Мпк")
axs[0].set_ylabel("$Z$, Мпк")
plt.show()
print("Z_c =", round(Zc, 1), "Мпк")

# %% [markdown]
# «Гребёнка» по $Z$ возникает из-за округления: $z$ дано с тремя знаками после запятой, а шаг 0.001
# по $z$ — это 4.4 Мпк по $Z$. Вдоль луча зрения скопление вытянуто, потому что к хаббловской скорости
# добавляются пекулярные лучевые скорости галактик и $Z$ не равно настоящему расстоянию.
# По $X$ и $Y$ распределения похожи.
#
# ## c) Дисперсия скоростей, радиус и скорость $v_g$
#
# Лучевой скоростью считаем $cz$, тогда $\sigma_{v_r} = c\,\sigma_z$. Ошибка стандартного отклонения
# $\sigma/\sqrt{2(N-1)}$.

# %%
s_vr = c * np.std(z)
print("σ_vr =", round(s_vr), "±", round(s_vr / np.sqrt(2 * (len(z) - 1))), "км/с")

# %% [markdown]
# Радиус скопления $r$ — среднеквадратичный разброс по одной оси картинной плоскости, усреднённый
# по $X$ и $Y$: $r = \sqrt{(\sigma_X^2 + \sigma_Y^2)/2}$.
#
# Разброс по $Z$ складывается из глубины скопления, для шара тоже равной $r$, и сдвига $v_{gr}/H_0$ из-за
# пекулярной лучевой скорости: $\sigma_Z^2 = r^2 + (v_{gr}/H_0)^2$. Для шара скорости по трём осям
# одинаковы, поэтому $v_g = \sqrt3\,v_{gr}$.

# %%
r = np.sqrt((X.var() + Y.var()) / 2)
v_g = np.sqrt(3) * H0 * np.sqrt(Z.var() - r**2)
print("r =", round(r, 2), "Мпк")
print("v_g =", round(v_g), "км/с")

# %% [markdown]
# ## d) Профиль поверхностной плотности массы
#
# Для каждой галактики $\Sigma_N = \sum_{i=1}^N \mathfrak M_i / (\pi d_N^2)$ по $N$ ближайшим соседкам
# в плоскости $XY$, и $\log\Sigma = \frac12(\log\Sigma_4 + \log\Sigma_5)$. Запрос с $k = 6$ возвращает саму галактику
# и 5 соседок. Тренд показываем фильтром Савицкого — Голея с окном 51 точка.

# %%
d, idx = cKDTree(np.column_stack([X, Y])).query(np.column_stack([X, Y]), k=6)
S4 = M[idx[:, 1:5]].sum(axis=1) / (np.pi * d[:, 4]**2)
S5 = M[idx[:, 1:6]].sum(axis=1) / (np.pi * d[:, 5]**2)
logS = (np.log10(S4) + np.log10(S5)) / 2
R = np.sqrt(X**2 + Y**2)
o = np.argsort(R)

plt.figure(figsize=(8, 4))
plt.scatter(R, logS, s=10, alpha=0.5, label="галактики")
plt.plot(R[o], savgol_filter(logS[o], 51, 3), "orange", lw=2, label="сглаженное среднее")
plt.xlabel("$R$, Мпк")
plt.ylabel(r"$\log\Sigma$, $\Sigma$ в $\mathfrak{M}_\odot$/Мпк$^2$")
plt.legend()
plt.show()

# %% [markdown]
# Всплески на профиле — это несколько плотных ядер: скопление образовалось слиянием групп галактик.
#
# Характерный радиус $R_e$ — радиус круга вокруг барицентра, внутри которого половина массы галактик.

# %%
Re = np.interp(0.5, np.cumsum(M[o]) / M.sum(), R[o])
print("R_e =", round(Re, 2), "Мпк")

# %% [markdown]
# ## e) $D_n4000$ для трёх диапазонов масс
#
# Площадь под каждой кривой равна доле галактик этого диапазона.

# %%
dn, lm = df["Dn4000"].values, df["logMgal"].values
has = np.isfinite(dn)
x = np.linspace(0.5, 3, 500)
plt.figure(figsize=(8, 4))
for m, lab in [(lm < 9.5, "log M < 9.5"), ((lm >= 9.5) & (lm <= 10.5), "9.5 ≤ log M ≤ 10.5"), (lm > 10.5, "log M > 10.5")]:
    sel = dn[m & has]
    plt.plot(x, len(sel) / has.sum() * gaussian_kde(sel)(x), label=lab)
plt.xlabel("$D_n4000$")
plt.ylabel("плотность")
plt.legend()
plt.show()

# %% [markdown]
# У маломассивных галактик распределение широкое с максимумом около 1.3–1.4, у массивных узкий
# пик около 1.9, у промежуточных видны оба горба. При старении звёздного населения индекс растёт,
# поэтому в массивных галактиках звёзды в среднем старше.
#
# ## Ответ
#
# | Величина | Значение |
# |---|---|
# | Барицентр | $\alpha_c = 213.663°$, $\delta_c = -0.387°$ |
# | $Z_c$ | $611.7$ Мпк |
# | $\sigma_{v_r}$ | $622 \pm 19$ км/с |
# | Радиус $r$ | $2.6$ Мпк |
# | $v_g$ | $\approx 1.0\cdot10^3$ км/с |
# | Характерный радиус $R_e$ | $1.84$ Мпк |
# | $D_n4000$ | растёт с массой галактики: звёздное население старше |
