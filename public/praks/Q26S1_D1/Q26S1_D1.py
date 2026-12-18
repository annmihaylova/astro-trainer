# %% [markdown]
# # Q26S1 · D1. Планета, спрятанная в шуме
#
# [Условие (PDF)](https://astroedu.ru/assets/problems/hq/2026/Q26S1D.pdf) · данные: `rv_star.dat`
#
# Около 140 измерений лучевой скорости солнцеподобной звезды (м/с) с двух спектрографов A и B.
# Нужно свести нули двух приборов, найти период по периодограмме Ломба — Скаргла, подогнать
# круговую и эллиптическую орбиты и оценить минимальную массу и большую полуось планеты.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.optimize import curve_fit
from scipy import stats
from astropy.timeseries import LombScargle
import astropy.units as u
from astropy.constants import G, M_sun, M_earth

DATA = ""  # folder with the task files

# %% [markdown]
# ## a) Ряд лучевых скоростей
#
# 1. Прочитаем данные. Время отсчитываем от BJD 2457000.

# %%
df = pd.read_csv(DATA + "rv_star.dat", sep=r"\s+", comment="#", names=["t", "v", "s", "inst"])
t, v, s = df["t"].values - 2457000, df["v"].values, df["s"].values
isA = (df["inst"] == "A").values
print(len(df), "измерений:", isA.sum(), "прибор A,", (~isA).sum(), "прибор B")

plt.figure(figsize=(8, 4))
plt.errorbar(t[isA], v[isA], s[isA], fmt="o", ms=3, label="прибор A")
plt.errorbar(t[~isA], v[~isA], s[~isA], fmt="o", ms=3, label="прибор B")
plt.xlabel("BJD − 2457000, сут")
plt.ylabel("$v_r$, м/с")
plt.legend()
plt.show()

# %% [markdown]
# Амплитуда изменений — несколько м/с, сравнима с ошибками: сигнал на глаз почти не виден.
# Точки B в среднем лежат выше точек A.
#
# ## b) Разница нулевых точек
#
# 2. Сравним взвешенные средние приборов (веса $1/\sigma_i^2$). В данных есть ещё сигнал
# планеты, поэтому ошибку среднего оценим по разбросу: $\mathrm{std}/\sqrt N$.

# %%
mA = np.average(v[isA], weights=1 / s[isA]**2)
mB = np.average(v[~isA], weights=1 / s[~isA]**2)
eAB = np.hypot(v[isA].std() / np.sqrt(isA.sum()), v[~isA].std() / np.sqrt((~isA).sum()))
print("B − A =", round(mB - mA, 2), "±", round(eAB, 2), "м/с")

# %% [markdown]
# Разница больше 5σ: нули приборов отличаются систематически. Вычтем из каждого прибора его
# среднее и дальше работаем с объединённым рядом.
#
# ## c) Периодограмма
#
# 3. Взвешенная периодограмма из условия — это `LombScargle` из `astropy` с ошибками `dy`
# (нормировка другая, но положение пиков то же). Ломб — Скаргл — аналог преобразования Фурье
# для неравномерных по времени данных: для каждого пробного периода к точкам подгоняется
# синусоида, и чем лучше она ложится, тем выше пик.

# %%
vc = np.where(isA, v - mA, v - mB)
f = np.linspace(1 / 2000, 1 / 1.5, 100000)
power = LombScargle(t, vc, s).power(f)

plt.figure(figsize=(8, 4))
plt.plot(1 / f, power, lw=0.8)
plt.xscale("log")
plt.xlabel("$P$, сут")
plt.ylabel("мощность")
plt.show()

# %% [markdown]
# ## d) Период
#
# 4. Период — положение главного пика. Ширина пика задаётся длиной ряда $T$, его полуширина
# $\Delta P \approx P^2/2T$. Это грубая оценка, точнее период даст подгонка в пункте f).

# %%
P = 1 / f[np.argmax(power)]
T = t.max() - t.min()
print("P =", round(P, 2), "±", round(P**2 / (2 * T), 1), "сут")

# %% [markdown]
# ## e) Фазовая кривая

