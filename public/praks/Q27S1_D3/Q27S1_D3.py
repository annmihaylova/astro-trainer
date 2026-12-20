# %% [markdown]
# # Q27S1 · D3. Тише едешь — дольше светишь
#
# [Условие (PDF)](https://astroedu.ru/assets/problems/hq/2027/Q27S1D.pdf) · данные:
# `photometry_r.csv`, `iax_r.csv`, `bolometric_model.csv`, `coii_reconstructed.csv`
#
# SN 2024vjm — сверхновая типа Iax. По кривой блеска в полосе $r$ находим максимум и скорость
# угасания и сравниваем с каталогом Iax. По болометрической кривой и модели радиоактивного нагрева
# находим массу никеля и время $t_0$ выхода гамма-квантов. По линиям Co II находим скорость
# выброса, и всё вместе даёт массу и энергию выброшенного вещества.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
import astropy.units as u
from astropy.constants import M_sun
from scipy.optimize import curve_fit
from scipy.integrate import cumulative_trapezoid
from scipy.stats import linregress

DATA = ""  # folder with the task files

# %% [markdown]
# Прочитаем данные. Время $t$ везде в сутках от взрыва (MJD 60565.58).

# %%
ph = pd.read_csv(DATA + "photometry_r.csv")
ph["t"] = ph.MJD - 60565.58
iax = pd.read_csv(DATA + "iax_r.csv")
bol = pd.read_csv(DATA + "bolometric_model.csv")
co = pd.read_csv(DATA + "coii_reconstructed.csv")
ph.head()

# %% [markdown]
# ## D3.1. Кривая блеска
#
# ### 1) Кривая блеска в полосе $r$

# %%
plt.figure(figsize=(8, 4))
for ins, g in ph.groupby("instrument"):
    plt.errorbar(g.t, g.mag, g.mag_err, fmt="o", ms=4, label=ins)
plt.gca().invert_yaxis()
plt.xlabel("$t$ от взрыва, сут")
plt.ylabel("$r$, зв. вел.")
plt.legend()
plt.show()

# %% [markdown]
# ### 2) Максимум, абсолютная величина и $\Delta m_{15}(r)$
#
# 1. Нужна гладкая модель и для подъёма, и для спада. Возьмём функцию Базина, её часто
# используют для кривых блеска сверхновых:
#
# $$m(t) = m_0 - 2.5\lg\frac{e^{-(t-t_1)/\tau_f}}{1 + e^{-(t-t_1)/\tau_r}},$$
#
# $\tau_r$ — время подъёма, $\tau_f$ — время спада. К ошибкам измерений добавляем в квадратуре
# разброс 0.03 зв. вел. из подсказки.
#
# 2. Максимум ищем по модели на мелкой сетке, $\Delta m_{15} = m(t_{\max} + 15) - m(t_{\max})$,
# абсолютная величина $M_r = m_{\max} - \mu - A_r$.

# %%
def bazin(t, m0, t1, tr, tf):
    return m0 - 2.5 * np.log10(np.exp(-(t - t1) / tf) / (1 + np.exp(-(t - t1) / tr)))


sig = np.hypot(ph.mag_err, 0.03)
pb, cb = curve_fit(bazin, ph.t, ph.mag, p0=[16, 5, 2, 20], sigma=sig)

tp = np.arange(1, 34, 0.01)
mp = bazin(tp, *pb)
tm, mm = tp[mp.argmin()], mp.min()
dm15 = bazin(tm + 15, *pb) - mm
Mr = mm - 29.86 - 0.675

plt.figure(figsize=(8, 4))
plt.errorbar(ph.t, ph.mag, sig, fmt="o", ms=4, color="k", label="данные")
plt.plot(tp, mp, label="модель Базина")
plt.gca().invert_yaxis()
plt.xlabel("$t$ от взрыва, сут")
plt.ylabel("$r$, зв. вел.")
plt.legend()
plt.show()
print("t_max =", round(tm, 1), "сут, m_max =", round(mm, 2), ", M_r =", round(Mr, 2), ", dm15(r) =", round(dm15, 2))

# %% [markdown]
# Модель проходит через точки в пределах разброса 0.03 зв. вел.: такова и точность $m_{\max}$
# и $\Delta m_{15}$.
#
# ## D3.2. Сравнение сверхновых
#
# ### 3) Диаграмма $\Delta m_{15}(r)$ — $M_r$

# %%
bright = iax[iax.M_r <= -15]
faint = iax[iax.M_r > -15]

