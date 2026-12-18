# %% [markdown]
# # Q24S3 · D2. Снимай, пока молодой
#
# [Условие (PDF)](https://astroedu.ru/assets/problems/hq/2024/Q24S3D.pdf) · данные: `SAIskybrightness.tsv`
#
# Астроном снимает тусклую туманность (50 фотонов на пиксель в секунду) с полуночи до 4:00,
# а фон неба под утро сильно растёт. Нужно построить отношение сигнал/шум от времени, найти
# лучший момент остановки и во сколько раз лучше был бы тогда SNR.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.integrate import cumulative_trapezoid

DATA = ""  # folder with the task files

# %% [markdown]
# 1. Прочитаем данные: время от полуночи в сутках и яркость фона $B$. Съёмка началась
# в полночь, поэтому берём $t \ge 0$.

# %%
df = pd.read_csv(DATA + "SAIskybrightness.tsv", sep="\t")
df.columns = ["t", "B"]
df = df[df["t"] >= 0]

plt.figure(figsize=(8, 4))
plt.plot(df["t"] * 24, df["B"])
plt.yscale("log")
plt.xlabel("время от полуночи, ч")
plt.ylabel("$B$, фотонов/пикс/с")
plt.show()

# %% [markdown]
# Ночью фон около 900, с 1:30 начинаются сумерки, и к 4:00 он вырастает в $10^4$ раз.
#
# 2. **SNR.** За время $t$ на пиксель приходит $St$ фотонов от туманности и $\int_0^t B\,dt'$
# от неба. Для пуассоновского потока шум — корень из полного числа фотонов, поэтому
#
# $$\text{SNR}(t) = \frac{St}{\sqrt{St + \int_0^t B(t')\,dt'}}.$$
#
# При постоянном фоне $\text{SNR} \propto \sqrt t$, но когда фон быстро растёт, шум растёт
# быстрее сигнала. Интеграл посчитаем методом трапеций, время — в секундах.

# %%
S = 50
t = df["t"].values * 86400
Bint = cumulative_trapezoid(df["B"].values, t)  # integral from midnight to each later point
t = t[1:]
snr = S * t / np.sqrt(S * t + Bint)
h = t / 3600

plt.figure(figsize=(8, 4))
plt.plot(h, snr)
plt.xlabel("время окончания съёмки от полуночи, ч")
plt.ylabel("SNR")
plt.show()

# %% [markdown]
# 3. Найдём максимум и сравним с SNR в 4:00.

# %%
i = np.argmax(snr)
snr4 = snr[np.argmin(np.abs(h - 4))]
print("остановиться в t =", round(h[i], 2), "ч, SNR =", round(snr[i], 1))
print("в 4:00 SNR =", round(snr4, 1), ", это хуже в", round(snr[i] / snr4, 1), "раза")

# %% [markdown]
# $2.1$ ч — это 2:06. После этого фотоны рассвета приносят только шум, и SNR быстро падает.
# Шаг данных 2 минуты, так что момент найден с такой точностью.
#
# ## Ответ
#
# | Величина | Значение |
# |---|---|
# | Лучший момент остановки | около 2:06 |
# | SNR в этот момент | $\approx 136$ (на пиксель) |
# | SNR при остановке в 4:00 | $\approx 7.7$ |
# | Выигрыш | в $\approx 17.7$ раза |
