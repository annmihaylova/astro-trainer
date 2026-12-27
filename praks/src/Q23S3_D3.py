# %% [markdown]
# # Q23S3 · D3. Как выглядела схема?
#
# [Условие (PDF)](https://astroedu.ru/assets/problems/hq/2023/Q23S3D.pdf) · данные: интерактивный сервер жюри
# `http://dev.astroedu.ru:8000/blackbox` (файлов нет)
#
# Луч проходит перископ из двух зеркал, тонкую призму ($n = 1.42$, $\varphi = 20°$), тонкую линзу
# ($F = 150$ мм) и падает на экран в $d_3 = 130$ мм за линзой. Задаём высоту $y$ и угол $\theta$ луча,
# в ответ получаем высоту $y'$ на экране. Найти оптическое расстояние от источника до экрана,
# расстояние от призмы до линзы и размер призмы.
#
# Сервер жюри сейчас не отвечает. Ниже метод, функция запроса и проверка метода на имитации
# с придуманными параметрами. Все числа относятся к имитации.

# %%
import urllib.request
import numpy as np
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.optimize import curve_fit

# known parameters, mm and radians
n, phi, F, d3 = 1.42, np.radians(20), 150.0, 130.0
delta = (n - 1) * phi    # thin prism deviation
k = 1 - d3 / F

# %% [markdown]
# ## Метод
#
# В параксиальном приближении промежуток длины $d$ даёт $y \to y + d\,\theta$, линза
# $\theta \to \theta - y/F$, призма $\theta \to \theta \pm \delta$, $\delta = (n-1)\varphi$. Зеркала перископа
# только удлиняют путь. Пусть $d_1$ — оптическое расстояние от источника до призмы, $d_2$ — расстояние
# от призмы до линзы. Тогда на экране
#
# $$y' = k\,y + B\,\theta + C,\qquad k = 1 - \frac{d_3}{F},\quad B = k(d_1 + d_2) + d_3,\quad C = (k d_2 + d_3)\,\delta.$$
#
# Для луча мимо призмы $C = 0$. План:
#
# 1. Повторяем один запрос много раз и находим шум ответа.
# 2. При $\theta = 0$ сканируем $y$. Лучи через призму сдвинуты на $C$. Края призмы находим
#    делением пополам, их разность равна размеру призмы $h$.
# 3. Сканируем $y$ на разных $\theta$, берём лучи через призму и подгоняем $y' - ky = B\theta + C$. Тогда
#
# $$d_2 = \frac{C/\delta - d_3}{k}, \qquad L = d_1 + d_2 + d_3 = \frac{B - d_3}{k} + d_3.$$
#
# ## Запрос к серверу
#
# Сервер возвращает число (мм) или `no image`, вместо него записываем `nan`. В ноутбуке функция не вызывается.

# %%
def query_server(y, theta):
    url = "http://dev.astroedu.ru:8000/blackbox?y=" + str(y) + "&theta=" + str(theta)
    ans = urllib.request.urlopen(url, timeout=10).read().decode().strip()
    try:
        return float(ans)
    except ValueError:
        return np.nan   # "no image"

# %% [markdown]
# ## Имитация
#
# Придуманные параметры: $d_1 = 450$ мм, $d_2 = 180$ мм, призма на высотах от $-6$ до $+9$ мм
# (размер 15 мм) отклоняет вниз, радиус линзы 40 мм, шум ответа 0.05 мм.

# %%
np.random.seed(0)

def query_sim(y, theta):
    t = np.radians(theta)
    y1 = y + 450 * t                     # at the prism
    if -6 <= y1 <= 9:
        t = t - delta
    y2 = y1 + 180 * t                    # at the lens
    if abs(y2) > 40:
        return np.nan
    return y2 + d3 * (t - y2 / F) + 0.05 * np.random.randn()

query = np.vectorize(query_sim)   # with a working server: np.vectorize(query_server)

# %%
sig = np.std(query(np.zeros(50), np.zeros(50)))
print("шум ответа:", round(sig, 3), "мм")

# %% [markdown]
# Луч прошёл через призму, если $y' - ky$ при $\theta = 0$ заметно отличается от нуля. Края уточняем до 0.001 мм.

# %%
def through(y):
    return abs(query(y, 0) - k * y) > 10 * sig

ys = np.arange(-40, 41, 1.0)
ins = np.array([through(y) for y in ys])
edges = []
for i in np.where(ins[1:] != ins[:-1])[0]:
    a, b = ys[i], ys[i + 1]
    while b - a > 0.001:
        m = (a + b) / 2
        a, b = (m, b) if through(m) == ins[i] else (a, m)
    edges.append((a + b) / 2)
h = edges[1] - edges[0]
print("края призмы:", round(edges[0], 3), "и", round(edges[1], 3), "мм, h =", round(h, 3), "мм")

# %% [markdown]
# Берём $\theta$ от $-2°$ до $2°$. На каждом угле большинство лучей идёт мимо призмы, их уровень даёт медиана.
# Лучи через призму сдвинуты от него на $C$.

# %%
TH, U = [], []
for th in np.arange(-2, 2.01, 0.25):
    u_ = query(ys, th) - k * ys
    good = np.abs(u_ - np.nanmedian(u_)) > 10 * sig
    TH += [np.radians(th)] * good.sum()
    U += list(u_[good])
TH, U = np.array(TH), np.array(U)

def lin(t, B, C):
    return B * t + C

(B, C), pcov = curve_fit(lin, TH, U)
dB, dC = np.sqrt(np.diag(pcov))
d2, dd2 = (C / -delta - d3) / k, dC / delta / k
L, dL = (B - d3) / k + d3, dB / k

plt.figure(figsize=(8, 4))
plt.plot(np.degrees(TH), U, "o", ms=3)
plt.plot(np.degrees(TH), lin(TH, B, C), "r")
plt.xlabel(r"$\theta$, °")
plt.ylabel("$y' - k y$, мм")
plt.show()
print("L =", round(L, 1), "±", round(dL, 1), "мм (заложено 760)")
print("d2 =", round(d2, 1), "±", round(dd2, 1), "мм (заложено 180)")

# %% [markdown]
# $C < 0$, призма отклоняет вниз, поэтому в $d_2$ взято $-\delta$. Заложенные параметры восстановились
# в пределах погрешностей. С работающим сервером достаточно заменить `query_sim` на `query_server`.
#
# ## Ответ
#
# Настоящих чисел нет, сервер жюри не отвечает. Для имитации:
#
# | Величина | Найдено | Заложено |
# |---|---|---|
# | Оптическое расстояние источник — экран $L$ | $759.8 \pm 1.0$ мм | 760 мм |
# | Расстояние призма — линза $d_2$ | $179.9 \pm 0.2$ мм | 180 мм |
# | Размер призмы $h$ | $15.001 \pm 0.001$ мм | 15 мм |
#
# Погрешности $L$ и $d_2$ из подгонки, у $h$ это шаг деления пополам.
