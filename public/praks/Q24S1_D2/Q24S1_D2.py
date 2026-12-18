# %% [markdown]
# # Q24S1 · D2. Шаровиков
#
# [Условие (PDF)](https://astroedu.ru/assets/problems/hq/2024/Q24S1D.pdf) · данные: `gc.dat`
#
# Для 32 шаровых скоплений даны $\alpha$, $\delta$, лучевые скорости и две оценки расстояния
# (Harris 2010 и Zhou et al. 2023). Нужно построить карты в галактических координатах, сравнить
# расстояния, проверить связь $V_r$ с долготой и найти скопления внутри бара, толстого и тонкого диска.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from matplotlib.patches import Ellipse
from scipy.optimize import curve_fit

DATA = ""  # folder with the task files

# %% [markdown]
# 1. Прочитаем данные. У `D_TW` указана погрешность через «±», это два лишних столбца.

# %%
df = pd.read_csv(DATA + "gc.dat", sep=r"\s+", comment="!",
                 names=["name", "ra", "dec", "rv", "DH", "DT", "pm", "eDT"])
df.head()

# %% [markdown]
# 2. Переведём координаты в галактические по формулам с константами из условия
# ($\alpha_{NGP} = 12^h51.4^m$, $\delta_{NGP} = 27.13°$, $l' = 122.9°$):
#
# $$\sin b = \sin\delta\sin\delta_{NGP} + \cos\delta\cos\delta_{NGP}\cos(\alpha-\alpha_{NGP}),$$
# $$\cos b\,\sin(l'-l) = \cos\delta\sin(\alpha-\alpha_{NGP}),$$
# $$\cos b\,\cos(l'-l) = \sin\delta\cos\delta_{NGP} - \cos\delta\sin\delta_{NGP}\cos(\alpha-\alpha_{NGP}).$$

# %%
aG, dG, lp = np.radians(15 * (12 + 51.4 / 60)), np.radians(27.13), np.radians(122.9)
ra, dec = np.radians(df["ra"]), np.radians(df["dec"])
b = np.arcsin(np.sin(dec) * np.sin(dG) + np.cos(dec) * np.cos(dG) * np.cos(ra - aG))
l = lp - np.arctan2(np.cos(dec) * np.sin(ra - aG),
                    np.sin(dec) * np.cos(dG) - np.cos(dec) * np.sin(dG) * np.cos(ra - aG))
l = l % (2 * np.pi)

# %% [markdown]
# 3. Прямоугольные координаты с началом в Солнце ($X$ к центру Галактики, $Y$ к $l = 90°$,
# $Z$ к северному полюсу Галактики) и расстояние от оси Галактики $R$, $R_0 = 8.1$ кпк:
#
# $$X = D\cos b\cos l, \quad Y = D\cos b\sin l, \quad Z = D\sin b, \quad R = \sqrt{(R_0 - X)^2 + Y^2}.$$

# %%
R0 = 8.1
D = df["DT"]
X, Y, Z = D * np.cos(b) * np.cos(l), D * np.cos(b) * np.sin(l), D * np.sin(b)
R = np.hypot(R0 - X, Y)

# %% [markdown]
# ## a) Карта в плоскости Галактики

# %%
plt.figure(figsize=(7, 7))
plt.scatter(X, Y, s=20, label="скопления")
plt.plot(0, 0, "o", c="orange", label="Солнце")
plt.plot(R0, 0, "k+", ms=12, label="центр Галактики")
plt.gca().set_aspect("equal")
plt.xlabel("$X$, кпк")
plt.ylabel("$Y$, кпк")
plt.legend()
plt.show()

# %% [markdown]
# Все скопления лежат при $X > 0$ и собираются вокруг центра Галактики: система шаровых
# скоплений сферическая и с центром в центре Галактики.
#
# ## b) $Z$ против $R$

# %%
plt.figure(figsize=(8, 4))
plt.scatter(R, Z, s=20)
plt.xlabel("$R$, кпк")
plt.ylabel("$Z$, кпк")
plt.show()

# %% [markdown]
# Скопления не прижаты к плоскости: $|Z|$ доходит до 10–17 кпк. Это гало, а не диск.
#
# ## c) Корреляция двух оценок расстояния

# %%
print("r =", round(np.corrcoef(df["DH"], df["DT"])[0, 1], 3))

# %% [markdown]
# Корреляция почти полная: две шкалы расстояний практически совпадают.
#
# ## d) Лучевая скорость и галактическая долгота
#
# Если скопления в среднем покоятся относительно центра Галактики, их лучевая скорость
# отражает движение Солнца, которое летит в сторону $l = 90°$, $b = 0$ со скоростью $V$:
#
# $$V_r = V_0 - V\cos b\,\sin l.$$
#
# Подгоним эту зависимость.