plt.figure(figsize=(8, 5))
plt.errorbar(bright.M_r, bright.dm15_r, bright.dm15_r_err, bright.M_r_err, fmt="o", label="Iax, $M_r \\leq -15$")
plt.errorbar(faint.M_r, faint.dm15_r, faint.dm15_r_err, faint.M_r_err, fmt="o", label="Iax, $M_r > -15$")
plt.plot(Mr, dm15, "r*", ms=16, label="SN 2024vjm")
plt.gca().invert_xaxis()
plt.xlabel("$M_r$, зв. вел.")
plt.ylabel("$\\Delta m_{15}(r)$, зв. вел.")
plt.legend()
plt.show()

# %% [markdown]
# SN 2024vjm — одна из самых тусклых Iax, и угасает она медленнее, чем другие тусклые Iax.
#
# ### 4) Зависимость Филлипса
#
# Чем ярче сверхновая, тем медленнее она угасает: при росте $M_r$ (тусклее) $\Delta m_{15}$ растёт, наклон положительный.
# Для каждой группы — линейная регрессия $\Delta m_{15} = kM_r + b$ и коэффициент Пирсона $r$
# (`linregress` даёт и $p$ — вероятность получить такую корреляцию случайно).

# %%
for g, name in ((bright, "M_r <= -15"), (faint, "M_r > -15")):
    r = linregress(g.M_r, g.dm15_r)
    print(name, ": N =", len(g), ", k =", round(r.slope, 3), "±", round(r.stderr, 3), ", r =", round(r.rvalue, 2), ", p =", round(r.pvalue, 2))

# %% [markdown]
# - Яркие Iax: наклон положительный, как у Филлипса, но корреляция умеренная и на уровне 5 %
#   незначима ($p \approx 0.06$).
# - Тусклые Iax: наклон отрицательный, то есть обратная зависимость, но точек всего 7, и сильнее
#   всего на наклон влияет одна сверхновая с большой ошибкой (самая правая на диаграмме).
#
# При 12 и 7 объектах и разбросе $\Delta m_{15}$ в 0.1–0.2 зв. вел. однозначного вывода сделать
# нельзя: у ярких Iax есть тенденция, похожая на зависимость Филлипса, у тусклых её нет.
#
# ## D3.3. Радиоактивное энерговыделение
#
# ### 5) Болометрическая кривая блеска

# %%
tb = bol.t_d.values
L = bol.L_1e40_erg_s.values * 1e40
sL = bol.sigma_L_1e40_erg_s.values * 1e40

plt.figure(figsize=(8, 4))
plt.errorbar(tb, L, sL, fmt="o", ms=3)
plt.xlabel("$t$ от взрыва, сут")
plt.ylabel("$L$, эрг/с")
plt.show()

# %% [markdown]
# ### 6) Максимум и излучённая энергия
#
# Вершина шумная, поэтому проведём параболу через точки 8–14 сут и возьмём её вершину.
# Энергия за 57 суток — интеграл $\int L\,dt$ методом трапеций.

# %%
win = (tb >= 8) & (tb <= 14)
c2, c1, c0 = np.polyfit(tb[win], L[win], 2)
tpk, Lpk = -c1 / (2 * c2), c0 - c1**2 / (4 * c2)
E57 = np.trapezoid(L, tb * 86400)
print("t_peak =", round(tpk, 1), "сут, L_max =", np.format_float_scientific(Lpk, 3), "эрг/с")
print("E(0-57 сут) =", np.format_float_scientific(E57, 3), "эрг")

