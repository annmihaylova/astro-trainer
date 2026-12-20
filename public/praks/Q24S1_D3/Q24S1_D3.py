# %% [markdown]
# # Q24S1 · D3. Аналемма
#
# [Условие (PDF)](https://astroedu.ru/assets/problems/hq/2024/Q24S1D.pdf) · данные: `xyz.dat`
#
# Даны начальные координаты (а. е.) и скорости (в единицах орбитальной скорости Земли) трёх тел
# массой по $1\,\mathfrak{M}_\odot$. Нужно проинтегрировать движение на 10 лет, проверить сохранение
# энергии и момента импульса и найти, при каком изменении $v_y$ первого тела движение заметно меняется.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.integrate import solve_ivp
import astropy.units as u
import astropy.constants as c

DATA = ""  # folder with the task files

# %% [markdown]
# 1. Прочитаем данные. Все $z$ и $v_z$ нулевые, движение плоское.

# %%
df = pd.read_csv(DATA + "xyz.dat", sep=r"[,\s]+", engine="python", comment="#",
                 names=["i", "x", "y", "z", "vx", "vy", "vz"])
df

# %% [markdown]
# 2. Единицы. Возьмём $G = \mathfrak{M}_\odot = 1$, длину в а. е., скорость в
# $v_\oplus = \sqrt{G\mathfrak{M}_\odot/1\text{ а. е.}}$. Тогда числа из файла подставляются как есть,
# а единица времени $\tau = 1\text{ а. е.}/v_\oplus = 1\text{ год}/2\pi$. Уравнения движения:
#
# $$\ddot{\vec r}_i = \sum_{j \ne i} \frac{\vec r_j - \vec r_i}{|\vec r_j - \vec r_i|^3}.$$
#
# Решаем их `solve_ivp` (метод Рунге — Кутты высокого порядка DOP853).

# %%
T10 = 10 * 2 * np.pi      # 10 years in units of tau
s0 = np.concatenate([df[["x", "y"]].values.ravel(), df[["vx", "vy"]].values.ravel()])

def rhs(t, s):
    r = s[:6].reshape(3, 2)
    a = np.zeros((3, 2))
    for i in range(3):
        for j in range(3):
            if i != j:
                a[i] += (r[j] - r[i]) / np.linalg.norm(r[j] - r[i]) ** 3
    return np.concatenate([s[6:], a.ravel()])

tt = np.linspace(0, T10, 5000)
sol = solve_ivp(rhs, (0, T10), s0, t_eval=tt, method="DOP853", rtol=1e-11, atol=1e-12)
r = sol.y[:6].reshape(3, 2, -1)
v = sol.y[6:].reshape(3, 2, -1)
years = tt / (2 * np.pi)

# %% [markdown]
# ## a) Траектории за 10 лет

# %%
# paths coincide, so draw them with different widths and mark the start points
plt.figure(figsize=(8, 4))
for i, w in enumerate([7, 4, 1.5]):
    plt.plot(r[i, 0], r[i, 1], lw=w, color=f"C{i}", label=f"тело {i + 1}")
    plt.plot(r[i, 0, 0], r[i, 1, 0], "o", ms=10, color=f"C{i}", mec="k")
plt.gca().set_aspect("equal")
plt.xlabel("$x$, а. е.")
plt.ylabel("$y$, а. е.")
plt.legend(loc="upper center", bbox_to_anchor=(0.5, -0.22), ncol=3)
plt.show()

# period: first return of body 1 to its start point after half a year
d1 = np.hypot(r[0, 0] - r[0, 0, 0], r[0, 1] - r[0, 1, 0])
m = (years > 0.5) & (years < 1.5)
print("период обхода", round(years[m][np.argmin(d1[m])], 2), "года")

# %% [markdown]
# Все три тела бегут друг за другом по одной «восьмёрке» (решение Шенсине — Монтгомери),
# отставая друг от друга на треть периода, поэтому их траектории совпадают: на графике линии
# нарисованы разной толщины, а кружками отмечены начальные положения тел. Отсюда и название
# задачи «Аналемма». За 10 лет восьмёрка не расплывается.
#
# ## b) Энергия и момент импульса
#
# $$E = \sum_i \frac{m v_i^2}{2} - \sum_{i<j} \frac{G m^2}{r_{ij}}, \qquad L = \sum_i m\,(x_i v_{y,i} - y_i v_{x,i}).$$
#
# В наших единицах $E$ измеряется в $\mathfrak{M}_\odot v_\oplus^2$, а $L$ — в
# $\mathfrak{M}_\odot \cdot \text{а. е.} \cdot v_\oplus$; переводим в СИ.

# %%
vE = np.sqrt(c.G * c.M_sun / c.au)
E_unit = (c.M_sun * vE**2).to(u.J).value
L_unit = (c.M_sun * c.au * vE).to(u.kg * u.m**2 / u.s).value

kin = 0.5 * np.sum(v**2, axis=(0, 1))
pot = -sum(1 / np.linalg.norm(r[i] - r[j], axis=0) for i, j in [(0, 1), (0, 2), (1, 2)])
E = (kin + pot) * E_unit
Li = (r[:, 0] * v[:, 1] - r[:, 1] * v[:, 0]) * L_unit   # each body
L = Li.sum(axis=0)

