# %% [markdown]
# # Q25S1 · D3. Трясти надо
#
# [Условие (PDF)](https://astroedu.ru/assets/problems/hq/2025/Q25S1D.pdf) · данные: `cluster.tsv`,
# кривые полос Gaia `passband.dat` и их описание `ReadMe`
# ([страница Gaia DR3 passbands](https://www.cosmos.esa.int/web/gaia/dr3-passbands))
#
# Дан каталог Gaia DR3 для членов рассеянного скопления: вероятность членства, координаты,
# параллакс и величины $G$, $G_{BP}$, $G_{RP}$. Нужно для чёрного тела рассчитать
# $G_{BP} - G$ и $BC_G$, построить диаграмму цвет — величина, сказать о возрасте скопления
# и оценить покраснения.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"

DATA = ""  # folder with the task files

# %% [markdown]
# ## 1) Чёрное тело в полосах Gaia
#
# 1. Прочитаем кривые пропускания полос, названия столбцов берём из `ReadMe`.
#    Значение 99.99 означает нулевое пропускание.

# %%
pb = pd.read_csv(DATA + "passband.dat", sep=r"\s+", header=None,
                 names=["lam", "G", "e_G", "BP", "e_BP", "RP", "e_RP"])
pb = pb.replace(99.99, 0.0)
lam = pb["lam"].values  # nm

# %% [markdown]
# 2. Приёмник считает фотоны (энергия $hc/\lambda$), поэтому в полосе с пропусканием $\psi(\lambda)$
#    число отсчётов
#
#    $$N \propto \int B_\lambda(T)\,\frac{\lambda}{hc}\,\psi(\lambda)\,d\lambda
#    \propto \sum \frac{\psi(\lambda)}{\lambda^4}\,\frac{\Delta\lambda}{\exp\frac{hc}{\lambda kT} - 1},$$
#
#    а величина $m = -2.5\lg N + C$. Здесь $hc/k = 1.439\cdot10^7$ нм·К.
#    Полное число фотонов чёрного тела $\propto T^3$, это болометрический «поток» в отсчётах.
#
# 3. Константы калибруем: у Веги ($10^4$ К) $G_{BP} - G = 0$,
#    у Солнца ($5800$ К) $BC_G = +0.06$.

# %%
def mag(band, T):
    # magnitude in a band up to a constant, photon counts
    T = np.atleast_1d(T)[:, None]
    return -2.5 * np.log10(np.sum(pb[band].values / lam**4 / np.expm1(1.439e7 / lam / T), axis=1))

def color(b1, b2, T):
    return mag(b1, T) - mag(b2, T) - (mag(b1, 1e4) - mag(b2, 1e4))

def BC_G(T):
    m_bol = -2.5 * np.log10(np.atleast_1d(T)**3)
    m_bol_sun = -2.5 * np.log10(5800.0**3)
    return (m_bol - mag("G", T)) - (m_bol_sun - mag("G", 5800)) + 0.06

T = np.linspace(3500, 40000, 300)
plt.figure(figsize=(8, 4))
plt.plot(T, color("BP", "G", T), label="$G_{BP} - G$")
plt.plot(T, BC_G(T), label="$BC_G$")
plt.xscale("log")
ticks = [4e3, 5e3, 7e3, 1e4, 1.5e4, 2e4, 3e4]
plt.xticks(ticks, [str(int(x / 1e3)) for x in ticks])
plt.xlabel("$T$, $10^3$ К")
plt.ylabel("зв. вел.")
plt.legend()
plt.show()

# %% [markdown]
# Цвет убывает с температурой. $BC_G$ максимальна около $9\cdot10^3$ К и падает для холодных
# и горячих звёзд: у них большая часть излучения уходит за пределы полосы $G$.
#
# ## 2) Диаграмма цвет — величина
#
# 1. Прочитаем каталог. Размер и яркость точки — по квадрату вероятности членства.

# %%
cl = pd.read_csv(DATA + "cluster.tsv", sep="\t", comment="#", skiprows=[9, 10])
BG = cl["BPmag"] - cl["Gmag"]
GR = cl["Gmag"] - cl["RPmag"]
w = cl["Prob"]**2

plt.figure(figsize=(7, 6))
plt.scatter(BG, cl["Gmag"], s=40 * w, alpha=w, color="C1")
plt.gca().invert_yaxis()
plt.xlabel("$G_{BP} - G$")
plt.ylabel("$G$")
plt.show()

# %% [markdown]
# Видны кусок главной последовательности и ветвь красных гигантов. Гигантов много,
# значит, скопление старое.
#
# 2. Грубо оценим возраст: посчитаем цвет Солнца в нашей модели и найдём, где на диаграмме
#    звёзды такого цвета.

# %%
print("(G_BP - G) Солнца =", round(color("BP", "G", 5800)[0], 2))

# %% [markdown]
# Цвет $0.29$ попадает в облако около точки поворота. Значит, там сейчас звёзды, похожие на
# Солнце, и возраст скопления близок к времени жизни Солнца на главной последовательности:
# очень грубо **10 млрд лет**. Покраснение могло бы сдвинуть точку поворота, но в пункте 3
# окажется, что оно мало.
#
# ## 3) Покраснение
#
# 1. Построим двухцветную диаграмму и на ней линию чёрных тел.

# %%
Tl = np.linspace(3000, 40000, 300)
plt.figure(figsize=(7, 6))
plt.plot(color("BP", "G", Tl), color("G", "RP", Tl), label="чёрное тело")
plt.scatter(BG, GR, s=40 * w, alpha=w, color="C1", label="звёзды скопления")
plt.xlabel("$G_{BP} - G$")
plt.ylabel("$G - G_{RP}$")
plt.axis("equal")
plt.legend()
plt.show()

# %% [markdown]
# Модельная кривая лежит ниже и правее звёзд. Определить поглощение по ней нельзя
# (модель недостаточно точна), но можно заключить, что оно мало:
# $E(G_{BP} - G) \sim 0$, $E(G - G_{RP}) \sim 0$.
#
# Скопление находится в Орионе ($\approx 5.5^h$; $0°$), недалеко от плоскости Галактики,
# но в стороне антицентра: по-видимому, мы смотрим в «окно» поглощения. Это скопление Berkeley 20.
#
# ## Ответ
#
# | Пункт | Результат |
# |---|---|
# | 1) $G_{BP}-G$, $BC_G$ | графики выше; калибровка по Веге ($10^4$ К) и по Солнцу ($BC_{G,\odot} = +0.06$) |
# | 2) Возраст | скопление старое: много красных гигантов; грубо 10 млрд лет |
# | 3) Покраснение | $E(G_{BP}-G) \sim 0$, $E(G-G_{RP}) \sim 0$: направление в антицентр, «окно» поглощения |
