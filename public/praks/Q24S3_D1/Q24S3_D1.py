# %% [markdown]
# # Q24S3 · D1. Близкое & Белое
#
# [Условие (PDF)](https://astroedu.ru/assets/problems/hq/2024/Q24S3D.pdf) · данные: `WD.csv`
#
# Каталог белых карликов около Солнца: координаты, параллаксы, собственные движения, для части
# звёзд — температура, масса и пространственная скорость. Нужно посмотреть на ошибки
# параллаксов, построить карту и радиальные профили, оценить концентрацию белых карликов,
# сказать об общем движении выборки и построить зависимость «масса — радиус».

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
import astropy.units as u
from astropy.coordinates import SkyCoord, Distance
from astropy.constants import sigma_sb, L_sun

DATA = ""  # folder with the task files

# %% [markdown]
# 1. Прочитаем каталог.

# %%
df = pd.read_csv(DATA + "WD.csv")
print(len(df), "звёзд")
df.head()

# %% [markdown]
# ## 1. Относительная ошибка параллакса
#
# 1. Объекты с параллаксом меньше 5 мсд (дальше 200 пк) явно выбиваются из выборки:
# это выбросы, уберём их.
# 2. Построим $\sigma_\pi/\pi$ от $\pi$ в логарифмических осях, так картина нагляднее.

# %%
print("выбросов с π < 5 мсд:", (df["parallax"] < 5).sum())
df = df[~(df["parallax"] < 5)].copy()

plt.figure(figsize=(8, 4))
plt.scatter(df["parallax"], df["Dparallax"] / df["parallax"], s=1, alpha=0.5)
plt.xscale("log")
plt.yscale("log")
plt.xlabel(r"$\pi$, мсд")
plt.ylabel(r"$\sigma_\pi / \pi$")
plt.show()

# %% [markdown]
# Видна быстро спадающая с ростом параллакса **верхняя граница** относительной ошибки: у далёких
# (и потому слабых) звёзд ошибки больше. Под границей точки заполняют всю область: каталог
# собран из многих источников с разной точностью.
#
# ## 2. Карта в плоскости $(X, Y)$
#
# Переведём $(\alpha, \delta, d = 1/\pi)$ в галактические координаты с помощью `astropy`:
# он сразу даёт декартовы $X$ (к центру Галактики), $Y$ (по вращению), $Z$ (к северному полюсу).

# %%
df["dist"] = 1000 / df["parallax"]
ok = df["icrsra"].notna() & df["dist"].notna()  # a few stars lack coordinates
g = SkyCoord(df.loc[ok, "icrsra"].tolist(), df.loc[ok, "icrsdec"].tolist(), unit=(u.hourangle, u.deg),
             distance=Distance(df.loc[ok, "dist"].values, u.pc)).galactic
df.loc[ok, "X"], df.loc[ok, "Y"], df.loc[ok, "Z"] = g.cartesian.xyz.to(u.pc).value

plt.figure(figsize=(7, 7))
plt.scatter(df["X"], df["Y"], s=0.5, alpha=0.5)
plt.gca().set_aspect("equal")
plt.xlabel("$X$, пк")
plt.ylabel("$Y$, пк")
plt.show()

# %% [markdown]
# Однородная окрестность радиусом около 100 пк: заметных сгущений и пустот нет.
#
# ## 3. Радиальные профили
#
# 1. Гистограммы числа объектов по расстоянию в плоскости $(X, Y)$ и по полному расстоянию $r$.

# %%
fig, axs = plt.subplots(1, 2, figsize=(12, 4))
axs[0].hist(np.hypot(df["X"], df["Y"]).dropna(), bins=50)
axs[0].set_xlabel(r"$\sqrt{X^2+Y^2}$, пк")
axs[0].set_title("поверхностный профиль")
axs[1].hist(df["dist"].dropna(), bins=50)
axs[1].set_xlabel("$r$, пк")
axs[1].set_title("объёмный профиль")
axs[0].set_ylabel("число объектов")
plt.show()

# %% [markdown]
# 2. При равномерном распределении с концентрацией $n$ число объектов в слое
# $dN/dr = n \cdot 4\pi r^2 \propto r^2$, а с поверхностным профилем всё не так просто
# (проекция шара на плоскость). Удобнее кумулятивное распределение: для равномерного
# $N(<r) \propto r^3$, в логарифмических осях это прямая с наклоном 3. Подгоним наклон.

