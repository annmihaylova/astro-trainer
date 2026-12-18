# %% [markdown]
# # Q25S2 · D1. Козырь в галактическом рукаве
#
# [Условие (PDF)](https://astroedu.ru/assets/problems/hq/2025/Q25S2D.pdf) · данные: `r_curve.txt`
#
# Рукава Стрельца и Персея заданы логарифмическими спиралями $R(\lambda) = |R_0 - X_0|\,e^{\lambda\tan i}$.
# Нужно нарисовать рукава в гелиоцентрических координатах, найти расстояние от Солнца до каждого
# рукава и построить лучевую скорость объектов в рукавах в зависимости от галактической долготы $l$.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"

DATA = ""  # folder with the task files

# %% [markdown]
# Параметры рукавов из условия и кривая вращения: $R$ (кпк) и круговая скорость $\Theta$ (км/с).

# %%
R0 = 8.0
arms = {"Стрельца": (1.3, -13.0), "Персея": (-1.7, -6.2)}  # X0 (kpc), i (deg)

rc = pd.read_csv(DATA + "r_curve.txt", sep=r"\s+", names=["R", "V"])
Theta0 = np.interp(R0, rc.R, rc.V)
print("Theta(R0) =", round(Theta0, 1), "км/с")

# %% [markdown]
# ## a) Схема рукавов
#
# 1. Ось $X$ от Солнца к центру, $Y$ по вращению, центр в точке $(R_0, 0)$. Это вид с северного
#    полюса Галактики, вращение по часовой стрелке. Долгота $\lambda$ отсчитывается от направления
#    «центр → Солнце» тоже по часовой стрелке, поэтому
#
#    $$X = R_0 - R\cos\lambda,\qquad Y = R\sin\lambda.$$
#
#    При $\lambda = 0$ рукав пересекает ось $X$ в точке $X_0$, как и сказано в условии.
#
# 2. Берём $\lambda \in [-90°; 90°]$: по четверти оборота в каждую сторону от линии «Солнце — центр».
#    Это окрестность Солнца в несколько кпк, где рукава действительно прослежены.

# %%
lam = np.radians(np.linspace(-90, 90, 2001))

def arm_xy(X0, i):
    R = abs(R0 - X0) * np.exp(lam * np.tan(np.radians(i)))
    return R0 - R * np.cos(lam), R * np.sin(lam), R

fig, ax = plt.subplots(figsize=(7, 7))
for name, (X0, i) in arms.items():
    X, Y, R = arm_xy(X0, i)
    ax.plot(X, Y, lw=2, label="рукав " + name)
ax.plot(0, 0, "o", color="gold", mec="k", ms=12, label="Солнце")
ax.plot(R0, 0, "ko", ms=12, label="центр Галактики")
ax.set_aspect("equal")
ax.set_xlabel("$X$, кпк")
ax.set_ylabel("$Y$, кпк")
ax.legend(loc="lower left")
plt.show()

# %% [markdown]
# Рукав Стрельца проходит между Солнцем и центром, рукав Персея — снаружи.
#
# ## b) Расстояние от Солнца до рукавов
#
# Ближайшая точка рукава лежит не точно на оси $X$: спираль наклонена к окружности на угол $i$.
# Поэтому берём минимум $\sqrt{X^2 + Y^2}$ по точкам рукава.

# %%
for name, (X0, i) in arms.items():
    X, Y, R = arm_xy(X0, i)
    print("рукав", name, ": d =", round(np.hypot(X, Y).min(), 2), "кпк")

# %% [markdown]
# Это чуть меньше $|X_0|$. $X_0$ дано с точностью $0.1$ кпк, поэтому погрешность около $0.05$ кпк.
#
# ## c) Лучевая скорость от долготы
#
# Объекты рукава и Солнце движутся по окружностям. Для кругового вращения известна формула
#
# $$V_r = \left(\Theta(R)\,\frac{R_0}{R} - \Theta_0\right)\sin l,$$
#
# где $l$ — галактическая долгота точки, $\tan l = Y/X$. $\Theta(R)$ берём интерполяцией по таблице.

# %%
plt.figure(figsize=(8, 4))
for name, (X0, i) in arms.items():
    X, Y, R = arm_xy(X0, i)
    l = np.degrees(np.arctan2(Y, X)) % 360
    Vr = (np.interp(R, rc.R, rc.V) * R0 / R - Theta0) * np.sin(np.radians(l))
    print("рукав", name, ": V_r от", round(Vr.min()), "до", round(Vr.max()), "км/с")
    plt.plot(l, Vr, ".", ms=2, label="рукав " + name)
plt.axhline(0, color="gray", lw=0.8)
plt.xticks(np.arange(0, 361, 45))
plt.xlabel("$l$, °")
plt.ylabel("$V_r$, км/с")
plt.legend()
plt.show()

# %% [markdown]
# Рукав Стрельца внутри солнечной орбиты, угловая скорость там больше: в I квадранте объекты
# удаляются, в IV приближаются. Петли — участки, где луч зрения пересекает рукав дважды;
# дальний участок в IV квадранте уходит за солнечный круг, и там $V_r > 0$.
# Рукав Персея снаружи, знаки обратные: во II квадранте $V_r < 0$, в III $V_r > 0$.
#
# ## Ответ
#
# | Пункт | Результат |
# |---|---|
# | a) | схема выше, $\lambda \in [-90°; 90°]$ |
# | b) Рукав Стрельца | $1.27 \pm 0.05$ кпк |
# | b) Рукав Персея | $1.69 \pm 0.05$ кпк |
# | c) | график $V_r(l)$ выше: Стрелец до $+79$ км/с в I и до $-24$ км/с в IV квадранте, Персей от $-31$ до $+58$ км/с: $< 0$ во II и $> 0$ в III |