# %% [markdown]
# ### 7) Доказательство (★)
#
# Умножим уравнение баланса на $t$. Слева $t\dfrac{dE}{dt} + E = \dfrac{d(tE)}{dt}$, поэтому
#
# $$\frac{d(tE)}{dt} = tQ - tL.$$
#
# Интегрируем от 0 до $t$, учитывая $tE \to 0$ в начале:
#
# $$tE(t) = \int_0^t \tilde t Q\,d\tilde t - \int_0^t \tilde t L\,d\tilde t.$$
#
# На поздней стадии $tE$ мало по сравнению с $\int_0^t \tilde t Q\,d\tilde t$, значит
# $\int_0^t \tilde t L\,d\tilde t \approx \int_0^t \tilde t Q\,d\tilde t$. Вместе с $L \approx Q$ это и даёт (★).
#
# $Q$ пропорционально $\mathfrak M_{\text{Ni}}$, и в правой части (★) масса сокращается: остаётся
# функция только от $t$ и $t_0$. Поэтому $t_0$ можно найти, не зная $\mathfrak M_{\text{Ni}}$. ∎
#
# ### 8) $t_0$ из (★) и масса никеля
#
# 1. Левую часть (★) считаем по данным: $\int_0^t \tilde t L\,d\tilde t$ — накопленный интеграл
# методом трапеций (`cumulative_trapezoid`).
# 2. Правую часть считаем по формулам для $Q$ с $\mathfrak M_{\text{Ni}} = 1\,\mathfrak M_\odot$ на мелкой сетке
# по времени. Перебираем $t_0$ от 15 до 300 сут с шагом 0.1 сут и выбираем тот, при котором
# сумма квадратов относительных разностей частей (★) на 45–57 сут минимальна.
# 3. Из равенства знаменателей при $t_1 = 57$ сут:
# $\mathfrak M_{\text{Ni}} = \int_0^{57} tL\,dt \big/ \int_0^{57} tQ_1\,dt$, где $Q_1$ — $Q$ для одной массы Солнца.

# %%
def Q(t, t0, mni):
    qg = (6.54 * np.exp(-t / 8.76) + 1.38 * np.exp(-t / 111.4)) * 1e43
    qp = (np.exp(-t / 111.4) - np.exp(-t / 8.76)) * 4.64e41
    return mni * (qg * (1 - np.exp(-(t0 / t)**2)) + qp)


late = (tb >= 45) & (tb <= 57)
IL = cumulative_trapezoid(tb * L, tb, initial=0)
lhs = L[late] / IL[late]

tf = np.arange(0.05, 57.001, 0.05)  # fine time grid for the model
t0s = np.arange(15, 300, 0.1)
cost = []
for t0 in t0s:
    q = Q(tf, t0, 1)
    IQ = cumulative_trapezoid(tf * q, tf, initial=0)
    rhs = np.interp(tb[late], tf[1:], q[1:] / IQ[1:])
    cost.append(np.sum((rhs / lhs - 1)**2))

t0_1 = t0s[np.argmin(cost)]
mni_1 = IL[-1] / np.trapezoid(tf * Q(tf, t0_1, 1), tf)
print("t0 =", round(t0_1, 1), "сут, M_Ni =", round(mni_1 * 1e3, 2), "* 1e-3 M_sun")

# %% [markdown]
# ### 9) Прямая аппроксимация $L(t) = Q(t)$
#
# Подгоняем сразу $t_0$ и $\mathfrak M_{\text{Ni}}$ по точкам 45–57 сут, ошибки из `curve_fit`.

# %%
pq, cq = curve_fit(Q, tb[late], L[late], p0=[50, 0.005], sigma=sL[late], absolute_sigma=True)
t0_2, mni_2 = pq
e_t0_2, e_mni_2 = np.sqrt(np.diag(cq))
print("t0 =", round(t0_2, 1), "±", round(e_t0_2, 1), "сут, M_Ni = (", round(mni_2 * 1e3, 2), "±", round(e_mni_2 * 1e3, 2), ") * 1e-3 M_sun")

tt = np.linspace(1, 57, 300)
plt.figure(figsize=(8, 4))
plt.errorbar(tb, L, sL, fmt="o", ms=3, color="k", label="$L$")
plt.plot(tt, Q(tt, t0_1, mni_1), label="$Q$, метод (*)")
plt.plot(tt, Q(tt, t0_2, mni_2), "--", label="$Q$, прямая подгонка")
plt.yscale("log")
plt.ylim(5e39, 3e41)
plt.xlabel("$t$ от взрыва, сут")
plt.ylabel("$L$, эрг/с")
plt.legend()
plt.show()

# %% [markdown]
# До максимума $L < Q$: энергия запасается в непрозрачной оболочке. На 45–57 сут $L$ и $Q$ уже близки.
#
# ### 10) Сравнение методов и доля поглощённых гамма-квантов
#
# Оба метода дают близкие $t_0 \approx 80$–$90$ сут и $\mathfrak M_{\text{Ni}} \approx 0.0036$–$0.0037\,\mathfrak M_\odot$:
# они опираются на одно и то же приближение $L \approx Q$. Доля поглощённого гамма-излучения
# в модели $f_\gamma = 1 - e^{-(t_0/t)^2}$:

