# %% [markdown]
# # Q26S3 · D2. Дикая Утка по-пекински
#
# [Условие (PDF)](https://astroedu.ru/assets/problems/hq/2026/Q26S3D.pdf) · данные: `cluster.tsv`
#
# Дана выборка Gaia в круге радиусом $90'$ вокруг $\alpha = 01^h57^m41^s$, $\delta = +37^\circ47.1'$
# (там находится рассеянное скопление NGC 752). Нужно выделить скопление по собственным движениям
# и параллаксам, найти расстояние, построить карту и профиль плотности и проверить,
# сосредоточены ли яркие звёзды к центру.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.optimize import curve_fit
from astropy.coordinates import SkyCoord
from astropy.stats import sigma_clip

DATA = ""  # folder with the task files

# %% [markdown]
# 1. Прочитаем данные. Разделитель `;`, вторая строка с единицами. Звёзды без параллакса
# и собственного движения (пустые поля) убираем.

# %%
df = pd.read_csv(DATA + "cluster.tsv", sep=";", skiprows=[1], index_col=0)
df = df.apply(pd.to_numeric, errors="coerce").dropna().reset_index(drop=True)
print(len(df), "звёзд с полной астрометрией")

# %% [markdown]
# ## a) Диаграмма собственных движений
#
# 1. На диаграмме около $(9.8;\ -11.7)$ mas/год видно компактное сгущение: это скопление.
# Звёзды поля сидят около нуля. Выделим сгущение кругом радиусом 1 mas/год: центр круга
# несколько раз пересчитаем как медиану звёзд внутри него.

# %%
pm0 = np.array([9.8, -11.7])
for _ in range(10):
    sel = np.hypot(df["pmRA"] - pm0[0], df["pmDE"] - pm0[1]) < 1
    pm0 = np.array([df["pmRA"][sel].median(), df["pmDE"][sel].median()])
print("центр сгущения: (", round(pm0[0], 2), ";", round(pm0[1], 2), ") mas/год, звёзд в круге:", sel.sum())

fig, ax = plt.subplots(figsize=(6, 6))
ax.scatter(df["pmRA"], df["pmDE"], s=2, alpha=0.05, color="k")
ax.add_patch(plt.Circle(pm0, 1, fill=False, color="C3", label="выделенная область"))
ax.set_xlim(-5, 15)
ax.set_ylim(-17, 3)
ax.set_aspect("equal")
ax.set_xlabel(r"$\mu_\alpha\cos\delta$, mas/год")
ax.set_ylabel(r"$\mu_\delta$, mas/год")
ax.legend(loc="upper right")
plt.show()

# %% [markdown]
# ## b) Расстояние
#
# 1. Посмотрим на параллаксы звёзд из круга.

# %%
plx = df["Plx"][sel]
plt.figure(figsize=(8, 4))
plt.hist(plx, bins=np.arange(-1, 5, 0.05))
plt.xlabel(r"$\varpi$, mas")
plt.ylabel("число звёзд")
plt.show()

# %% [markdown]
# Большинство звёзд в узком пике около 2.25 mas, остальные — звёзды поля, случайно совпавшие
# по движению.
#
# 2. Пик выделим, отбрасывая точки дальше $3\sigma$ от среднего, пока они есть (`sigma_clip`).
# Расстояние $d = 1000/\langle\varpi\rangle$, ошибка среднего $\sigma/\sqrt{N}$.

# %%
good = ~sigma_clip(plx.values, sigma=3, maxiters=None).mask
lo, hi = plx.values[good].min(), plx.values[good].max()
mem = sel & (df["Plx"] >= lo) & (df["Plx"] <= hi)
p = df["Plx"][mem]
ep = p.std() / np.sqrt(len(p))
d = 1000 / p.mean()
print("группа:", round(lo, 2), "<= plx <=", round(hi, 2), "mas, членов скопления", mem.sum())
print("plx =", round(p.mean(), 3), "±", round(ep, 3), "mas")
print("d =", round(d), "±", round(d * ep / p.mean()), "пк")

# %% [markdown]
# Статистическая ошибка около 1 пк. Параллаксы Gaia имеют ещё систематическую ошибку нуль-пункта
# около 0.02 mas, она даёт $\pm4$ пк. Итог: $d = 443 \pm 4$ пк.
#
# ## c) Карта неба
#
# 1. Поле маленькое ($3^\circ$), поэтому рисуем плоские смещения от центра поля:
# $\xi = (\alpha - \alpha_0)\cos\delta_0$, $\eta = \delta - \delta_0$. Восток слева, ось $\xi$
# перевёрнута. Площадь кружка растёт с яркостью.

# %%
c0 = SkyCoord("01h57m41s", "+37d47.1m")
a0, d0 = c0.ra.deg, c0.dec.deg
xi = (df["RA_ICRS"].values - a0) * np.cos(np.radians(d0)) * 60  # arcmin
eta = (df["DE_ICRS"].values - d0) * 60
br = df["Gmag"] < 15
size = 4 * (15.5 - df["Gmag"]) ** 2

fig, ax = plt.subplots(figsize=(7, 7))
f = br & ~mem
ax.scatter(xi[f], eta[f], s=size[f], facecolor="none", edgecolor="gray", lw=0.6, label="поле")
f = br & mem
ax.scatter(xi[f], eta[f], s=size[f], color="C0", label="скопление")
ax.set_aspect("equal")
ax.invert_xaxis()
ax.set_xlabel(r"$\xi$ (к востоку), угл. мин")
ax.set_ylabel(r"$\eta$ (к северу), угл. мин")
ax.legend(loc="upper right")
plt.show()