fig, ax = plt.subplots(2, 1, figsize=(8, 6), sharex=True)
ax[0].plot(years, E)
ax[0].set_ylabel("$E$, Дж")
ax[1].plot(years, L)
ax[1].set_ylabel("$L$, кг·м²/с")
ax[1].set_xlabel("$t$, годы")
plt.show()

dE = np.max(np.abs(E - E[0])) / abs(E[0])
dL = np.max(np.abs(L - L[0])) / np.max(np.abs(Li))
print("E =", np.format_float_scientific(E[0], 3), "Дж, относительная ошибка", np.format_float_scientific(dE, 1))
print("L =", round(L[0]), "кг·м²/с;  L одного тела до", np.format_float_scientific(np.max(np.abs(Li)), 1),
      ", относительная ошибка", np.format_float_scientific(dL, 1))

# %% [markdown]
# Энергия отрицательна: система связанная. Полный момент импульса равен нулю: тела 1 и 2
# стоят симметрично, тело 3 в начале координат. Поэтому ошибку $L$ считаем относительно
# момента одного тела. Обе величины сохраняются с точностью ~$10^{-10}$: это ошибка численного счёта.
#
# ## c) Меняем $v_y$ первого тела
#
# 3. Умножаем $v_{y,1}$ на $(1 + \varepsilon)$. У системы появляется импульс, и центр масс
# начинает дрейфовать, поэтому вычтем из скоростей скорость центра масс.
#
# 4. Признак разрушения восьмёрки — тесное сближение тел. В восьмёрке тела не подходят друг
# к другу ближе 0.69 а. е.; если расстояние стало меньше 0.1 а. е., движение уже хаотичное.
# Для каждого $\varepsilon$ считаем 10 лет и останавливаемся на первом тесном сближении.

# %%
def start(eps):
    s = s0.copy()
    s[6 + 1] *= 1 + eps
    vv = s[6:].reshape(3, 2)
    s[6:] = (vv - vv.mean(axis=0)).ravel()   # centre-of-mass frame
    return s

def close(t, s):
    r = s[:6].reshape(3, 2)
    return min(np.linalg.norm(r[i] - r[j]) for i, j in [(0, 1), (0, 2), (1, 2)]) - 0.1
close.terminal = True

eps_grid = np.round(np.arange(-0.08, 0.0801, 0.0025), 4)
t_close = []
for eps in eps_grid:
    s = solve_ivp(rhs, (0, T10), start(eps), method="DOP853", rtol=1e-11, atol=1e-12, events=close)
    t_close.append(s.t[-1] / (2 * np.pi))
t_close = np.array(t_close)

plt.figure(figsize=(8, 4))
plt.scatter(eps_grid * 100, t_close, s=15)
plt.xlabel(r"$\varepsilon = \Delta v_y / v_y$, %")
plt.ylabel("время до сближения, годы")
plt.show()
broken = eps_grid[t_close < 9.99]
print("восьмёрка разрушается при eps >=", round(broken[broken > 0].min() * 100, 2), "% и при eps <=", round(broken[broken < 0].max() * 100, 2), "%")

# %% [markdown]
# Точки на уровне 10 лет означают, что сближения за всё время счёта не было. Вокруг
# $\varepsilon = 0$ плато, а по краям резкий обрыв. Траектории для нескольких $\varepsilon$:

# %%
fig, axs = plt.subplots(2, 3, figsize=(12, 7))
for ax, eps in zip(axs.ravel(), [0.01, -0.03, 0.03, 0.06, -0.06, 0.15]):
    s = solve_ivp(rhs, (0, T10), start(eps), t_eval=tt, method="DOP853", rtol=1e-11, atol=1e-12)
    for i in range(3):
        ax.plot(s.y[2 * i], s.y[2 * i + 1], lw=0.6)
    ax.set_aspect("equal")
    ax.set_xlim(-2.5, 2.5)
    ax.set_ylim(-2.5, 2.5)
    ax.set_title(f"$\\varepsilon = {eps * 100:+.0f}\\%$")
plt.tight_layout()
plt.show()

# %% [markdown]
# При $\pm 1$–$3\,\%$ восьмёрка сохраняется, но медленно поворачивается (у системы появился момент
# импульса). При $\pm 6\,\%$ начинаются тесные сближения, а при $+15\,\%$ образуется тесная двойная,
# и третье тело улетает.
#
# ## Ответ
#
# | Величина | Значение |
# |---|---|
# | Траектории | «восьмёрка» Шенсине — Монтгомери, период $\approx 1.0$ года |
# | Энергия $E$ | $-2.27 \cdot 10^{39}$ Дж, относительная ошибка за 10 лет $3 \cdot 10^{-10}$ |
# | Момент импульса $L$ | 0 (по симметрии); колебания $2 \cdot 10^{-10}$ от момента одного тела $4.7 \cdot 10^{45}$ кг·м²/с |
# | Критическое $\Delta v_y/v_y$ | $+4.75\,\%$ / $-6\,\%$ (шаг перебора 0.25 %) |