# %%
for name, t0 in (("типичная Ia", 40), ("SN 2024vjm, метод (*)", t0_1), ("SN 2024vjm, прямая подгонка", t0_2)):
    print(name, ": t0 =", round(t0), "сут, f_gamma(57 сут) =", round(1 - np.exp(-(t0 / 57)**2), 2))

# %% [markdown]
# На 57-е сутки оболочка SN 2024vjm поглощает около 90 % гамма-излучения, а у типичной Ia —
# меньше 40 %.
#
# ## D3.4. Скорость поглощающего слоя
#
# ### 11) Профили линий Co II

# %%
lines = sorted(co.line_A.unique())
epochs = co.groupby("epoch").phase_B_d.first()

fig, axs = plt.subplots(4, 3, figsize=(12, 11), sharey=True)
for i, ep in enumerate(epochs.index):
    for j, l0 in enumerate(lines):
        g = co[(co.epoch == ep) & (co.line_A == l0)]
        axs[i, j].plot(g.lambda_rest_A, g.flux_rel, "k.", ms=2)
        axs[i, j].axvline(l0, color="gray", ls="--")
        axs[i, j].set_title("эпоха " + str(ep) + ", " + str(l0) + " Å", fontsize=9)
for ax in axs[3]:
    ax.set_xlabel("$\\lambda$, Å")
for ax in axs[:, 0]:
    ax.set_ylabel("отн. поток")
fig.tight_layout()
plt.show()

# %% [markdown]
# Эмиссионный горб около $\lambda_0$ и провал поглощения с коротковолновой стороны (P Cygni).
# Со временем провал подходит ближе к $\lambda_0$.
#
# ### 12) Скорость поглощающего слоя
#
# Подгоняем каждую линию моделью из условия отдельно, скорость по сдвигу центра поглощения
# $v = c\,(\lambda_0 - \lambda_a)/\lambda_0$, и усредняем по трём линиям. Ошибка — разброс трёх
# значений, делённый на $\sqrt 3$.

# %%
CK = 299792.458  # km/s


def pcyg(lam, a, b, Ae, le, se, Aa, la, sa):
    return a + b * (lam - l0) + Ae * np.exp(-(lam - le)**2 / (2 * se**2)) - Aa * np.exp(-(lam - la)**2 / (2 * sa**2))


v = []
for (ep, l0), g in co.groupby(["epoch", "line_A"]):
    x, y = g.lambda_rest_A.values, g.flux_rel.values
    p0 = [np.median(y), 0, y.max() - np.median(y), x[y.argmax()], 15, np.median(y) - y.min(), x[y.argmin()], 15]
    p, _ = curve_fit(pcyg, x, y, p0=p0, sigma=g.sigma_flux)
    v.append(CK * (l0 - p[6]) / l0)

v = np.array(v).reshape(4, 3)  # epochs x lines
vel = v.mean(axis=1)
ev = v.std(axis=1, ddof=1) / np.sqrt(3)
for k in range(4):
    print("эпоха", k + 1, ":", round(epochs.iloc[k], 1), "сут после max B, v =", round(vel[k]), "±", round(ev[k]), "км/с")

# %% [markdown]
# ### 13) Скорость от времени

# %%
plt.figure(figsize=(8, 4))
plt.errorbar(epochs, vel, ev, fmt="o-")
plt.xlabel("время после максимума в полосе $B$, сут")
plt.ylabel("$v$, км/с")
plt.show()

# %% [markdown]
# Скорость падает примерно с 1500 до 650 км/с: поглощение формируется во всё более глубоких
# и медленных слоях. Это очень мало: у обычных Ia скорости $\sim 10^4$ км/с.
#
# ## D3.5. Масса выброшенного вещества
#
# ### 14) Выражение для $\mathfrak M_{\text{ej}}$
#
# Оболочка радиуса $R = vt$, поверхностная плотность $\Sigma = \mathfrak M_{\text{ej}}/4\pi R^2$,
# оптическая толщина для гамма-квантов
#
# $$\tau = \kappa_\gamma\Sigma = \frac{\kappa_\gamma \mathfrak M_{\text{ej}}}{4\pi v^2 t^2} = \left(\frac{t_0}{t}\right)^2
# \quad\Rightarrow\quad \mathfrak M_{\text{ej}} = \frac{4\pi v^2 t_0^2}{\kappa_\gamma}.$$
#
# Берём медиану четырёх скоростей и $t_0$ из п. 8.

