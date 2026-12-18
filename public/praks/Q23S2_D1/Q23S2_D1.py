# %% [markdown]
# # Q23S2 · D1. Все бегут, а он им светит
#
# [Условие (PDF)](https://astroedu.ru/assets/problems/hq/2023/Q23S2D.pdf) · данные: `V_BV.tsv`, `Teff2BCv.csv`
#
# Даны $V$ и $B-V$ звёзд рассеянного скопления на расстоянии 4.3 кпк с $E(B-V) = 0.12$.
# Нужно построить диаграмму «температура — светимость в полосе V», а затем по болометрической
# поправке и зависимости «масса — светимость» построить гистограмму масс звёзд с $L \le 10 L_\odot$.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"

DATA = ""  # folder with the task files

# %% [markdown]
# 1. Прочитаем данные.

# %%
df = pd.read_csv(DATA + "V_BV.tsv", sep="\t")
coef = pd.read_csv(DATA + "Teff2BCv.csv")
V, BV = df["V"].values, df["B-V"].values
print(len(df), "звёзд")

# %% [markdown]
# ## a) Диаграмма «температура — светимость в полосе V»
#
# 2. Исправим цвет за покраснение, $(B-V)_0 = (B-V) - E(B-V)$, и найдём температуру
#    по формуле Баллестероса из условия.
# 3. Поглощение $A_V = 3.1\,E(B-V)$, абсолютная величина $M_V = V - A_V - 5\lg(d/10\ \text{пк})$
#    и светимость $L_V/L_\odot = 10^{0.4(4.83 - M_V)}$.

# %%
E, d = 0.12, 4300
BV0 = BV - E
T = 4600 * (1 / (0.92 * BV0 + 1.7) + 1 / (0.92 * BV0 + 0.62))
MV = V - 3.1 * E - 5 * np.log10(d / 10)
LV = 10 ** (0.4 * (4.83 - MV))

plt.figure(figsize=(8, 5))
plt.scatter(T, LV, s=8)
plt.xscale("log")
plt.yscale("log")
plt.gca().invert_xaxis()
plt.xticks([4000, 5000, 6000, 7000, 8000, 9000], ["4000", "5000", "6000", "7000", "8000", "9000"])
plt.xlabel("$T$, K")
plt.ylabel("$L_V$, $L_\\odot$")
plt.show()
print("T от", round(T.min()), "до", round(T.max()), "K;  L_V от", round(LV.min(), 2), "до", round(LV.max()), "L_sun")

# %% [markdown]
# Видны главная последовательность (5000–7000 K) и ветвь гигантов правее и выше. Горячих ярких
# звёзд главной последовательности почти нет: скопление старое.
#
# ## b) Массы звёзд с $L \le 10 L_\odot$
#
# 4. Болометрическая поправка $BC_V = \sum_k c_k(\lg T)^k$, коэффициенты берём из таблицы для
#    своего класса температуры. Тогда $M_{bol} = M_V + BC_V$ и $L/L_\odot = 10^{0.4(4.74 - M_{bol})}$.

# %%
lgT = np.log10(T)
cls = np.where(lgT < 3.70, "class1", np.where(lgT < 3.90, "class2", "class3"))
BC = np.zeros_like(lgT)
for name in ["class1", "class2", "class3"]:
    c = coef[name].dropna().values
    m = cls == name
    BC[m] = sum(c[k] * lgT[m] ** k for k in range(len(c)))
L = 10 ** (0.4 * (4.74 - (MV + BC)))

# %% [markdown]
# 5. Отберём звёзды с $L \le 10 L_\odot$. Все они ярче $0.23 \cdot 0.43^{2.3} = 0.033 L_\odot$,
#    поэтому для них работает один кусок зависимости: $L = \mathfrak M^4$, то есть $\mathfrak M = L^{1/4}$.

# %%
sel = L <= 10
M = L[sel] ** 0.25

plt.figure(figsize=(8, 4))
plt.hist(M, bins=np.arange(0.55, 1.85, 0.05), edgecolor="k")
plt.xlabel("$\\mathfrak{M}$, $\\mathfrak{M}_\\odot$")
plt.ylabel("число звёзд")
plt.show()
print(sel.sum(), "звёзд; L от", round(L[sel].min(), 2), "L_sun;  масса от", round(M.min(), 2), "до", round(M.max(), 2),
      "M_sun, медиана", round(np.median(M), 2), "M_sun")

# %% [markdown]
# Больше всего звёзд около 0.75–0.85 $\mathfrak M_\odot$. Легче ~0.7 $\mathfrak M_\odot$ звёзд мало,
# потому что на 4.3 кпк они уже слабее предела фотометрии. Звёзды тяжелее точки поворота
# (~1.3 $\mathfrak M_\odot$) уже ушли с главной последовательности, и их массы по этой
# зависимости завышены.
#
# ## Ответ
#
# - a) Диаграмма выше: $T$ = 3700–9200 K, $L_V$ = 0.15–150 $L_\odot$.
# - b) Звёзд с $L \le 10 L_\odot$: 481, массы 0.60–1.75 $\mathfrak M_\odot$, медиана
#   0.97 $\mathfrak M_\odot$; гистограмма выше.