# %%
phase = (t / P) % 1
plt.figure(figsize=(8, 4))
plt.errorbar(phase[isA], vc[isA], s[isA], fmt="o", ms=3, label="прибор A")
plt.errorbar(phase[~isA], vc[~isA], s[~isA], fmt="o", ms=3, label="прибор B")
plt.xlabel("фаза")
plt.ylabel("$v_r$ − нуль прибора, м/с")
plt.legend()
plt.show()

# %% [markdown]
# Видна волна с амплитудой около 3 м/с, общая для обоих приборов.
#
# ## f) Круговая орбита
#
# 5. Подгоняем $\hat v = K\sin\dfrac{2\pi(t - T_0)}{P} + \gamma_\text{A,B}$, у каждого прибора своя
# константа. `curve_fit` с `sigma=s` минимизирует как раз $\chi^2$ из условия. Период тоже
# оставляем свободным, ошибки — из `pcov`.

# %%
def circ(t, K, T0, P):
    return K * np.sin(2 * np.pi * (t - T0) / P)

# each instrument has its own zero point
fit_c = lambda t, K, T0, P, gA, gB: circ(t, K, T0, P) + np.where(isA, gA, gB)
pc, cc = curve_fit(fit_c, t, v, p0=[3, 40, P, mA, mB], sigma=s, absolute_sigma=True)
ec = np.sqrt(np.diag(cc))
chi_c = np.sum(((v - fit_c(t, *pc)) / s)**2)
print("K =", round(pc[0], 2), "±", round(ec[0], 2), "м/с")
print("T0 =", round(pc[1] + 2457000, 1), "±", round(ec[1], 1), "BJD")
print("P =", round(pc[2], 2), "±", round(ec[2], 2), "сут")
print("χ² =", round(chi_c, 1), ", χ²/ν =", round(chi_c / (len(v) - 5), 2))

# %% [markdown]
# ## g) Эллиптическая орбита
#
# 6. $\hat v = K\left[\cos(\nu + \omega) + e\cos\omega\right] + \gamma_\text{A,B}$. Истинную аномалию
# $\nu(t)$ находим так: средняя аномалия $M = 2\pi(t - T_p)/P$, уравнение Кеплера $E - e\sin E = M$
# решаем методом Ньютона, затем $\operatorname{tg}\frac{\nu}{2} = \sqrt{\frac{1+e}{1-e}}\operatorname{tg}\frac E2$.

# %%
def kep(t, K, e, w, Tp, P):
    M = 2 * np.pi * (t - Tp) / P
    E = M.copy()
    for _ in range(30):  # Newton iterations for Kepler's equation
        E = E - (E - e * np.sin(E) - M) / (1 - e * np.cos(E))
    nu = 2 * np.arctan(np.sqrt((1 + e) / (1 - e)) * np.tan(E / 2))
    return K * (np.cos(nu + w) + e * np.cos(w))

bounds = ([0, 0, -10, -100, 30, -20, -20], [20, 0.9, 10, 100, 45, 20, 20])
fit_e = lambda t, K, e, w, Tp, P, gA, gB: kep(t, K, e, w, Tp, P) + np.where(isA, gA, gB)
pe, ce = curve_fit(fit_e, t, v, p0=[3, 0.2, 2, 0, pc[2], mA, mB], sigma=s, absolute_sigma=True, bounds=bounds)
ee = np.sqrt(np.diag(ce))
chi_e = np.sum(((v - fit_e(t, *pe)) / s)**2)
print("K =", round(pe[0], 2), "±", round(ee[0], 2), "м/с")
print("e =", round(pe[1], 2), "±", round(ee[1], 2))
print("ω =", round(np.degrees(pe[2]) % 360), "±", round(np.degrees(ee[2])), "°")
print("P =", round(pe[4], 2), "±", round(ee[4], 2), "сут")
print("B − A =", round(pe[6] - pe[5], 2), "±", round(np.sqrt(ce[5, 5] + ce[6, 6] - 2 * ce[5, 6]), 2), "м/с")
print("χ² =", round(chi_e, 1), ", χ²/ν =", round(chi_e / (len(v) - 7), 2))