# %%
kap = 0.025 * u.cm**2 / u.g
v_med = np.median(vel) * u.km / u.s
Mej = (4 * np.pi * v_med**2 * (t0_1 * u.day)**2 / kap).to(u.g)
print("v =", round(v_med.value), "км/с, M_ej =", round((Mej / M_sun).decompose().value, 3), "M_sun")

# %% [markdown]
# ### 15) Кинетическая энергия и сравнение с Ia
#
# $E_k = \mathfrak M_{\text{ej}} v^2/2$. Для сравнения посчитаем то же для обычной Ia и её $t_0$
# по той же формуле: $t_0 = \sqrt{\kappa_\gamma \mathfrak M_{\text{ej}}/4\pi}\,/\,v$.

# %%
Ek = (Mej * v_med**2 / 2).to(u.erg)
M_Ia, v_Ia = 1.4 * M_sun, 1e4 * u.km / u.s
Ek_Ia = (M_Ia * v_Ia**2 / 2).to(u.erg)
t0_Ia = (np.sqrt(kap * M_Ia / (4 * np.pi)) / v_Ia).to(u.day)

print("SN 2024vjm: E_k =", np.format_float_scientific(Ek.value, 2), "эрг, M_Ni/M_ej =", round((mni_1 * M_sun / Mej).decompose().value, 3))
print("обычная Ia: E_k =", np.format_float_scientific(Ek_Ia.value, 2), "эрг, M_Ni/M_ej =", round(0.6 / 1.4, 2), ", t0 =", round(t0_Ia.value), "сут")

# %% [markdown]
# **Почему лёгкая оболочка долго непрозрачна.** $t_0 \propto \sqrt{\mathfrak M_{\text{ej}}}/v$: масса входит
# под корнем, а скорость — в первой степени. У SN 2024vjm масса меньше примерно в 10 раз, а скорость
# тоже в 10 раз: оболочка расширяется медленно и остаётся плотной, поэтому $t_0$ даже больше, чем
# у обычной Ia. Отсюда название задачи.
#
# **Судьба белого карлика.** Выброшено лишь $\sim 0.15\,\mathfrak M_\odot$, никеля синтезировано
# $\sim 0.004\,\mathfrak M_\odot$, а кинетическая энергия на три порядка меньше, чем у Ia, и намного меньше
# энергии связи белого карлика ($\sim 5\cdot10^{50}$ эрг). Звезда не разрушилась целиком: слабый взрыв
# сбросил только внешние слои, и, скорее всего, остался связанный остаток белого карлика.
#
# ## Ответ
#
# | Пункт | Величина | Значение |
# |---|---|---|
# | 2 | максимум в $r$ | $t_{\max} = 9.7$ сут после взрыва, $m_{\max} = 16.98$ |
# | 2 | абсолютная величина, угасание | $M_r = -13.56$, $\Delta m_{15}(r) = 0.65$ |
# | 4 | Iax с $M_r \leq -15$ (12 шт.) | $k = +0.095 \pm 0.044$, $r = +0.56$: похоже на Филлипса, но незначимо |
# | 4 | Iax с $M_r > -15$ (7 шт.) | $k = -0.124 \pm 0.042$, $r = -0.80$: обратная тенденция, мало точек |
# | 6 | болометрический максимум | $t = 11.0$ сут, $L_{\max} = 1.19\cdot10^{41}$ эрг/с |
# | 6 | энергия за 57 сут | $E = 2.80\cdot10^{47}$ эрг |
# | 8 | метод (★) | $t_0 = 87.9$ сут, $\mathfrak M_{\text{Ni}} = 3.59\cdot10^{-3}\,\mathfrak M_\odot$ |
# | 9 | прямая подгонка $L = Q$ | $t_0 = 80.0 \pm 3.9$ сут, $\mathfrak M_{\text{Ni}} = (3.74 \pm 0.08)\cdot10^{-3}\,\mathfrak M_\odot$ |
# | 10 | доля поглощённых γ на 57 сут | SN 2024vjm 0.86–0.91, типичная Ia 0.39 |
# | 12 | скорость поглощающего слоя | 1469, 1145, 873, 662 км/с на 8.8, 12.9, 20.8, 32.9 сут после max $B$ |
# | 14 | масса выброса | $\mathfrak M_{\text{ej}} \approx 0.15\,\mathfrak M_\odot$ |
# | 15 | кинетическая энергия, $\mathfrak M_{\text{Ni}}/\mathfrak M_{\text{ej}}$ | $E_k \approx 1.5\cdot10^{48}$ эрг (у Ia $1.4\cdot10^{51}$), 0.024 (у Ia 0.43) |
