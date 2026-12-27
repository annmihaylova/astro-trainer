# %% [markdown]
# # Q25S1 · D1. О скитаниях вечных и о Palomar 1
#
# [Условие (PDF)](https://astroedu.ru/assets/problems/hq/2025/Q25S1D.pdf) · данные: `Pal1.dat`
#
# Дана рассчитанная орбита шарового скопления Palomar 1 на 50 млрд лет вперёд с шагом 1 млн лет:
# время, координаты $X, Y, Z$ (кпк) и скорости $U, V, W$ (км/с). Нарисовать орбиту в двух проекциях,
# найти сохраняющуюся компоненту момента импульса, пери- и апоцентр, эксцентриситет и периоды
# по $r$ и по долготе $\lambda$.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"

DATA = ""  # folder with the task files

# %%
df = pd.read_csv(DATA + "Pal1.dat", sep=r"\s+", names=["t", "X", "Y", "Z", "U", "V", "W"])
t, X, Y, Z = df["t"].values, df["X"].values, df["Y"].values, df["Z"].values
U, V, W = df["U"].values, df["V"].values, df["W"].values
df.head(3)

# %% [markdown]
# ## 1) Орбита в плоскости $(X; Y)$

# %%
fig, ax = plt.subplots(figsize=(7, 7))
ax.plot(X, Y, lw=0.05)
ax.plot(X[0], Y[0], "o", color="C3", ms=10, label="сейчас")
ax.plot(0, 0, "k+", ms=12, label="центр Галактики")
ax.set_aspect("equal")
ax.set_xlabel("$X$, кпк")
ax.set_ylabel("$Y$, кпк")
ax.legend(loc="upper right")
plt.show()

# %% [markdown]
# ## 2) Орбита в плоскости $(R; Z)$
#
# $R = \sqrt{X^2 + Y^2}$.

# %%
R = np.hypot(X, Y)

fig, ax = plt.subplots(figsize=(7, 7))
ax.plot(R, Z, lw=0.05)
ax.plot(R[0], Z[0], "o", color="C3", ms=10, label="сейчас")
ax.set_aspect("equal")
ax.set_xlabel("$R$, кпк")
ax.set_ylabel("$Z$, кпк")
ax.legend(loc="upper right")
plt.show()

# %% [markdown]
# ## 3) Какая компонента момента импульса сохраняется
#
# Потенциал не меняется при повороте вокруг оси $Z$, поэтому момент сил относительно этой оси
# равен нулю и $L_z$ сохраняется. На единицу массы
#
# $$\vec L = \vec r \times \vec v = (YW - ZV,\; ZU - XW,\; XV - YU).$$

# %%
Lx, Ly, Lz = Y * W - Z * V, Z * U - X * W, X * V - Y * U
for name, L in [("Lx", Lx), ("Ly", Ly), ("Lz", Lz)]:
    print(name, "от", round(L.min(), 2), "до", round(L.max(), 2), "кпк·км/с")

# %% [markdown]
# $L_x$ и $L_y$ меняются на тысячи единиц, а $L_z$ постоянна. Её относительный разброс $\delta L_z$:

# %%
dLz = abs((Lz.max() - Lz.min()) / Lz.max())
print("max Lz =", round(Lz.max(), 13))
print("min Lz =", round(Lz.min(), 13))
print("dLz =", np.format_float_scientific(dLz, 1))

# %% [markdown]
# Числа в файле записаны с 16 значащими цифрами, их точность около $10^{-16}$. $\delta L_z$ на 2–3 порядка
# больше из-за ошибок интегратора, накопленных за 50 тысяч шагов.
#
# ## 4) Пери- и апоцентр, эксцентриситет
#
# Берём минимум и максимум $r = \sqrt{X^2+Y^2+Z^2}$ и $R$ по всему файлу. Орбита — розетка,
# поэтому формула эллипса здесь приближённая:
#
# $$e = \frac{r_\alpha - r_\pi}{r_\alpha + r_\pi}.$$

# %%
r = np.sqrt(X**2 + Y**2 + Z**2)
e_r = (r.max() - r.min()) / (r.max() + r.min())
e_R = (R.max() - R.min()) / (R.max() + R.min())
print("r_pi =", round(r.min(), 3), "кпк, r_alpha =", round(r.max(), 3), "кпк, e =", round(e_r, 3))
print("R_pi =", round(R.min(), 3), "кпк, R_alpha =", round(R.max(), 3), "кпк, e =", round(e_R, 3))

# %% [markdown]
# Оценки по $r$ и по $R$ близки, потому что орбита довольно плоская.
#
# ## 5) Периоды по $r$ и по $\lambda$
#
# Долготу находим из $\cos\lambda = X/R$, $\sin\lambda = Y/R$.

# %%
lam = np.degrees(np.arctan2(Y, X)) % 360
m = t <= 10000

fig, axs = plt.subplots(2, 1, figsize=(8, 6), sharex=True)
axs[0].plot(t[m], r[m], lw=0.8)
axs[0].set_ylabel("$r$, кпк")
axs[1].plot(t[m], lam[m], ".", ms=0.5)
axs[1].set_ylabel(r"$\lambda$, °")
axs[1].set_xlabel("$t$, млн лет")
plt.show()

# %% [markdown]
# Период по $r$ — интервал между соседними апоцентрами (локальными максимумами $r$).

# %%
k_apo = np.where((r[1:-1] > r[:-2]) & (r[1:-1] > r[2:]))[0] + 1
P_r = np.diff(t[k_apo])
print("значения периода:", np.unique(P_r), "млн лет, среднее", round(P_r.mean(), 1), "млн лет")

# %% [markdown]
# Получается 306 или 307 млн лет. Разница равна шагу данных, поэтому нельзя сказать,
# меняется ли период.
#
# Период по $\lambda$ — интервал между прохождениями нулевой долготы. Долгота убывает, поэтому
# в этот момент $\lambda$ скачком меняется от $0°$ к $360°$.

# %%
k0 = np.where(np.diff(lam) > 180)[0] + 1
P_lam = np.diff(t[k0])
print("T_lambda от", round(P_lam.min()), "до", round(P_lam.max()), "млн лет, среднее", round(P_lam.mean(), 1), "млн лет")

plt.figure(figsize=(8, 4))
plt.plot(np.arange(1, len(P_lam) + 1), P_lam, ".")
plt.xlabel("номер витка $N$")
plt.ylabel(r"$T_\lambda$, млн лет")
plt.show()

# %% [markdown]
# Период по долготе волнами меняется от витка к витку. Плоскость орбиты прецессирует и меняет наклон
# ($L_x$, $L_y$ не сохраняются), поэтому проекция угла на плоскость диска меняется неравномерно.
#
# ## Ответ
#
# | Пункт | Результат |
# |---|---|
# | 3) Сохраняется | $L_z = -3205.875$ кпк·км/с |
# | 3) $\delta L_z$ | $2\cdot10^{-13}$, на 2–3 порядка больше точности чисел в файле (ошибки интегратора) |
# | 4) $r_\pi$, $r_\alpha$ | $13.633$ и $16.670$ кпк, $e = 0.100$ |
# | 4) $R_\pi$, $R_\alpha$ | $13.369$ и $16.637$ кпк, $e = 0.109$ |
# | 5) $T_r$ | от 306 до 307 млн лет (среднее 306.4), различие равно шагу данных |
# | 5) $T_\lambda$ | от 409 до 446 млн лет (среднее 427.1), меняется от витка к витку |