# %%
# both models on the folded data, instrument zero points removed
tm = np.linspace(0, pe[4], 500)
phase = (t / pe[4]) % 1
vz = v - np.where(isA, pe[5], pe[6])
plt.figure(figsize=(8, 4))
plt.errorbar(phase, vz, s, fmt="o", ms=3, alpha=0.6, label="данные")
plt.plot(tm / pe[4], circ(tm, *pc[:3]) + pc[3] - pe[5], "k--", label="круговая")  # same zero point as the data
plt.plot(tm / pe[4], kep(tm, *pe[:5]), "r", label="эллиптическая")
plt.xlabel("фаза")
plt.ylabel(r"$v_r - \gamma$, м/с")
plt.legend()
plt.show()

# %% [markdown]
# ## h) Круговая или эллиптическая?
#
# 7. У эллиптической модели на два параметра больше ($e$, $\omega$), поэтому её $\chi^2$ всегда
# меньше. Если орбита на самом деле круговая, разность $\Delta\chi^2$ распределена как $\chi^2$
# с двумя степенями свободы. Посчитаем, насколько вероятно случайно получить такое улучшение.

# %%
dchi = chi_c - chi_e
print("Δχ² =", round(dchi, 1), ", p =", np.format_float_scientific(stats.chi2.sf(dchi, 2), 1))
print("e / σ_e =", round(pe[1] / ee[1], 1))

# %% [markdown]
# Улучшение на $\Delta\chi^2 \approx 27$ случайно получается с вероятностью порядка $10^{-6}$,
# у эллипса $\chi^2/\nu \approx 1$ (описывает данные до уровня шума), а у круга заметно больше.
# Эксцентриситет $e \approx 0.23$ отличен от нуля примерно на $5\sigma$: орбита уверенно некруговая.
#
# ## i) Минимальная масса и большая полуось
#
# 8. Звезда солнечного типа, $M_\star = 1\ M_\odot$. Большая полуось из III закона Кеплера,
# масса — из амплитуды $K$ (в м/с!):
#
# $$a = \left(\frac{GM_\star P^2}{4\pi^2}\right)^{1/3},\qquad
# m\sin i = K\sqrt{1-e^2}\left(\frac{P}{2\pi G}\right)^{1/3} M_\star^{2/3}.$$
#
# Масса минимальная, потому что измеряется только $m\sin i$. Ошибка в основном от $K$.

# %%
K, e, P = pe[0] * u.m / u.s, pe[1], pe[4] * u.day
a = (G * M_sun * P**2 / (4 * np.pi**2))**(1 / 3)
m = (K * np.sqrt(1 - e**2) * (P / (2 * np.pi * G))**(1 / 3) * M_sun**(2 / 3) / M_earth).decompose()
print("a =", round(a.to(u.au).value, 3), "а. е.")
print("m sin i =", round(m.value, 1), "±", round(m.value * ee[0] / pe[0], 1), "M_Земли")

# %% [markdown]
# ## j) Что это за планета
#
# Минимальная масса около 15 масс Земли — это масса Нептуна (17 $M_\oplus$), в двадцать раз
# меньше Юпитера. Орбита с $a \approx 0.22$ а. е. и периодом 37 суток лежит внутри орбиты Меркурия.
# Значит, это **тёплый нептун** на умеренно вытянутой орбите. На горячий юпитер не похож:
# масса в сотни раз меньше, а период в десять раз длиннее типичных 3–5 суток.
#
# ## Ответ
#
# | Величина | Значение |
# |---|---|
# | Разность нулей B − A | $1.9 \pm 0.2$ м/с (из подгонки эллиптической орбиты) |
# | Период | $P = 37.45 \pm 0.05$ сут |
# | Круговая орбита | $K = 2.86 \pm 0.13$ м/с, $T_0 = 2457041.7 \pm 0.6$ BJD, $\chi^2/\nu = 1.17$ |
# | Эллиптическая орбита | $K = 3.02 \pm 0.14$ м/с, $e = 0.23 \pm 0.05$, $\omega = 124 \pm 12°$, $\chi^2/\nu = 0.99$ |
# | Круговая vs эллипс | $\Delta\chi^2 = 26.6$, $p = 1.7\cdot10^{-6}$: орбита некруговая |
# | Большая полуось | $a = 0.219$ а. е. |
# | Минимальная масса | $m\sin i = 15.3 \pm 0.7\ M_\oplus$ |
# | Тип | тёплый нептун |
