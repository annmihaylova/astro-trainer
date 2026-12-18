# %% [markdown]
# # Q23S2 · D2. Останусь светом вдалеке
#
# [Условие (PDF)](https://astroedu.ru/assets/problems/hq/2023/Q23S2D.pdf) · данные: `trails.jpg`, `atlas.pdf`
#
# Снимок звёздного неба с длинной выдержкой: звёзды оставили треки-дуги. Экспозицию начали
# 5 февраля в 20:20 UT, края кадра горизонтальны. Нужно найти координаты места съёмки
# и длительность выдержки.

# %%
import numpy as np
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.optimize import curve_fit
from astropy.coordinates import SkyCoord, FK5
from astropy.time import Time

DATA = ""  # folder with the task files

# %% [markdown]
# 1. **Опознаём звёзды.** Самый яркий трек — Процион, рядом Гомейза, ниже голова Гидры
# и Альфард, вверху β и δ Рака, у левого края конец трека Регула. Значит, север вверху, восток
# слева, и звёзды идут слева направо: начало трека — левый конец.
#
# Посередине кадра по высоте треки прямые и горизонтальные. Прямым трек бывает только на
# небесном экваторе (большой круг), а горизонтальным он будет, если камера смотрит точно на юг,
# на меридиан. Тогда «вверх» в кадре — это и к зениту, и к полюсу мира.
#
# 2. **Снимаем пиксельные координаты** начала и конца трека каждой звезды. `nan` — конец за краем кадра.

# %%
img = plt.imread(DATA + "trails.jpg")
ny, nx = img.shape[:2]

names = ["Процион", "Гомейза", "Альфард", "Регул", "β Cnc", "δ Cnc",
         "ζ Hya", "ε Hya", "δ Hya", "θ Hya", "α Mon", "λ Gem"]
ra_j2000 = ["07h39m18s", "07h27m09s", "09h27m35s", "10h08m22s", "08h16m31s", "08h44m41s",
            "08h55m24s", "08h46m47s", "08h37m39s", "09h14m22s", "07h41m15s", "07h18m06s"]
dec_j2000 = ["+05d13m30s", "+08d17m21s", "-08d39m31s", "+11d58m02s", "+09d11m08s", "+18d09m15s",
             "+05d56m44s", "+06d25m07s", "+05d42m14s", "+02d18m51s", "-09d33m04s", "+16d32m25s"]
# track start (x0, y0) and end (x1, y1), pixels
nan = np.nan
x0 = np.array([2493, 2742, 247, nan, 1745, 1177, 952, 1131, 1318, 548, 2459, 2925])
y0 = np.array([1121, 864, 2293, nan, 803, 31, 1058, 1022, 1084, 1353, 2328, 153])
x1 = np.array([3456, 3726, 1222, 364, 2659, 2087, 1875, 2048, 2231, 1493, 3421, nan])
y1 = np.array([1104, 829, 2261, 501, 797, 51, 1070, 1032, 1089, 1363, 2365, nan])
print("кадр", nx, "x", ny, "пикс")

# %% [markdown]
# 3. **Координаты звёзд на дату.** Год в условии не указан; берём 2022 г. (год съёмки по данным
# файла). Переводим координаты звёзд с J2000 на равноденствие даты: за 22 года прецессия сдвигает
# их на ~0.3°.

# %%
t0 = Time("2022-02-05 20:20:00")
stars = SkyCoord(ra_j2000, dec_j2000, frame="fk5").transform_to(FK5(equinox=t0))
ra, dec = stars.ra.rad, stars.dec.rad

# %% [markdown]
# 4. **Модель снимка.** Камера даёт центральную проекцию неба. Пусть в центр кадра смотрит точка
# с координатами $(\alpha_0, \delta_0)$, $f$ — фокусное расстояние в пикселях. Звезда $(\alpha, \delta)$
# попадает в точку $x = c_x - f\xi$, $y = c_y - f\eta$, где
#
# $$\xi = \frac{\cos\delta\sin(\alpha - \alpha_0)}{D},\quad
# \eta = \frac{\sin\delta\cos\delta_0 - \cos\delta\sin\delta_0\cos(\alpha - \alpha_0)}{D},\quad
# D = \sin\delta\sin\delta_0 + \cos\delta\cos\delta_0\cos(\alpha - \alpha_0).$$
#
# Центр кадра на меридиане, поэтому $\alpha_0$ в начале выдержки — местное звёздное время $s_0$.
# К концу выдержки небо поворачивается, и $\alpha_0$ растёт на $\Delta$. Подгоняем $s_0$,
# $\delta_0$, $f$ и $\Delta$ по всем концам треков.

