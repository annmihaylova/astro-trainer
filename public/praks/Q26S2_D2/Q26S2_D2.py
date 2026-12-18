# %% [markdown]
# # Q26S2 · D2. Галактический нетворкинг
#
# [Условие (PDF)](https://astroedu.ru/assets/problems/hq/2026/Q26S2D.pdf) · данные: `asu.tsv`
#
# Дан каталог рассеянных скоплений (UPK) с галактическими координатами, расстояниями, числом звёзд
# и возрастом. Нужно построить их карту, посчитать приливные радиусы и найти пары скоплений,
# которые могут быть гравитационно связаны.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from matplotlib.colors import LogNorm
from scipy.stats import spearmanr
from astropy import units as u
from astropy import constants as const

DATA = ""  # folder with the task files

# %% [markdown]
# 1. Прочитаем данные. Разделитель `|`, вторая строка содержит единицы, её пропускаем.

# %%
df = pd.read_csv(DATA + "asu.tsv", sep="|", skiprows=[1])
df.columns = [c.strip() for c in df.columns]
df["ID"] = df["ID"].str.split().str.join(" ")
print(len(df), "скоплений")
df.head()

# %% [markdown]
# ## a) Карта в плоскости $(X, Y)$
#
# 1. Переведём $(l, b, d)$ в декартовы координаты ($X$ на центр Галактики, $Y$ в сторону вращения):
#
# $$X = d\cos b\cos l,\qquad Y = d\cos b\sin l,\qquad Z = d\sin b.$$
#
# Масса скопления по условию $\mathfrak{M} = N_c\,M_\odot$.

# %%
l = np.radians(df["GLON"].values)
b = np.radians(df["GLAT"].values)
D = df["Dist"].values
X = D * np.cos(b) * np.cos(l)
Y = D * np.cos(b) * np.sin(l)
Z = D * np.sin(b)
M = df["Nc"].values  # in solar masses

fig, ax = plt.subplots(figsize=(7, 7))
sc = ax.scatter(X, Y, c=M, s=20, norm=LogNorm())
ax.plot(0, 0, "*", color="C3", ms=12, label="Солнце")
ax.set_aspect("equal")
ax.set_xlabel("$X$, пк")
ax.set_ylabel("$Y$, пк")
ax.legend()
fig.colorbar(sc, ax=ax, shrink=0.8, label=r"$\mathfrak{M}$, $M_\odot$")
plt.show()

# %% [markdown]
# 2. Диаметр области — наибольшее расстояние между двумя скоплениями. Матрица расстояний
# между всеми парами пригодится и дальше.

# %%
P = np.c_[X, Y, Z]
dist = np.linalg.norm(P[:, None] - P[None, :], axis=2)
print("диаметр области:", round(dist.max()), "пк")

# %% [markdown]
# Скопления заполняют шар радиусом около 1 кпк вокруг Солнца: в каталоге только объекты ближе 1 кпк.
#
# ## b) Число звёзд и возраст

# %%
plt.figure(figsize=(8, 4))
plt.scatter(df["logAge"], df["Nc"], s=15)
plt.yscale("log")
plt.xlabel(r"$\lg(\mathrm{возраст}/\mathrm{год})$")
plt.ylabel("$N_c$")
plt.show()

rs, p = spearmanr(df["logAge"], df["Nc"])
print("r_s =", round(rs, 2), ", p =", round(p, 2))

# %% [markdown]
# Точки заполняют полосу без наклона, ранговый коэффициент корреляции Спирмена около нуля:
# корреляции нет. Ранговый коэффициент взят потому, что у $N_c$ длинный хвост крупных скоплений.
#
# ## c) Приливные радиусы
#
# $$r_t = \sqrt[3]{\frac{G\mathfrak{M}}{2(A - B)^2}}.$$

# %%
A = 15.3 * u.km / u.s / u.kpc
B = -11.9 * u.km / u.s / u.kpc
rt = ((const.G * M * u.Msun / (2 * (A - B) ** 2)) ** (1 / 3)).to(u.pc).value

plt.figure(figsize=(8, 4))
plt.hist(rt, bins=25)
plt.xlabel("$r_t$, пк")
plt.ylabel("число скоплений")
plt.show()
print("r_t от", round(rt.min(), 1), "до", round(rt.max(), 1), "пк, медиана", round(np.median(rt), 1), "пк")

# %% [markdown]
# ## d) Пары потенциально связанных скоплений
#
# 1. Пара связана, если расстояние меньше $3r_t$ каждого из двух скоплений, то есть
# $d_{ij} < 3\min(r_{t,i}, r_{t,j})$. Связь гравитационная, поэтому расстояние берём
# пространственное, по $(X, Y, Z)$.

# %%
lim = 3 * np.minimum.outer(rt, rt)
off = ~np.eye(len(df), dtype=bool)  # exclude a cluster paired with itself
link = (dist < lim) & off
print("связанных пар:", link.sum() // 2)
print("скоплений хотя бы в одной паре:", link.any(axis=1).sum())
print("наименьшее отношение d / 3r_t:", round((dist / lim)[off].min(), 2))

# %% [markdown]
# Связанных пар нет: даже самая близкая к критерию пара в 1.2 раза дальше порога.
#
# ## e) Самое массивное скопление

# %%
k0 = np.argmax(M)
near = np.where((dist[k0] < 120) & off[k0])[0]  # neighbours within 120 pc, for the picture
print("самое массивное:", df["ID"][k0], ", M =", round(M[k0]), "M_sun, 3r_t =", round(3 * rt[k0], 1), "пк")
print("связанных с ним:", link[k0].sum())
print("ближайший сосед в", round(dist[k0][near].min()), "пк")

fig, ax = plt.subplots(figsize=(7, 7))
for j in np.r_[k0, near]:
    col = "C3" if j == k0 else "C0"
    ax.plot(X[j], Y[j], "o", color=col)
    ax.add_patch(plt.Circle((X[j], Y[j]), 3 * rt[j], fill=False, color=col))
    ax.annotate(df["ID"][j], (X[j], Y[j]), xytext=(4, 4), textcoords="offset points", fontsize=8)
ax.set_aspect("equal")
ax.set_xlabel("$X$, пк")
ax.set_ylabel("$Y$, пк")
plt.show()

# %% [markdown]
# На рисунке красным самое массивное скопление, синим соседи ближе 120 пк, окружности радиусом $3r_t$.
# Ни один сосед не попадает внутрь красной окружности.
#
# ## Ответ
#
# | Пункт | Результат |
# |---|---|
# | a) Диаметр области | около 2.0 кпк |
# | b) Корреляция $N_c$ и возраста | нет, $r_s = -0.02$ |
# | c) Приливные радиусы | 2.9–10.9 пк, медиана 5.5 пк |
# | d) Связанные пары | 0 пар, 0 скоплений |
# | e) Связанные с UPK 147 ($449\,M_\odot$, $3r_t = 32.8$ пк) | 0 (ближайший сосед в 70 пк) |
