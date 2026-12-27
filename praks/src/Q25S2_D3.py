# %% [markdown]
# # Q25S2 · D3. Уверенность в завтрашнем дне
#
# [Условие (PDF)](https://astroedu.ru/assets/problems/hq/2025/Q25S2D.pdf) · данных нет
#
# Солнце всходило $N$ дней подряд. С какой вероятностью оно взойдёт в $(N+1)$-й день?
# Построить её для Мурманска и картой по широте и $N$, найти широты, где она падает быстрее всего
# и где 90-й восход подряд вероятнее 95 %, и разобрать случай «$N$ дней с восходами, потом $N$ без».

# %%
import numpy as np
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
import astropy.units as u
from astropy.time import Time
from astropy.coordinates import get_sun

# %% [markdown]
# ## Модель
#
# Восхода нет в полярный день и в полярную ночь, когда $|\delta| > 90° - |\varphi|$.
# Склонение Солнца берём на начало каждых суток 2025 года.

# %%
dec = get_sun(Time("2025-01-01") + np.arange(365) * u.day).dec.deg

def rises(phi):
    # True for days with a sunrise
    return np.abs(dec) < 90 - abs(phi)

# %% [markdown]
# За полярным кругом дни с восходами идут двумя сериями длиной $M_1$ и $M_2$, весной и осенью.
# Вероятность считаем по календарю. Берём все дни года, перед которыми было $N$ восходов подряд,
# и находим долю тех, в которые восход тоже есть. Серия длиной $M$ даёт $M - N + 1$ таких дней,
# и только в последний из них, сразу после серии, восхода нет:
#
# $$P(N) = \frac{\sum_k \max(M_k - N, 0)}{\sum_k \max(M_k - N + 1, 0)} \approx 1 - \frac{1}{M - N + 1}.$$
#
# Если восход каждый день, $P = 1$. Если $N$ больше самой длинной серии, вероятность не определена.

# %%
def runs(r):
    # lengths of series of sunrise days, the year is cyclic
    r = np.roll(r, -np.argmin(r))  # start from a day without sunrise
    M, n = [], 0
    for x in r:
        if x:
            n += 1
        elif n:
            M.append(n)
            n = 0
    if n:
        M.append(n)
    return np.array(M)

def P(r, N):
    if r.all():
        return np.ones(len(N))
    M = runs(r)[:, None]
    num = np.clip(M - N, 0, None).sum(axis=0)
    den = np.clip(M - N + 1, 0, None).sum(axis=0)
    return np.where(den > 0, num / np.maximum(den, 1), np.nan)

# %% [markdown]
# ## a) Мурманск

# %%
r_m = rises(68 + 58 / 60)
print("серии восходов:", runs(r_m), "дней; серии без восходов:", runs(~r_m), "дней")

N = np.arange(1, 140)
P_m = P(r_m, N)
plt.figure(figsize=(8, 4))
plt.plot(N, P_m)
plt.xlabel("$N$")
plt.ylabel("$P$")
plt.show()
for n in [1, 90, 130, 131]:
    print("N =", n, ": P =", round(P_m[n - 1], 3))

# %% [markdown]
# $P$ медленно убывает и обрывается к нулю, когда $N$ доходит до длины серии: дальше начинается
# полярный день или ночь.
#
# ## b) Карта по широте и $N$

# %%
lats = np.arange(-90, 90.01, 0.25)
Ns = np.arange(1, 184)
Pmap = np.array([P(rises(f), Ns) for f in lats])

fig, ax = plt.subplots(figsize=(8, 5))
im = ax.pcolormesh(Ns, lats, Pmap, shading="nearest", vmin=0, vmax=1)
ax.set_facecolor("lightgray")
plt.colorbar(im, label="$P$")
ax.set_xlabel("$N$")
ax.set_ylabel(r"широта $\varphi$, °")
ax.set_ylim(60, 90)
plt.show()

# %% [markdown]
# Показана северная полярная область. При $|\varphi| < 66.6°$ везде $P = 1$, а южное полушарие почти
# зеркально северному. Серым отмечено, где $N$ восходов подряд не бывает.
#
# ## c) Где уверенность падает быстрее всего
#
# $P \approx 1 - 1/(M - N + 1)$ падает тем быстрее, чем короче серия восходов $M$.

# %%
for f in [67, 70, 75, 80, 85, 89.5]:
    print(f"φ = {f:4}°: серии восходов {runs(rises(f))} дней")

# %% [markdown]
# К полюсу серии укорачиваются: на $85°$ около 25 дней, на $89.5°$ всего 2–3 дня. Поэтому быстрее всего
# уверенность падает около полюсов. Сразу за полярным кругом серии длятся почти полгода,
# а на более низких широтах $P = 1$ и не убывает.
#
# ## d) 90-й восход подряд с вероятностью больше 95 %
#
# Это восход в день $N + 1 = 90$, поэтому $N = 89$.

# %%
p89 = Pmap[:, 88]
good = lats[p89 > 0.95]  # NaN compares as False
print("P > 0.95 при", good.min(), "° ≤ φ ≤", good.max(), "°")

# %% [markdown]
# ## e) $N$ дней с восходами, затем $N$ дней без
#
# Для Мурманска перебираем окна из $2N$ дней: сначала $N$ с восходом, потом $N$ без.
# Искомая вероятность равна доле окон, после которых восход есть.

# %%
d = np.tile(r_m, 2).astype(int)  # cyclic year

def P_e(N):
    pattern = np.r_[np.ones(N), np.zeros(N)]
    good = hit = 0
    for s in range(365):
        if np.array_equal(d[s:s + 2 * N], pattern):
            good += 1
            hit += d[s + 2 * N]
    return hit / good if good else np.nan

Ne = np.arange(1, 100)
Pe = np.array([P_e(n) for n in Ne])

plt.figure(figsize=(8, 4))
plt.plot(Ne, Pe, "o", ms=3)
plt.xlabel("$N$")
plt.ylabel("$P$")
plt.show()
print("P = 1/2 при N =", Ne[Pe == 0.5], "; P = 1 при N =", Ne[Pe == 1], "; при N >", Ne[~np.isnan(Pe)].max(), "не определено")

# %% [markdown]
# Такое окно захватывает начало полярной ночи (50 дней) или полярного дня (54 дня).
#
# При $N < 50$ ни ночь, ни день ещё не кончились, и $P = 0$. При $N = 50$ кончается полярная ночь,
# а полярный день ещё идёт: $P = 1/2$. При $51 \le N \le 53$ подходит только полярный день,
# он не кончился, и $P = 0$. При $N = 54$ он кончается: $P = 1$. При $N > 54$ таких окон нет.
#
# ## Ответ
#
# | Пункт | Результат |
# |---|---|
# | a) | $P(N) \approx 1 - 1/(M - N + 1)$; в Мурманске серии восходов 130 и 131 день, $P(1) = 0.992$, $P(90) = 0.976$, $P(130) = 0.33$, $P(131) = 0$ |
# | b) | карта в решении: $P = 1$ при $\lvert\varphi\rvert < 66.6°$, за полярным кругом обрыв при $N \approx M(\varphi)$ |
# | c) | около полюсов: там серии восходов самые короткие |
# | d) | $\lvert\varphi\rvert \le 71.25°$ ($N = 89$) |
# | e) | для Мурманска: $P = 0$ при $N < 50$, $1/2$ при $N = 50$, $0$ при $51 \le N \le 53$, $1$ при $N = 54$, дальше не определено |