# %% [markdown]
# Звёзды скопления собраны чуть западнее центра поля, но разбросаны широко: NGC 752 близкое
# и старое, поэтому большое на небе и рыхлое.
#
# ## d) Центр и профиль плотности
#
# 1. Центр скопления — медиана координат членов.

# %%
cx, cy = np.median(xi[mem]), np.median(eta[mem])
cc = SkyCoord(a0 + cx / 60 / np.cos(np.radians(d0)), d0 + cy / 60, unit="deg")
print("центр скопления:", cc.to_string("hmsdms", precision=0))
r = np.hypot(xi - cx, eta - cy)

# %% [markdown]
# 2. Плотность считаем в кольцах шириной $5'$, ошибка по Пуассону $\sqrt{N}$. Центр скопления
# сдвинут от центра поля на $9'$, поэтому кольца берём до $80'$: дальше они выходят за поле.

# %%
edges = np.arange(0, 81, 5)
rc = (edges[:-1] + edges[1:]) / 2
area = np.pi * (edges[1:] ** 2 - edges[:-1] ** 2)

def profile(s):
    N = np.histogram(r[s], edges)[0]
    return N / area, np.sqrt(np.maximum(N, 1)) / area

sig, esig = profile(mem)

# %% [markdown]
# 3. **Фон** — звёзды поля, случайно прошедшие отбор. Их число оценим по кольцу
# 2–4 mas/год вокруг сгущения в плоскости собственных движений (с теми же параллаксами):
# площадь кольца в 12 раз больше круга отбора. Делим на площадь поля.

# %%
dpm = np.hypot(df["pmRA"] - pm0[0], df["pmDE"] - pm0[1])
nbg = ((df["Plx"] >= lo) & (df["Plx"] <= hi) & (dpm > 2) & (dpm < 4)).sum() / 12
bg = nbg / (np.pi * 90 ** 2)
print("фон:", np.format_float_scientific(bg, 1), "звёзд/кв. мин")

# %% [markdown]
# 4. Радиус скопления характеризуем радиусом ядра $r_c$ из простой модели Кинга с этим фоном:
#
# $$\Sigma(r) = \Sigma_{bg} + \frac{\Sigma_0}{1 + (r/r_c)^2}.$$

# %%
def king(r, s0, rcore):
    return bg + s0 / (1 + (r / rcore) ** 2)

popt, pcov = curve_fit(king, rc, sig, p0=[0.15, 10], sigma=esig, absolute_sigma=True)
rcore, ercore = popt[1], np.sqrt(pcov[1, 1])
k = np.radians(1 / 60) * d  # pc per arcmin
print("r_c =", round(rcore, 1), "±", round(ercore, 1), "угл. мин =", round(rcore * k, 1), "±", round(ercore * k, 1), "пк")

rr = np.linspace(0.5, 80, 300)
plt.figure(figsize=(8, 5))
plt.errorbar(rc, sig, esig, fmt="o", capsize=2, label="члены скопления")
plt.plot(rr, king(rr, *popt), "C3", label="модель Кинга + фон")
plt.axhline(bg, color="gray", ls="--", label="фон")
plt.yscale("log")
plt.xlabel("$r$, угл. мин")
plt.ylabel(r"$\Sigma$, звёзд/кв. мин")
plt.legend()
plt.show()

# %% [markdown]
# В центре плотность членов скопления в сотни раз выше фона и падает с радиусом, но до фона
# не доходит даже на краю: внешняя граница скопления дальше $80'$ и по этим данным не находится.
#
# ## e) Яркие и слабые члены скопления
#
# 1. Делим членов по медиане $G$ на две равные группы и строим их профили.
# 2. Концентрацию сравниваем по медианному расстоянию от центра, его ошибка $\approx1.25\,\sigma_r/\sqrt{N}$.

# %%
Gm = df["Gmag"][mem].median()
bright = mem & (df["Gmag"] <= Gm)
faint = mem & (df["Gmag"] > Gm)

plt.figure(figsize=(8, 5))
for s, lab in [(bright, "яркие"), (faint, "тусклые")]:
    sg, esg = profile(s)
    plt.errorbar(rc, sg, esg, fmt="o-", capsize=2, label=lab)
    rm, erm = np.median(r[s]), 1.25 * np.std(r[s]) / np.sqrt(s.sum())
    print(lab, ":", s.sum(), "звёзд, медианное r =", round(rm, 1), "±", round(erm, 1), "угл. мин")
plt.yscale("log")
plt.xlabel("$r$, угл. мин")
plt.ylabel(r"$\Sigma$, звёзд/кв. мин")
plt.legend()
plt.show()

# %% [markdown]
# Профили совпадают в пределах ошибок. У ярких звёзд медианное расстояние до центра чуть меньше,
# но разница меньше $2\sigma$. Утверждать, что яркие звёзды концентрируются к центру, по этим
# данным нельзя.
#
# ## Ответ
#
# | Величина | Значение |
# |---|---|
# | Сгущение собственных движений | $(9.79;\ -11.83)$ mas/год, круг 1 mas/год |
# | Члены скопления (движение + параллакс 2.00–2.50 mas) | 282 |
# | Средний параллакс | $2.255 \pm 0.005$ mas |
# | Расстояние | $443 \pm 4$ пк |
# | Центр скопления | $\alpha = 01^h56^m53^s$, $\delta = +37^\circ48'$ |
# | Радиус ядра $r_c$ | $10.7 \pm 1.2'$ ($1.4 \pm 0.2$ пк) |
# | Внешний радиус | больше $80'$, по этим данным не определяется |
# | Яркие к центру? | значимой концентрации нет: медианы $r$ $23 \pm 2'$ и $28 \pm 2'$ |
