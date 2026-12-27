# %% [markdown]
# # Q27S1 · D1. Головы и хвосты
#
# [Условие (PDF)](https://astroedu.ru/assets/problems/hq/2027/Q27S1D.pdf) · данные: `kometovoye.csv`
#
# Дан каталог комет с элементами орбит $e, a, i, \Omega, \omega$ и элементы орбиты Юпитера.
# Посчитать параметр Тиссерана $T_J$, разбить кометы на динамические классы, найти MOID (минимальное
# расстояние между орбитами кометы и Юпитера) и посмотреть, как он связан с $T_J$.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.optimize import minimize

DATA = ""  # folder with the task files

# %% [markdown]
# Имена в каталоге повторяются, а у части комет их нет, поэтому добавляем номер строки.

# %%
df = pd.read_csv(DATA + "kometovoye.csv")
df["name"] = df["name"].fillna("без имени")
df["label"] = df["name"] + " #" + df.index.astype(str)
print(len(df), "комет, из них e < 1:", (df.e < 1).sum(), ", e = 1:", (df.e == 1).sum(), ", e > 1:", (df.e > 1).sum())

# %% [markdown]
# ## 1) Параметр Тиссерана
#
# $T_J$ берём по формуле из условия для $e < 1$, период по третьему закону Кеплера:
# $P = a^{3/2}$ лет при $a$ в а.е.

# %%
aJ, eJ, iJ, OmJ, wJ = 5.204, 0.0489, 1.303, 100.46, 273.87

el = df[df.e < 1].copy()
el["TJ"] = aJ / el.a + 2 * np.sqrt(el.a / aJ * (1 - el.e**2)) * np.cos(np.radians(el.i))
el["P"] = el.a**1.5

imax, imin = el.TJ.idxmax(), el.TJ.idxmin()
print("наибольший T_J =", round(el.TJ[imax], 3), ":", el.label[imax])
print("наименьший T_J =", round(el.TJ[imin], 3), ":", el.label[imin])

# %% [markdown]
# ## 2) Динамические классы
#
# Отдельно считаем кометы, которые не подходят ни под одно правило условия:
# $T_J > 3$; $2 < T_J < 3$ при $P > 20$ лет; $e = 1$, для которых $a$ не задано.

# %%
def classify(r):
    if r.e > 1:
        return "гиперболические"
    if r.e < 1 and 2 < r.TJ < 3 and r.P < 20:
        return "JFC"
    if r.e < 1 and r.TJ < 2 and r.P < 200:
        return "HTC"
    if r.e < 1 and r.TJ < 2 and r.P > 200:
        return "LPC"
    return "ни один класс"


df = df.join(el[["TJ", "P"]])
df["cls"] = df.apply(classify, axis=1)
el["cls"] = df.cls[el.index]
print(df.cls.value_counts().to_string())

# %% [markdown]
# Почти у половины каталога $e = 1.0000$, в основном это околосолнечные кометы SOHO. По правилам условия
# их не классифицировать.
#
# ## 3) Гистограмма $T_J$

# %%
plt.figure(figsize=(8, 4))
plt.hist(el.TJ, bins=np.arange(-4, 4.01, 0.1))
plt.xlabel("$T_J$")
plt.ylabel("число комет")
plt.show()

# %% [markdown]
# Узкий пик у $T_J \approx 2.5$–$3$ дают кометы семейства Юпитера, широкое распределение от $-4$ до $2$
# дают долгопериодические кометы. Наклонения у них почти случайны, поэтому $\cos i$ размазан.
#
# ## 4) Пять комет с наименьшим $T_J$
#
# Для точки орбиты с истинной аномалией $\nu$ расстояние $r = \dfrac{a(1-e^2)}{1+e\cos\nu}$,
# аргумент широты $u = \omega + \nu$, и
#
# $$x = r(\cos\Omega\cos u - \sin\Omega\sin u\cos i),\quad
# y = r(\sin\Omega\cos u + \cos\Omega\sin u\cos i),\quad
# z = r\sin u\sin i.$$
#
# У долгопериодических комет афелий очень далеко, поэтому рисуем только часть орбиты внутри $r_{\max}$.

# %%
def xyz(a, e, i, Om, w, nu):
    i, Om, w = np.radians([i, Om, w])
    r = a * (1 - e**2) / (1 + e * np.cos(nu))
    u = w + nu
    x = r * (np.cos(Om) * np.cos(u) - np.sin(Om) * np.sin(u) * np.cos(i))
    y = r * (np.sin(Om) * np.cos(u) + np.cos(Om) * np.sin(u) * np.cos(i))
    z = r * np.sin(u) * np.sin(i)
    return np.array([x, y, z])