# %%
def vmodel(lb, V0, V):
    return V0 - V * np.cos(lb[1]) * np.sin(lb[0])

popt, pcov = curve_fit(vmodel, [l, b], df["rv"])
V0, V = popt
dV = np.sqrt(pcov[1, 1])

ll = np.linspace(0, 2 * np.pi, 361)
plt.figure(figsize=(8, 4))
plt.scatter(np.degrees(l), df["rv"], s=20, label="скопления")
plt.plot(np.degrees(ll), vmodel([ll, 0], *popt), "r", label="подгонка при $b = 0$")
plt.xlabel("$l$, °")
plt.ylabel("$V_r$, км/с")
plt.legend()
plt.show()
print("V0 =", round(V0), "км/с,  V =", round(V), "±", round(dV), "км/с")

# %% [markdown]
# Зависимость есть: синусоида от движения Солнца, $V$ больше погрешности в 3.7 раза. Она меньше
# скорости Солнца ($\approx 240$ км/с), значит, система скоплений немного вращается в ту же
# сторону, что и диск.
#
# ## e) Скопления в баре
#
# 4. Перейдём в систему бара: центр в центре Галактики, ось $x'$ вдоль большой полуоси, повёрнутой
# на $\varphi = 25°$ от линии Солнце — центр (ближний конец бара при $l > 0$):
#
# $$x' = -(X - R_0)\cos\varphi + Y\sin\varphi,\quad y' = (X - R_0)\sin\varphi + Y\cos\varphi.$$
#
# Скопление внутри бара, если $q^2 = (x'/a)^2 + (y'/b)^2 + (Z/c)^2 \le 1$. Посчитаем для обеих
# оценок расстояния.

# %%
A, B, C, phi = 3.14, 1.18, 0.81, np.radians(25)
for col in ["DT", "DH"]:
    D = df[col]
    Xd, Yd, Zd = D * np.cos(b) * np.cos(l), D * np.cos(b) * np.sin(l), D * np.sin(b)
    xp = -(Xd - R0) * np.cos(phi) + Yd * np.sin(phi)
    yp = (Xd - R0) * np.sin(phi) + Yd * np.cos(phi)
    q = np.sqrt((xp / A) ** 2 + (yp / B) ** 2 + (Zd / C) ** 2)
    print(col, ": внутри бара", list(df["name"][q <= 1]), ", q =", np.round(q[q <= 1].values, 2))

# %%
fig, ax = plt.subplots(figsize=(7, 7))
ax.add_patch(Ellipse((R0, 0), 2 * A, 2 * B, angle=180 - 25, alpha=0.3, label="бар"))
ax.scatter(X, Y, s=20, label="скопления")
ax.set_xlim(2, 14)
ax.set_ylim(-6, 6)
ax.set_aspect("equal")
ax.set_xlabel("$X$, кпк")
ax.set_ylabel("$Y$, кпк")
ax.legend()
plt.show()

# %% [markdown]
# Внутри бара только BH 229, при обеих шкалах расстояний. Остальные скопления, которые
# проецируются на бар, лежат выше или ниже него: при $c = 0.81$ кпк уже $|Z| \approx 1$ кпк
# выводит из бара.
#
# ## f), g) Толстый и тонкий диск
#
# 5. Граница диска — поверхность равной плотности $\rho = \rho_0 e^{-3}$: она проходит через
# $|z| = 3h_0$ на оси и через $R = 3r_0$ в плоскости. Скопление внутри, если
#
# $$\frac{|Z|}{h_0} + \frac{R}{r_0} \le 3.$$

# %%
for name, h0, r0 in [("толстый", 0.8, 2.6), ("тонкий", 0.25, 5.3)]:
    inside = np.abs(Z) / h0 + R / r0 <= 3
    print(name, "диск:", ", ".join(df["name"][inside]))

# %% [markdown]
# ## Ответ
#
# | Пункт | Результат |
# |---|---|
# | a), b) | карты выше: скопления собираются к центру Галактики, $\lvert Z\rvert$ до 17 кпк, это гало |
# | c) | $r = 0.993$ |
# | d) | да: $V_r = V_0 - V\cos b \sin l$, $V = 157 \pm 42$ км/с (отражение движения Солнца) |
# | e) | в баре только BH 229, от выбора расстояний не зависит |
# | f) | толстый диск: BH 229, NGC 6273, 6293, 6304, 6316, 6380, 6388, 6569, 6656 |
# | g) | тонкий диск: BH 229, NGC 6304, 6656, 6838 |
