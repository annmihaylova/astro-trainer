# %% [markdown]
# # Q24S1 · D1. Облако точек
#
# [Условие (PDF)](https://astroedu.ru/assets/problems/hq/2024/Q24S1D.pdf) · данные: `rv.dat`
#
# Дан ряд лучевых скоростей одной компоненты двойной звезды на разные юлианские даты.
# Нужно найти период, орбитальную скорость компоненты и лучевую скорость системы.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.optimize import curve_fit
from astropy.timeseries import LombScargle

DATA = ""  # folder with the task files

# %% [markdown]
# 1. Прочитаем данные.

# %%
df = pd.read_csv(DATA + "rv.dat", sep=r"\s+", comment="#", names=["JD", "Vr"])
t, v = df["JD"].values, df["Vr"].values
print(len(df), "точек за", round(t.max() - t.min()), "сут")

# %% [markdown]
# 2. **Период.** Точки идут неравномерно, поэтому ищем период по периодограмме Ломба — Скаргла.
# Это аналог преобразования Фурье для неравномерных по времени данных: для каждого пробного
# периода к точкам подгоняется синусоида, и чем лучше она ложится, тем выше пик.

# %%
freq = np.linspace(1 / 200, 1 / 2, 200000)
power = LombScargle(t, v).power(freq)
P0 = 1 / freq[np.argmax(power)]

plt.figure(figsize=(8, 3))
plt.plot(1 / freq, power)
plt.xscale("log")
plt.xlabel("$P$, сут")
plt.ylabel("мощность")
plt.show()
print("P =", round(P0, 2), "сут")

# %% [markdown]
# 3. **Подгонка.** При круговой орбите и луче зрения в её плоскости
#
# $$V_r(t) = \gamma + K \sin\frac{2\pi (t - T_0)}{P},$$
#
# где $\gamma$ — лучевая скорость системы, $K$ — орбитальная скорость компоненты.
# Подгоним эту синусоиду к точкам, начав с найденного периода.

# %%
def model(t, P, K, gamma, T0):
    return gamma + K * np.sin(2 * np.pi * (t - T0) / P)

popt, pcov = curve_fit(model, t, v, p0=[P0, 40, v.mean(), t[0]])
P, K, gamma, T0 = popt
dP, dK, dgamma, _ = np.sqrt(np.diag(pcov))

# fold times with the found period
phase = ((t - T0) / P) % 1
ph = np.linspace(0, 1, 300)
plt.figure(figsize=(8, 4))
plt.scatter(phase, v, s=15, label="наблюдения")
plt.plot(ph, model(T0 + ph * P, *popt), "r", label="подгонка")
plt.xlabel("фаза")
plt.ylabel("$V_r$, км/с")
plt.legend()
plt.show()
print("P =", round(P, 3), "±", round(dP, 3), "сут")
print("K =", round(abs(K), 1), "±", round(dK, 1), "км/с")
print("gamma =", round(gamma, 1), "±", round(dgamma, 1), "км/с")

# %% [markdown]
# Все точки легли на одну синусоиду. Погрешности из подгонки.
#
# ## Ответ
#
# | Величина | Значение |
# |---|---|
# | Период $P$ | $46.114 \pm 0.006$ сут |
# | Орбитальная скорость компоненты $K$ | $47.4 \pm 0.1$ км/с |
# | Лучевая скорость системы $\gamma$ | $31.5 \pm 0.1$ км/с |
