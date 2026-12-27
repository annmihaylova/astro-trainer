# %% [markdown]
# # Q24S2 · D3. Астрономическая башня
#
# [Условие (PDF)](https://astroedu.ru/assets/problems/hq/2024/Q24S2D.pdf) · данные: `MoonEarth_change5T1.jpg`
#
# На снимке аппарата Чанъэ-5Т1 видны обратная сторона Луны (тёмное пятно — Море Москвы) и вдали Земля.
# Найти расстояния от аппарата до Луны и до Земли и через сколько суток после съёмки на Земле
# наступило новолуние.

# %%
import numpy as np
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from PIL import Image

DATA = ""  # folder with the task files

# %%
img = Image.open(DATA + "MoonEarth_change5T1.jpg")
a = np.asarray(img.convert("L")).astype(float)

plt.figure(figsize=(7, 7))
plt.imshow(img)
plt.xlabel("x, пикс")
plt.ylabel("y, пикс")
plt.show()

# %% [markdown]
# ## Диаметры и фазы
#
# Освещённая часть диска состоит из половины круга и половины эллипса. Поперёк направления на Солнце её ширина
# равна полному диаметру $D$, а вдоль него — освещённому диаметру $D^\star$.
#
# Берём пиксели ярче 15 из 255 (чуть выше шума фона) и находим ширину пятна по всем направлениям $\theta$.
# Наибольшая ширина равна $D$, наименьшая $D^\star$. Фаза $F = D^\star/D$, фазовый угол $\Phi = \arccos(2F - 1)$.

# %%
y, x = np.nonzero(a > 15)
th = np.radians(np.arange(0, 180, 0.5))

res = {}
for name, k in [("Луна", x > 900), ("Земля", (x < 600) & (y < 700))]:
    # width of the lit spot along each direction
    w = np.array([np.ptp(x[k] * np.cos(t) + y[k] * np.sin(t)) for t in th])
    D, Ds = w.max(), w.min()
    res[name] = D, Ds
    print(name, ": D =", round(D), "пикс, D* =", round(Ds), "пикс, F =", round(Ds / D, 2),
          ", Φ =", round(np.degrees(np.arccos(2 * Ds / D - 1))), "°")

# %% [markdown]
# Край диска размыт, ширины известны с точностью около $\pm 2$ пикселей. Для маленькой Земли
# ($D \approx 100$ пикс) это 2 %.
#
# ## 1. Расстояния до Луны и до Земли
#
# Диск Луны крупнее диска Земли, поэтому аппарат близко к Луне. Углы малы, видимый диаметр пропорционален
# $R/x$, и отношение расстояний до Земли и до Луны
#
# $$\eta = \frac{x_\oplus}{x_\text{Л}} = \frac{R_\oplus}{R_\text{Л}} \cdot \frac{D_\text{Л}}{D_\oplus}.$$
#
# Масштаб снимка неизвестен. Аппарат рядом с Луной, поэтому $x_\oplus$ берём равным расстоянию
# Земля — Луна, $4\cdot10^5$ км. Из-за эксцентриситета орбиты Луны его точность около 5 %.

# %%
R_E, R_M = 6371, 1737
q = res["Луна"][0] / res["Земля"][0]
eta = R_E / R_M * q
deta = eta * 2 / res["Земля"][0]  # 2 px on the Earth diameter
x_E = 4e5
print("D_Луны / D_Земли =", round(q, 2), ",  η =", round(eta, 1), "±", round(deta, 1))
print("x_Земли ≈", int(x_E), "км,  x_Луны = x_Земли / η ≈", int(round(x_E / eta, -2)), "км")

# %% [markdown]
# ## 2. Ближайшее новолуние
#
# Аппарат близко к Луне, поэтому угол Солнце — Земля — Луна $\gamma \approx \Phi_\oplus$.
#
# Море Москвы лежит в северном полушарии Луны, север на снимке примерно сверху. Освещён левый нижний край,
# и для земного наблюдателя Луна растущая. После новолуния прошла доля $\gamma/360°$ синодического
# месяца, до следующего осталось
#
# $$\Delta t = 29.5^\text{d} \times \frac{360° - \gamma}{360°}.$$

# %%
D, Ds = res["Земля"]
gam = np.degrees(np.arccos(2 * Ds / D - 1))
dgam = np.degrees(2 * (2 / D) / np.sin(np.radians(gam)))  # from 2 px on D*
dt = 29.5 * (360 - gam) / 360
print("γ =", round(gam), "±", round(dgam), "°")
print("до новолуния:", round(dt, 1), "±", round(29.5 * dgam / 360, 1), "сут")

# %% [markdown]
# Снимок сделан 28 октября 2014 года, а новолуние наступило 22 ноября, через 25 суток.
#
# ## Ответ
#
# | Величина | Значение |
# |---|---|
# | $D_\text{Л}/D_\oplus$ на снимке | $7.0$ |
# | Фаза и фазовый угол Земли | $F_\oplus = 0.78$, $\Phi_\oplus \approx 56°$ |
# | $\eta = x_\oplus / x_\text{Л}$ | $25.8 \pm 0.5$ |
# | Расстояние аппарат — Земля | $x_\oplus \approx 4\cdot10^5$ км |
# | Расстояние аппарат — Луна | $x_\text{Л} \approx 1.5\cdot10^4$ км |
# | До ближайшего новолуния | $\Delta t \approx 25$ сут ($24.9 \pm 0.2$) |