# %%
r = np.sort(df["dist"].dropna().values)
N = np.arange(1, len(r) + 1)
k, b = np.polyfit(np.log(r), np.log(N), 1)

plt.figure(figsize=(8, 4))
plt.loglog(r, N, label="данные")
plt.loglog(r, np.exp(b) * r ** k, "r", label="прямая")
plt.xlabel("$r$, пк")
plt.ylabel("$N(<r)$")
plt.legend()
plt.show()
print("наклон:", round(k, 2))

# %% [markdown]
# Показатель близок к 3: объёмное распределение близко к равномерному. Поверхностный профиль
# постоянным при этом не будет.
#
# ## 4. Средняя концентрация
#
# Число объектов, делённое на объём шара до самого далёкого из них.

# %%
n = len(r) / (4 / 3 * np.pi * r.max() ** 3)
print("n =", np.format_float_scientific(n, 1), "пк^-3")

# %% [markdown]
# Концентрация звёзд вообще около Солнца — порядка $0.1$ пк$^{-3}$, так что белые карлики
# составляют несколько процентов звёзд.
#
# ## 5. Общее движение выборки
#
# Нарисуем пространственные скорости тех звёзд, для которых они есть, стрелками в трёх проекциях.

# %%
v = df.dropna(subset=["velX", "velY", "velZ", "X"])
fig, axs = plt.subplots(1, 3, figsize=(15, 5))
for ax, (a, c) in zip(axs, [("X", "Y"), ("X", "Z"), ("Y", "Z")]):
    ax.quiver(v[a], v[c], v["vel" + a], v["vel" + c], scale=1000, width=0.003)
    ax.set_xlabel(f"${a}$, пк")
    ax.set_ylabel(f"${c}$, пк")
    ax.set_aspect("equal")
plt.show()
print("звёзд со скоростями:", len(v))
print("средние |v| по осям:", v[["velX", "velY", "velZ"]].abs().mean().round(1).tolist(), "км/с")

# %% [markdown]
# Направления скоростей хаотичны, все три компоненты одного порядка (20–26 км/с). По таким
# данным выделенных потоков не видно; вывод — их вероятное отсутствие.
#
# ## 6. Масса и радиус
#
# Радиусов в каталоге нет. Оценим их по закону Стефана — Больцмана $L = 4\pi R^2\sigma T^4$,
# а светимость — по абсолютной величине: $M = G + 5 - 5\lg d$, $L/L_\odot = 10^{-0.4(M - 4.8)}$.
# Величину $G$ берём вместо болометрической: у белых карликов с $T$ 5–10 тыс. K основная часть
# излучения попадает в широкую полосу $G$.

# %%
L = 10 ** (-0.4 * (df["G"] + 5 - 5 * np.log10(df["dist"]) - 4.8)) * L_sun.value
R = np.sqrt(L / (4 * np.pi * sigma_sb.value * df["teff"] ** 4)) / 1e3  # km

plt.figure(figsize=(8, 4))
plt.scatter(df["mass"], R, s=1, alpha=0.3)
plt.ylim(0, 25000)
plt.xlabel(r"$M$, $M_\odot$")
plt.ylabel("$R$, км")
plt.show()

# %% [markdown]
# С ростом массы радиус белого карлика уменьшается: от 11–12 тыс. км у $0.3$–$0.4\,M_\odot$
# до 2–3 тыс. км около $1.2\,M_\odot$. Так и должно быть у вырожденного газа: чем массивнее
# белый карлик, тем сильнее он сжат.
#
# ## Ответ
#
# | Пункт | Результат |
# |---|---|
# | 1 | Верхняя граница $\sigma_\pi/\pi$ быстро спадает с ростом параллакса; под ней точки заполняют область плотно (каталог из многих источников) |
# | 2 | Однородная окрестность радиусом ~100 пк вокруг Солнца |
# | 3 | $N(<r) \propto r^{2.85}$, показатель близок к 3: распределение близко к равномерному |
# | 4 | $n \approx 4\cdot10^{-3}$ пк$^{-3}$ против ~0.1 пк$^{-3}$ для всех звёзд |
# | 5 | Выделенных потоков не видно; вывод — их вероятное отсутствие |
# | 6 | Радиус убывает с ростом массы |