def plot_orbits(rows, rmax):
    nu = np.linspace(-np.pi, np.pi, 4001)
    fig, axs = plt.subplots(1, 2, figsize=(12, 6))
    for _, r in rows.iterrows():
        x, y, z = xyz(r.a, r.e, r.i, r.om, r.w, nu)
        far = np.sqrt(x**2 + y**2 + z**2) > rmax
        x[far] = np.nan
        axs[0].plot(x, y, label=r.label)
        axs[1].plot(x, z, label=r.label)
    x, y, z = xyz(aJ, eJ, iJ, OmJ, wJ, nu)
    axs[0].plot(x, y, "k--", label="Юпитер")
    axs[1].plot(x, z, "k--", label="Юпитер")
    for ax, yl in zip(axs, ("$Y$, а.е.", "$Z$, а.е.")):
        ax.plot(0, 0, "o", color="orange")
        ax.set_xlim(-rmax, rmax)
        ax.set_ylim(-rmax, rmax)
        ax.set_aspect("equal")
        ax.set_xlabel("$X$, а.е.")
        ax.set_ylabel(yl)
    axs[1].legend(fontsize=8)
    plt.show()


cols = ["label", "e", "a", "i", "om", "w", "TJ"]
low5 = el.nsmallest(5, "TJ")
print(low5[cols].round(3).to_string(index=False))
plot_orbits(low5, 15)

# %% [markdown]
# Все пять комет ретроградные ($i > 90^\circ$) и долгопериодические.
#
# ## 5) Пять JFC с наименьшим $T_J$

# %%
jfc5 = el[el.cls == "JFC"].nsmallest(5, "TJ")
print(jfc5[cols].round(3).to_string(index=False))
plot_orbits(jfc5, 13)

# %% [markdown]
# Эти кометы лежат у нижней границы класса. Орбиты наклонённые и вытянутые, афелии за орбитой Юпитера.
#
# ## 6) MOID
#
# Ищем минимум расстояния между точками двух орбит на сетке: $\nu_1$ (комета) с шагом $0.5^\circ$,
# $\nu_2$ (Юпитер) с шагом $1^\circ$. Шаг по орбите Юпитера около 0.09 а.е., поэтому для почти пересекающихся
# орбит ошибка доходит до 0.05 а.е. Для п. 7 нужны самые малые MOID, поэтому из лучшей точки сетки
# уточняем минимум через `minimize`.

# %%
nu1 = np.radians(np.arange(0, 360, 0.5))
nu2 = np.radians(np.arange(0, 360, 1.0))
J = xyz(aJ, eJ, iJ, OmJ, wJ, nu2)

moid = []
for _, r in el.iterrows():
    C = xyz(r.a, r.e, r.i, r.om, r.w, nu1)
    # all pairwise distances, shape (len(nu1), len(nu2))
    d = np.sqrt(((C[:, :, None] - J[:, None, :])**2).sum(0))
    k1, k2 = np.unravel_index(d.argmin(), d.shape)
    f = lambda x: np.sum((xyz(r.a, r.e, r.i, r.om, r.w, x[0]) - xyz(aJ, eJ, iJ, OmJ, wJ, x[1]))**2)
    moid.append(np.sqrt(minimize(f, [nu1[k1], nu2[k2]]).fun))
el["MOID"] = moid
print("MOID для", len(el), "комет: медиана", round(el.MOID.median(), 3), "а.е., от", round(el.MOID.min(), 5), "до", round(el.MOID.max(), 1), "а.е.")

# %% [markdown]
# ## 7) Пять комет с наименьшим MOID

# %%
moid5 = el.nsmallest(5, "MOID")
print(moid5[cols + ["MOID", "cls"]].round(4).to_string(index=False))
plot_orbits(moid5, 12)

# %% [markdown]
# MOID у всех пяти меньше 0.002 а.е.: орбиты практически пересекаются.
#
# ## 8) $T_J$ против MOID
#
# Цвет показывает $\min(i, 180^\circ - i)$, крестиками отмечены ретроградные орбиты.

# %%
el["incl"] = np.minimum(el.i, 180 - el.i)
pro, ret = el[el.i <= 90], el[el.i > 90]

