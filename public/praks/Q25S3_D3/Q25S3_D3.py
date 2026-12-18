# %% [markdown]
# # Q25S3 · D3. Абелева группа
#
# [Условие (PDF)](https://astroedu.ru/assets/problems/hq/2025/Q25S3D.pdf) · данные: `abell.tsv`
#
# Каталог галактик скопления Abell 1882: координаты, красные смещения, массы и индекс $D_n4000$.
# Нужно найти барицентр, разложить галактики в пространстве по красному смещению, оценить
# дисперсию скоростей и размер скопления, построить профиль плотности массы и сравнить
# $D_n4000$ у галактик разной массы.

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
# 1. Прочитаем данные. Пустые ячейки становятся `NaN`.

# %%
df = pd.read_csv(DATA + "abell.tsv", sep="\t").apply(pd.to_numeric, errors="coerce")
ra, dec, z = df["RAJ2000"].values, df["DEJ2000"].values, df["zspec"].values
M = 10**df["logMgal"].values  # galaxy masses, M_sun
print(len(df), "галактик")

# %% [markdown]
# 2. Барицентр — среднее координат, взвешенное по массам:
# $\alpha_c = \sum \mathfrak M_i\alpha_i / \sum \mathfrak M_i$, так же для $\delta_c$. Поле маленькое
# и у экватора, поэтому оси $(\alpha, \delta)$ можно рисовать в масштабе 1 : 1 без $\cos\delta$.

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
# 3. Расстояние по закону Хаббла ($H_0 = 68$ км/с/Мпк), поперечные координаты — угол
# от барицентра в радианах, умноженный на расстояние:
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
# «Гребёнка» по $Z$ объясняется точностью данных: $z$ дано с тремя знаками после запятой, шаг 0.001
# по $z$ — это 4.4 Мпк по $Z$. Кроме того, $Z$ не равно настоящему расстоянию: к хаббловской
# скорости добавляются пекулярные лучевые скорости галактик, поэтому вдоль луча зрения скопление
# выглядит вытянутым. По $X$ и $Y$ распределения похожи.
#
# ## c) Дисперсия скоростей, радиус и скорость $v_g$
#
# 4. Дисперсия лучевых скоростей $\sigma_{v_r} = c\,\sigma_z$ ($cz$ берём как лучевую
# скорость напрямую). Ошибка стандартного отклонения $\sigma/\sqrt{2(N-1)}$.

# %%
s_vr = c * np.std(z)
print("σ_vr =", round(s_vr), "±", round(s_vr / np.sqrt(2 * (len(z) - 1))), "км/с")

# %% [markdown]
# 5. Радиус: приближаем распределение в картинной плоскости сферической гауссианой, её $\sigma$ —
# среднее по двум осям: $r = \sqrt{(\sigma_X^2 + \sigma_Y^2)/2}$.
#
# 6. Скорость $v_g$. Разброс по $Z$ складывается из глубины скопления (для шара она равна $r$)
# и сдвига из-за пекулярной лучевой скорости $v_{gr}/H_0$:
# $\sigma_Z^2 = r^2 + (v_{gr}/H_0)^2$. Для шара скорости по трём осям одинаковы, поэтому
# $v_g = \sqrt3\,v_{gr}$.

# %%
r = np.sqrt((X.var() + Y.var()) / 2)
v_g = np.sqrt(3) * H0 * np.sqrt(Z.var() - r**2)
print("r =", round(r, 2), "Мпк")
print("v_g =", round(v_g), "км/с")

# %% [markdown]
# ## d) Профиль поверхностной плотности массы
#
# 7. Для каждой галактики считаем $\Sigma_N = \sum_{i=1}^N \mathfrak M_i / (\pi d_N^2)$ по $N$ ближайшим
# соседкам в плоскости $XY$ и берём $\log\Sigma = \frac12(\log\Sigma_4 + \log\Sigma_5)$. Соседей
# ищет `cKDTree`: запрос $k = 6$ возвращает саму галактику и 5 соседок. Тренд покажем
# сглаживанием Савицкого — Голея (окно 51 точка).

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
# На профиле несколько всплесков плотности: у скопления несколько плотных «ядер», оно образовалось
# слиянием нескольких групп галактик.
#
# 8. Характерный радиус $R_e$ — радиус круга вокруг барицентра, внутри которого половина массы галактик.

# %%
Re = np.interp(0.5, np.cumsum(M[o]) / M.sum(), R[o])
print("R_e =", round(Re, 2), "Мпк")

# %% [markdown]
# ## e) $D_n4000$ для трёх диапазонов масс
#
# 9. Ядерная оценка плотности — `gaussian_kde`. Кривые нормированы вместе: площадь
# под каждой равна доле галактик этого диапазона.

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
# У маломассивных галактик распределение широкое с максимумом около 1.3–1.4, у массивных — узкий
# пик около 1.9, у промежуточных — оба горба. Это отличие звёздного населения: 4000 Å — примерно
# бальмеровский скачок, и при старении населения индекс растёт. В массивных галактиках звёзды
# в среднем старше.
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
