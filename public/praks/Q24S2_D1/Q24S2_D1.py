# %% [markdown]
# # Q24S2 · D1. Зелье старения
#
# [Условие (PDF)](https://astroedu.ru/assets/problems/hq/2024/Q24S2D.pdf) · данные: `cluster.dat`, `iso.dat`
#
# Дан каталог объектов в поле рассеянного скопления M67: координаты, вероятность членства,
# параллаксы и звёздные величины. Нужно найти центр скопления, построить карту и профиль
# плотности, оценить расстояние и размер по параллаксам, а по диаграмме $(J-H, J)$
# и изохронам из `iso.dat` оценить возраст.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
import astropy.units as u
from astropy.coordinates import SkyCoord

DATA = ""  # folder with the task files

# %% [markdown]
# 1. Прочитаем каталог. Столбцы разделены `|`, пропуски обозначены `~`, вторая строка —
# линейка из дефисов. У четырёх объектов вместо координат `No Coord.`, их выбросим.

# %%
df = pd.read_csv(DATA + "cluster.dat", sep="|", na_values="~", skiprows=[1])
df = df[df["coord1 (ICRS,J2000)"].str.contains(r"\d")].reset_index(drop=True)
print("объектов:", len(df))

# coordinates in degrees
c = SkyCoord(df["coord1 (ICRS,J2000)"].tolist(), unit=(u.hourangle, u.deg))
ra, dec = c.ra.deg, c.dec.deg
B = df["!prob."].values > 90  # sample B
print("в выборке B:", B.sum())

# %% [markdown]
# ## 1. Центр скопления
#
# В поле много далёких объектов фона, и они распределены несимметрично. Поэтому за центр
# возьмём **моду** — максимум гистограммы по каждой координате: она указывает на самое
# плотное место. Для сравнения выведем и среднее.

# %%
simbad = SkyCoord("08 51 23.0 +11 48 50", unit=(u.hourangle, u.deg))
ra0, dec0 = simbad.ra.deg, simbad.dec.deg
print("SIMBAD: α =", round(ra0, 3), "°, δ =", round(dec0, 3), "°")

for name, m in [("A", np.ones(len(df), bool)), ("B", B)]:
    h, e = np.histogram(ra[m], bins=500)
    ra_c = e[np.argmax(h)]
    h, e = np.histogram(dec[m], bins=500)
    dec_c = e[np.argmax(h)]
    dist = SkyCoord(ra_c * u.deg, dec_c * u.deg).separation(simbad).arcmin
    print(name, ": мода α =", round(ra_c, 3), "°, δ =", round(dec_c, 3), "°, до SIMBAD", round(dist, 1), "′;",
          "среднее α =", round(ra[m].mean(), 3), "°, δ =", round(dec[m].mean(), 3), "°")

# %% [markdown]
# Мода совпадает с SIMBAD в пределах 1.5′ для обеих выборок, а среднее уходит примерно на $10'$:
# его тянут объекты фона.
#
# ## 2. Карта

# %%
plt.figure(figsize=(7, 7))
plt.scatter(ra, dec, s=3, c="gray", label="A")
plt.scatter(ra[B], dec[B], s=3, label="B ($p > 90\\%$)")
plt.plot(ra0, dec0, "r+", ms=14, mew=2, label="SIMBAD")
plt.gca().set_aspect("equal")
plt.gca().invert_xaxis()
plt.xlabel(r"$\alpha$, °")
plt.ylabel(r"$\delta$, °")
plt.legend()
plt.show()

# %% [markdown]
# Скопление — плотное пятно в центре; с одного бока много «лишних» звёзд фона.
#
# ## 3. Профиль плотности (выборка B)
#
# 1. Расстояние от центра SIMBAD в градусах, $\rho = \sqrt{(\alpha-\alpha_0)^2 + (\delta-\delta_0)^2}$.
# Множителем $\cos\delta \approx 0.98$ пренебрегаем: это 2 %, меньше разброса в кольцах.
# 2. Делим на кольца шириной $0.1°$ (в каждом десятки и сотни объектов) и делим число объектов
# на площадь кольца $\pi(\rho_2^2 - \rho_1^2)$ в единицах $0.01$ кв. град.

# %%
r = np.sqrt((ra - ra0) ** 2 + (dec - dec0) ** 2)
edges = np.arange(0, 1.51, 0.1)
N, _ = np.histogram(r[B], bins=edges)
S = np.pi * (edges[1:] ** 2 - edges[:-1] ** 2) / 0.01
rc = (edges[1:] + edges[:-1]) / 2

plt.figure(figsize=(8, 4))
plt.errorbar(rc, N / S, yerr=np.sqrt(N) / S, fmt="o-", capsize=2)
plt.yscale("log")
plt.xlabel(r"$\rho$, °")
plt.ylabel("$n$, объектов на 0.01 кв. град.")
plt.show()
print("половина объектов B внутри ρ =", round(np.median(r[B]), 2), "°")

# %% [markdown]
# Плотность монотонно падает от центра: от сотни объектов на 0.01 кв. град. до долей единицы
# к $1.5°$. Ошибки — пуассоновские, $\sqrt N$.
#
# ## 4. Расстояние и размер
#
# Возьмём объекты B ближе $15' = 0.25°$ к центру: там распределение параллаксов почти симметрично
# (фона мало). Расстояние — по пику гистограммы (100 интервалов от 0.5 до 1.7 мсд):
# $d = 1/\pi_\text{пик}$. Размер области радиусом $0.5°$: $D = 2 \cdot d \cdot 0.5° \cdot \pi/180$.

