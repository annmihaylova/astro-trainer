# %% [markdown]
# # Q26S3 · D3. Танъюань Рассела
#
# [Условие (PDF)](https://astroedu.ru/assets/problems/hq/2026/Q26S3D.pdf) · данных нет, был HTTP API
# `dev.astroedu.ru:8000/satellite`
#
# Спутник движется по круговой орбите с неизвестными высотой $h$, наклонением $i$, долготой узла
# $\Omega$ и аргументом широты $u_0$ на эпоху $t_0$. Сервер жюри отдавал текущие азимут и высоту
# спутника для наблюдателя в Москве. Нужно найти параметры орбиты.
#
# **Сервер жюри сейчас не отвечает**, поэтому ниже метод, функция запроса и короткая проверка
# метода на имитации сервера с придуманными параметрами. Все числа относятся к имитации.

# %%
import json
import urllib.request
import numpy as np
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.optimize import curve_fit
import astropy.units as u
from astropy.time import Time
from astropy.utils import iers

iers.conf.auto_download = False  # offline run: use the tables shipped with astropy

# %% [markdown]
# ## Метод
#
# 1. Спрашиваем сервер каждые 20 с в течение 3 ч (два витка низкого спутника) и записываем время
# запроса по своим (точным) часам.
# 2. Модель. Радиус орбиты $r = R_\oplus + h$, аргумент широты $u = u_0 + n(t - t_0)$,
# $n = \sqrt{GM_\oplus/r^3}$. В экваториальной системе
#
# $$\vec r = r\,(\cos\Omega\cos u - \sin\Omega\sin u\cos i,\ \ \sin\Omega\cos u + \cos\Omega\sin u\cos i,\ \ \sin u\sin i).$$
#
# 3. Наблюдатель на широте $\varphi$ поворачивается вместе с Землёй, его положение задаёт местное
# звёздное время $s$: $\vec R = R_\oplus(\cos\varphi\cos s,\ \cos\varphi\sin s,\ \sin\varphi)$. Вектор на спутник
# $\vec\rho = \vec r - \vec R$ проецируем на местные оси «восток, север, зенит» и получаем
# единичный вектор направления.
# 4. Азимут и высоту с сервера тоже переводим в единичный вектор и подгоняем четыре параметра
# `curve_fit` по компонентам этих векторов (так не мешает переход азимута через 360°).
# Начальное приближение ищем перебором по грубой сетке.
#
# ## Запрос к серверу
#
# Формат ответа не сохранился; предполагаем JSON с полями `az` и `alt` в градусах. В ноутбуке
# функция не вызывается.

# %%
def query_server():
    t = Time.now()
    with urllib.request.urlopen("http://dev.astroedu.ru:8000/satellite", timeout=5) as r:
        data = json.loads(r.read().decode())
    return t, data["az"], data["alt"]

# %% [markdown]
# ## Модель

# %%
GM, RE = 398600.4, 6378.0  # km^3/s^2, km
phi = np.radians(55.7558)
t0 = Time("2026-02-15T12:00:00")
s0 = t0.sidereal_time("mean", longitude=37.6173 * u.deg).rad  # local sidereal time at t0
w = 2 * np.pi / 86164.1  # Earth rotation, rad/s

def model(dt, h, i, Om, u0):
    # unit vectors (east, north, zenith) to the satellite, stacked into one array
    i, Om, u0 = np.radians([i, Om, u0])
    r = RE + h
    uu = u0 + np.sqrt(GM / r ** 3) * dt
    x = r * (np.cos(Om) * np.cos(uu) - np.sin(Om) * np.sin(uu) * np.cos(i))
    y = r * (np.sin(Om) * np.cos(uu) + np.cos(Om) * np.sin(uu) * np.cos(i))
    z = r * np.sin(uu) * np.sin(i)
    s = s0 + w * dt
    rx, ry, rz = x - RE * np.cos(phi) * np.cos(s), y - RE * np.cos(phi) * np.sin(s), z - RE * np.sin(phi)
    E = -np.sin(s) * rx + np.cos(s) * ry
    N = -np.sin(phi) * np.cos(s) * rx - np.sin(phi) * np.sin(s) * ry + np.cos(phi) * rz
    Z = np.cos(phi) * np.cos(s) * rx + np.cos(phi) * np.sin(s) * ry + np.sin(phi) * rz
    rho = np.sqrt(E ** 2 + N ** 2 + Z ** 2)
    return np.r_[E, N, Z] / np.r_[rho, rho, rho]

def to_vec(az, alt):
    # azimuth from north to east, degrees -> unit vector (east, north, zenith)
    az, alt = np.radians(az), np.radians(alt)
    return np.r_[np.cos(alt) * np.sin(az), np.cos(alt) * np.cos(az), np.sin(alt)]

# %% [markdown]
# ## Имитация
#
# Придуманный спутник: $h = 550$ км, $i = 53^\circ$, $\Omega = 120^\circ$, $u_0 = 40^\circ$, шум ответа
# $0.05^\circ$. Высота спутника бывает и отрицательной: сервер всё равно отдаёт направление.

# %%
np.random.seed(0)
p_true = [550, 53, 120, 40]
dt = np.arange(0, 3 * 3600, 20.0)  # s from t0
E, N, Z = model(dt, *p_true).reshape(3, -1)
az = np.degrees(np.arctan2(E, N)) % 360 + np.random.normal(0, 0.05, dt.size)
alt = np.degrees(np.arcsin(Z)) + np.random.normal(0, 0.05, dt.size)
print(dt.size, "запросов")

# %% [markdown]
# ## Подгонка

# %%
data = to_vec(az, alt)

# coarse grid for the starting point
grid = [(h, i, Om, u0) for h in [300, 600, 1000, 2000, 5000, 10000, 20000, 36000]
        for i in range(10, 180, 20) for Om in range(0, 360, 30) for u0 in range(0, 360, 30)]
p0 = min(grid, key=lambda p: np.sum((model(dt, *p) - data) ** 2))

popt, pcov = curve_fit(model, dt, data, p0=p0)
perr = np.sqrt(np.diag(pcov))
popt[2:] %= 360
for nm, p, e, pt in zip(["h, км", "i, °", "Omega, °", "u0, °"], popt, perr, p_true):
    print(nm, "=", round(p, 3), "±", round(e, 3), "  (заложено", pt, ")")

plt.figure(figsize=(8, 4))
plt.plot(dt / 3600, alt, ".", ms=3, label="ответы сервера (имитация)")
plt.plot(dt / 3600, np.degrees(np.arcsin(model(dt, *popt).reshape(3, -1)[2])), "r", label="модель")
plt.xlabel("$t - t_0$, ч")
plt.ylabel("высота, °")
plt.legend()
plt.show()

# %% [markdown]
# Метод восстанавливает заложенные параметры с отклонением не больше $2\sigma$. С работающим
# сервером имитацию нужно заменить серией вызовов `query_server()`.
#
# ## Ответ
#
# Настоящих чисел нет: сервер жюри не отвечает. Для имитации метод дал:
#
# | Параметр | Найдено | Заложено |
# |---|---|---|
# | $h$ | $549.90 \pm 0.05$ км | 550 км |
# | $i$ | $52.992 \pm 0.004^\circ$ | $53^\circ$ |
# | $\Omega$ | $120.001 \pm 0.005^\circ$ | $120^\circ$ |
# | $u_0$ на $t_0$ = 2026-02-15 12:00 UTC | $39.994 \pm 0.005^\circ$ | $40^\circ$ |