# %%
cx, cy = nx / 2, ny / 2

def project(a, d, a0, d0, f):
    D = np.sin(d) * np.sin(d0) + np.cos(d) * np.cos(d0) * np.cos(a - a0)
    xi = np.cos(d) * np.sin(a - a0) / D
    eta = (np.sin(d) * np.cos(d0) - np.cos(d) * np.sin(d0) * np.cos(a - a0)) / D
    return cx - f * xi, cy - f * eta

s_ok, e_ok = ~np.isnan(x0), ~np.isnan(x1)

def model(_, s0, d0, f, delta):
    xs, ys = project(ra[s_ok], dec[s_ok], s0, d0, f)
    xe, ye = project(ra[e_ok], dec[e_ok], s0 + delta, d0, f)
    return np.concatenate([xs, ys, xe, ye])

measured = np.concatenate([x0[s_ok], y0[s_ok], x1[e_ok], y1[e_ok]])
popt, pcov = curve_fit(model, None, measured, p0=[np.radians(120), 0, 4600, np.radians(10)])
s0, d0, f, delta = popt
rms = np.sqrt(np.mean((model(None, *popt) - measured) ** 2))
print("f =", round(f), "пикс,  delta0 =", round(np.degrees(d0), 1), "°,  СКО точек", round(rms, 1), "пикс")

# %% [markdown]
# 5. Проверим, что модельные треки ложатся на снимок.

# %%
plt.figure(figsize=(10, 6.7))
plt.imshow(img)
for k in range(len(names)):
    x, y = project(ra[k], dec[k], s0 + np.linspace(0, delta, 50), d0, f)
    plt.plot(x, y, "r", lw=1)
    plt.text(np.nan_to_num(x0[k], nan=10), np.nan_to_num(y0[k], nan=y1[k]) - 30, names[k], color="yellow", fontsize=8)
plt.plot(x0, y0, "c+", ms=8)
plt.plot(x1, y1, "c+", ms=8)
plt.xlim(0, nx)
plt.ylim(ny, 0)
plt.xlabel("x, пикс")
plt.ylabel("y, пикс")
plt.show()

# %% [markdown]
# 6. **Долгота и выдержка.** Долгота — разность местного и гринвичского звёздного времени
# в начале выдержки. Выдержка — время, за которое небо повернулось на $\Delta$ (15.041° в час).

# %%
gmst = t0.sidereal_time("mean", "greenwich").deg
lon = (np.degrees(s0) - gmst) % 360
dt = np.degrees(delta) / 15.041 * 60
print("s0 =", round(np.degrees(s0) / 15, 3), "ч,  долгота", round(lon, 1), "° в. д.")
print("выдержка", round(dt, 1), "мин")

# %% [markdown]
# **Широта** по этому снимку не определяется. Горизонта в кадре нет, а при другой широте снимок
# был бы тем же самым, только камеру пришлось бы наклонить на другой угол: центр кадра на
# склонении $\delta_0 \approx 3°$ стоит на высоте $90° - \varphi + \delta_0$. Ясно лишь, что место
# в северном полушарии: камера смотрит на юг, и звёзды идут слева направо.
#
# ## Ответ
#
# | Величина | Значение |
# |---|---|
# | Долгота | $\lambda \approx 41.0° \pm 0.3°$ в. д. |
# | Широта | по снимку не определяется (северное полушарие) |
# | Звёздное время начала | $s_0 = 8^h08^m$ |
# | Выдержка | $45.2$ мин |
#
# Ошибка долготы — оценка: главное — неизвестный год (~0.25°) и искажения объектива.