# %%
p = df["plx"].values
k = B & (r < 0.25)
h, e = np.histogram(p[k], bins=100, range=[0.5, 1.7])
i = np.argmax(h)
p_max = (e[i] + e[i + 1]) / 2
d = 1000 / p_max
D = 2 * d * np.radians(0.5)
print("π =", round(p_max, 3), "±", round((e[1] - e[0]) / 2, 3), "мсд,  d =", round(d), "пк")
print("размер в пределах 0.5°: D =", round(D, 1), "пк")

# %% [markdown]
# Погрешность пика — полширины интервала гистограммы.
#
# ## 5. Разброс параллаксов
#
# Ширину пика опишем полной шириной на половине высоты (FWHM). Разброс мал, поэтому
# $\Delta\pi/\pi = \Delta d/d$: если бы весь разброс был из-за протяжённости скопления вдоль луча
# зрения, его глубина была бы $\Delta d = d \cdot \text{FWHM}/\pi$. Переведём её в угол на небе.

# %%
fwhm = (h > h.max() / 2).sum() * (e[1] - e[0])

plt.figure(figsize=(8, 4))
plt.stairs(h, e, fill=True)
plt.axvline(p_max, color="r", label="пик")
plt.axhline(h.max() / 2, color="gray", ls="--", label="половина высоты")
plt.xlabel(r"$\pi$, мсд")
plt.ylabel("число объектов")
plt.legend()
plt.show()
print("FWHM =", round(fwhm, 3), "мсд, глубина в угловой мере", round(np.degrees(fwhm / p_max), 1), "°")

# %% [markdown]
# Такая «глубина» соответствовала бы $4°$ на небе, а видимый размер скопления около градуса
# (половина объектов внутри $0.4°$). Значит, бо́льшая часть разброса — ошибки измерения
# параллаксов, а не размер скопления.
#
# ## 6. Диаграмма «цвет — величина» и возраст
#
# 1. Берём объекты B ближе $15'$ к центру.
# 2. Читаем изохроны. Для сравнения с наблюдениями сдвигаем их абсолютные величины на модуль
# расстояния: $J = M_J + 5\lg(d/10\ \text{пк})$. Поглощение в сторону M67 мало, им пренебрегаем.
# 3. Скопление старое, смотрим возраста больше $10^9$ лет. От возраста зависит точка поворота
# и светимость субгигантов, от металличности — цвет ветви гигантов. Подбираем
# изохрону по ветви гигантов и красному сгущению: лучше всего подходит $Z = 0.008$. Рисуем
# её для трёх соседних возрастов.

# %%
J = df["Mag J"].values[k]
JH = J - df["Mag H"].values[k]

names = "Z age logage Mini Mact logL logTe logg Mbol U B V R I J H K FLUM".split()
iso = pd.read_csv(DATA + "iso.dat", sep="|", comment="#", header=None, names=names, dtype=str)
iso = iso.apply(pd.to_numeric, errors="coerce").dropna()
mu = 5 * np.log10(d / 10)

plt.figure(figsize=(7, 7))
plt.scatter(JH, J, s=6, c="k", label="M67, $\\rho < 15'$")
for la, style in [(9.55, "b--"), (9.65, "r-"), (9.75, "g:")]:
    t = iso[(iso["Z"] == 0.008) & (iso["logage"] == la)]
    plt.plot(t["J"] - t["H"], t["J"] + mu, style, label=f"lg t = {la}, Z = 0.008")
plt.xlim(-0.2, 1.1)
plt.ylim(18, 6)
plt.xlabel("$J-H$")
plt.ylabel("$J$")
plt.legend()
plt.show()

# turn-off: the bluest point of the main sequence on the chosen isochrone
t = iso[(iso["Z"] == 0.008) & (iso["logage"] == 9.65) & (iso["J"] > 1) & (iso["J"] < 5)]
j = np.argmin(t["J"] - t["H"])
print("точка поворота: J =", round(t["J"].iloc[j] + mu, 1), ", J - H =", round((t["J"] - t["H"]).iloc[j], 2))
print("возраст:", round(10 ** 9.65 / 1e9, 1), "млрд лет")

# %% [markdown]
# Изохрона $\lg t = 9.65$ проходит через точку поворота, ветвь гигантов и красное сгущение;
# соседние возраста заметно хуже ложатся на точку поворота и субгиганты.
#
# ## Ответ
#
# | Величина | Значение |
# |---|---|
# | Центр, выборка A (мода) | $\alpha = 132.827°$, $\delta = +11.804°$; от SIMBAD $1.3'$ |
# | Центр, выборка B (мода) | $\alpha = 132.832°$, $\delta = +11.793°$; от SIMBAD $1.5'$ |
# | Профиль $n(\rho)$ | монотонно падает от центра; половина объектов внутри $0.41°$ |
# | Параллакс (пик) | $1.154 \pm 0.006$ мсд |
# | Расстояние | $d \approx 870$ пк |
# | Размер в пределах $0.5°$ | $D \approx 15$ пк |
# | Разброс параллаксов | FWHM = 0.084 мсд ≈ $4°$ «глубины» против ~$1°$ на небе: в основном ошибки измерения |
# | Точка поворота ГП | $J \approx 12.3$, $J - H \approx 0.23$ |
# | Возраст | $\lg t = 9.65$, около 4.5 млрд лет |