plt.figure(figsize=(9, 5))
plt.scatter(pro.MOID, pro.TJ, c=pro.incl, vmin=0, vmax=90, s=10, label="прямые")
plt.scatter(ret.MOID, ret.TJ, c=ret.incl, vmin=0, vmax=90, s=18, marker="x", label="ретроградные")
plt.colorbar(label="$\\min(i,\\ 180^\\circ - i)$, °")
plt.xscale("log")
plt.xlabel("MOID, а.е.")
plt.ylabel("$T_J$")
plt.legend(loc="lower right")
plt.show()

# %% [markdown]
# Чем меньше $T_J$, тем в среднем больше наклонение $i$; при $T_J < 0$ все орбиты ретроградные. У большинства комет
# MOID от 0.1 до 3 а.е. при любом $T_J$. Самые малые MOID в основном у прямых орбит с $T_J \approx 2.5$–$3$.
#
# ## 9) Может ли комета с $2 < T_J < 3$ иметь большой MOID?
#
# Да. $T_J$ составлен из $a, e, i$ и не зависит от $\Omega$ и $\omega$, которые задают положение узлов орбиты.
# Смотрим кометы с $2 < T_J < 3$ и наибольшим MOID; $q$ и $Q$ — перигелий и афелий.

# %%
mid = el[(el.TJ > 2) & (el.TJ < 3)].copy()
mid["q"], mid["Q"] = mid.a * (1 - mid.e), mid.a * (1 + mid.e)
print(mid.nlargest(5, "MOID")[["label", "a", "e", "i", "q", "Q", "TJ", "MOID", "cls"]].round(2).to_string(index=False))

# %% [markdown]
# Пример: у Kowalski #3137 $T_J = 2.63$, а MOID около 5 а.е. Её перигелий $q = 9.5$ а.е., орбита
# целиком снаружи орбиты Юпитера.
#
# Большой MOID бывает и у JFC. У Kowalski #3028 (2.3 а.е.) $q < 5.2 < Q$, но орбита наклонена на $30^\circ$
# и около 5.2 а.е. от Солнца проходит далеко от плоскости орбиты Юпитера.
#
# ## 10) Связь MOID и $T_J$ у JFC

# %%
jfc = el[el.cls == "JFC"]
rp = np.corrcoef(jfc.TJ, jfc.MOID)[0, 1]
print("JFC: N =", len(jfc), ", коэффициент Пирсона r =", round(rp, 2))

plt.figure(figsize=(8, 4))
plt.scatter(jfc.TJ, jfc.MOID, s=10)
plt.xlabel("$T_J$")
plt.ylabel("MOID, а.е.")
plt.show()

# %% [markdown]
# Сильной зависимости нет: при $r \approx -0.25$ связь объясняет около $r^2 \approx 6\,\%$ разброса MOID,
# и при любом $T_J$ он разбросан от нуля до 1–2 а.е. Причина та же, что в п. 9: MOID в первую очередь
# зависит от положения узлов, а $T_J$ не содержит $\Omega$ и $\omega$.
#
# ## Ответ
#
# | Пункт | Результат |
# |---|---|
# | 1) $T_J$, наибольший | 3.844, LINEAR #2738 |
# | 1) $T_J$, наименьший | −3.610, PANSTARRS #3647 |
# | 2) классы | JFC 598, HTC 128, LPC 700, гиперболические 473; ни в один класс 2022 (из них 1814 с $e = 1$) |
# | 4) 5 наименьших $T_J$ | PANSTARRS #3647, LINEAR #1928, Boattini #3025, PANSTARRS-Lemmon #3547, Bok #3785 (ретроградные LPC) |
# | 5) 5 JFC с наименьшим $T_J$ | Siding Spring #458, Shoemaker-Levy #186, du Toit #65, Neujmin #27, Siding Spring #476 ($T_J$ от 2.07 до 2.18) |
# | 6) MOID, 1634 кометы | медиана 0.655 а.е., от 0.0002 до 11.9 а.е. |
# | 7) 5 наименьших MOID | PANSTARRS #3306 (0.0002 а.е.), Tombaugh-Tenagra #268, COIAS #3352 (по 0.0010), McNaught #3089, NEOWISE #3331 (по 0.0015) |
# | 9) большой MOID при $2 < T_J < 3$ | да: Kowalski #3137, $T_J = 2.63$, MOID ≈ 5.1 а.е. |
# | 10) связь MOID и $T_J$ у JFC | практически нет, $r \approx -0.25$ |
