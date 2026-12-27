# %% [markdown]
# # Q23S1 · D13. Локальный объём
#
# [Условие (PDF)](https://astroedu.ru/assets/problems/hq/2023/Q23S1D.pdf) · данные: `LVG.xlsx`
#
# Для групп галактик вокруг Местной группы даны галактические координаты $l, b$, модуль расстояния
# $\mu$, поглощение $A$ и гелиоцентрическая лучевая скорость. Найти радиус и объём области, которую
# покрывают эти группы, и постоянную Хаббла с ошибкой.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.optimize import curve_fit
from astropy.coordinates import SkyCoord
import astropy.units as u

DATA = ""  # folder with the task files

# %%
df = pd.read_excel(DATA + "LVG.xlsx").iloc[:, :8]
df.columns = ["name", "group", "const", "l", "b", "mu", "A", "Vh"]
print(len(df), "групп")
df.head()

# %% [markdown]
# ## Расстояния
#
# Модуль $\mu$ включает поглощение, истинный модуль равен $\mu - A$:
#
# $$D = 10^{\,0.2(\mu - A) + 1}\ \text{пк}.$$

# %%
D = 10 ** (0.2 * (df["mu"] - df["A"]) + 1) / 1e6   # Mpc

# %% [markdown]
# ## a) Радиус и объём области
#
# Радиус равен расстоянию до самой далёкой группы, объём считаем как у шара. Модули даны с шагом
# 0.1 зв. вел. Половина шага даёт ошибку расстояния $0.2\ln 10 \cdot 0.05 \approx 2.3\,\%$,
# относительная ошибка объёма втрое больше.

# %%
R = D.max()
dR = R * 0.2 * np.log(10) * 0.05
V = 4 / 3 * np.pi * R**3
print("самая далёкая группа:", df.loc[D.idxmax(), "group"])
print("R =", round(R, 1), "±", round(dR, 1), "Мпк")
print("V =", round(V / 1e4, 1), "±", round(3 * V * dR / R / 1e4, 1), "· 10^4 Мпк^3")

# %% [markdown]
# ## b) Постоянная Хаббла
#
# Переводим скорости в систему Местной группы. Солнце движется к апексу $(93°, -4°)$ со скоростью
# 316 км/с, поэтому к группе оно приближается со скоростью $316\cos\theta$, где $\theta$ — угол
# между группой и апексом:
#
# $$V_{LG} = V_{r\odot} + 316\cos\theta\ \text{км/с}.$$

# %%
gal = SkyCoord(l=df["l"].values * u.deg, b=df["b"].values * u.deg, frame="galactic")
apex = SkyCoord(l=93 * u.deg, b=-4 * u.deg, frame="galactic")
V = df["Vh"] + 316 * np.cos(gal.separation(apex).rad)

# %% [markdown]
# Закон Хаббла работает, когда пекулярные скорости малы по сравнению с $HD$. Поэтому убираем группы
# ближе 5 Мпк, где $HD \lesssim 400$ км/с, как и пекулярные скорости. Убираем и группы в ядре
# скопления Девы, ближе 10° к M87 ($l = 283.8°$, $b = 74.5°$): их скорости связаны с движением
# внутри скопления.

# %%
virgo = SkyCoord(l=283.8 * u.deg, b=74.5 * u.deg, frame="galactic")
near = D < 5
core = gal.separation(virgo).deg < 10
use = ~near & ~core
print("ближе 5 Мпк:", ", ".join(df.loc[near, "group"]))
print("ядро Девы:", ", ".join(df.loc[core, "group"]))

# %%
def hubble(D, H):
    return H * D

popt, pcov = curve_fit(hubble, D[use], V[use])
H, dH = popt[0], np.sqrt(pcov[0, 0])

dd = np.linspace(0, 18, 10)
plt.figure(figsize=(8, 4))
plt.scatter(D[use], V[use], s=20, label="использованы")
plt.scatter(D[~use], V[~use], s=20, marker="x", label="исключены")
plt.plot(dd, H * dd, "r", label="$V = HD$")
plt.xlabel("$D$, Мпк")
plt.ylabel("$V_{LG}$, км/с")
plt.legend()
plt.show()
print("H =", round(H), "±", round(dH), "км/с/Мпк по", use.sum(), "группам")
print("использованы:", ", ".join(df.loc[use, "group"]))

# %% [markdown]
# Точки разбросаны вокруг прямой на несколько сотен км/с из-за пекулярных скоростей и ошибок
# расстояний. Значение $H$ заметно больше современного $H_0 \approx 70$ км/с/Мпк.
#
# ## Ответ
#
# | Величина | Значение |
# |---|---|
# | Радиус области $R$ | $17.4 \pm 0.4$ Мпк (до группы NGC 3245) |
# | Объём $V = \frac43\pi R^3$ | $(2.2 \pm 0.2)\cdot 10^4$ Мпк³ |
# | Постоянная Хаббла | $H = 102 \pm 5$ км/с/Мпк (43 группы) |
#
# Для $H$ использованы все группы, кроме пяти ближайших и пяти групп ядра Девы. Список есть в решении.
