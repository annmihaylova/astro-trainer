# %% [markdown]
# # Q25S3 · D2. Звёздно-полевые тропы
#
# [Условие (PDF)](https://astroedu.ru/assets/problems/hq/2025/Q25S3D.pdf) · данных нет, задача на вывод и численное интегрирование
#
# Политропа — равновесная звезда с уравнением состояния $P = K\rho^{1+1/n}$. В первой части
# методом размерностей связываем $K$ с массой и радиусом. Во второй решаем уравнение
# Лейна — Эмдена методом Рунге — Кутты 4-го порядка и строим $\theta(\xi)$ и $\rho(\xi)$.

# %%
import numpy as np
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"

# %% [markdown]
# ## a) Связь $K$ с массой и радиусом
#
# Из $P = K\rho^{1+1/n}$ размерность $K$:
#
# $$[K] = \frac{\text{кг}\,\text{м}^{-1}\text{с}^{-2}}{(\text{кг}\,\text{м}^{-3})^{1+1/n}}
# = \text{м}^{\frac{2n+3}{n}}\,\text{кг}^{-\frac1n}\,\text{с}^{-2}.$$
#
# Звезду держит гравитация, поэтому ищем $K = C_n\, G^\alpha \mathfrak M^\beta R^\gamma$
# ($[G] = \text{м}^3\,\text{кг}^{-1}\text{с}^{-2}$). Приравниваем степени секунд, килограммов и метров:
#
# $$-2 = -2\alpha,\qquad -\tfrac1n = -\alpha + \beta,\qquad \tfrac{2n+3}{n} = 3\alpha + \gamma
# \quad\Rightarrow\quad \alpha = 1,\ \beta = \frac{n-1}{n},\ \gamma = \frac{3-n}{n},$$
#
# $$\boxed{K = C_n\, G\, \mathfrak M^{\frac{n-1}{n}} R^{\frac{3-n}{n}}},$$
#
# где безразмерный $C_n$ зависит только от $n$.
#
# ## b) Единственная масса при заданном $K$
#
# Масса не зависит от радиуса, когда показатель при $R$ равен нулю: $\dfrac{3-n}{n} = 0$, то есть
# $\boxed{n = 3}$. Тогда $\mathfrak M \propto (K/G)^{3/2}$.
#
# ## c) Радиус не зависит от массы
#
# Показатель при $\mathfrak M$ равен нулю при $n = 1$: $\boxed{P = K\rho^2}$.
#
# В реальности таких звёзд не существует: «адекватные» для звёзд значения индекса лежат примерно
# в интервале $1.5 \lesssim n \lesssim 3.5$.
#
# ## d) Явное уравнение для $\theta''$
#
# Раскроем производную в (2):
#
# $$\frac{1}{\xi^2}\left(2\xi\theta' + \xi^2\theta''\right) = -\theta^n
# \quad\Rightarrow\quad \boxed{\theta'' = -\theta^n - \frac{2}{\xi}\theta'}.$$
#
# ## e) Численное интегрирование
#
# 1. Заменой $z_1 = \theta$, $z_2 = \theta'$ сводим уравнение к системе
#
# $$z_1' = z_2,\qquad z_2' = -z_1^n - \frac{2 z_2}{\xi},\qquad z_1(0) = 1,\ z_2(0) = 0.$$
#
# В точке $\xi = 0$ слагаемое $2z_2/\xi$ не определено, там полагаем $z_2' = 0$.
#
# 2. Напишем шаг Рунге — Кутты по формулам из условия и будем шагать с $h = 10^{-3}$, пока
# $\theta$ не станет отрицательной: это поверхность звезды $\xi_1$.

# %%
def rk4(f, x, y, h):
    k1 = f(x, y)
    k2 = f(x + h / 2, y + h / 2 * k1)
    k3 = f(x + h / 2, y + h / 2 * k2)
    k4 = f(x + h, y + h * k3)
    return y + h / 6 * (k1 + 2 * k2 + 2 * k3 + k4)

def lane_emden(n, h=1e-3, xi_max=20):
    # z = (theta, theta'); the 2 z2 / x term is dropped at x = 0
    f = lambda x, z: np.array([z[1], -abs(z[0])**n - (2 * z[1] / x if x > 0 else 0)])
    xi = np.arange(0, xi_max, h)
    th = np.zeros((len(xi), 2))
    th[0] = [1, 0]
    for k in range(1, len(xi)):
        th[k] = rk4(f, xi[k - 1], th[k - 1], h)
        if th[k, 0] < 0:  # surface reached
            return xi[:k + 1], th[:k + 1, 0]
    return xi, th[:, 0]

# %% [markdown]
# 3. Построим $\theta(\xi)$ для нескольких $n$ и найдём $\xi_1$ (линейно между двумя последними шагами).

# %%
ns = [0, 0.5, 1, 1.5, 2, 3, 4]
sol = {n: lane_emden(n) for n in ns}

plt.figure(figsize=(8, 4))
for n in ns:
    xi, th = sol[n]
    xi1 = xi[-2] + (xi[1] - xi[0]) * th[-2] / (th[-2] - th[-1])
    plt.plot(xi, th, label=f"$n = {n}$")
    print("n =", n, ": ξ1 =", round(xi1, 3))
plt.xlim(0, 16)
plt.ylim(0, 1.02)
plt.xlabel(r"$\xi$")
plt.ylabel(r"$\theta$")
plt.legend(ncol=2)
plt.show()

# %% [markdown]
# Для $n = 0$ и $n = 1$ получились точные значения $\sqrt6 = 2.449$ и $\pi$. Чем больше $n$,
# тем медленнее убывает $\theta$ и тем дальше поверхность.
#
# ## f) Когда модель теряет физический смысл
#
# Продолжим интегрирование для $n$, близких к 5, и нарисуем $\theta$ в логарифмическом масштабе.

# %%
plt.figure(figsize=(8, 4))
for n in [4.0, 4.5, 4.8, 5.0]:
    xi, th = lane_emden(n, h=1e-2, xi_max=300)
    plt.plot(xi, th, label=f"$n = {n}$, поверхность при ξ ≈ {xi[-1]:.0f}" if th[-1] < 0 else f"$n = {n}$, поверхности нет")
plt.yscale("log")
plt.ylim(1e-4, 1.1)
plt.xlabel(r"$\xi$")
plt.ylabel(r"$\theta$")
plt.legend()
plt.show()

# %% [markdown]
# При $n \to 5$ радиус $\xi_1$ быстро растёт, а при $n = 5$ функция $\theta$ нигде не обращается
# в ноль (точное решение $\theta = (1+\xi^2/3)^{-1/2}$). При **$n \geqslant 5$** радиус звезды
# бесконечен, это нефизично.
#
# ## g) Профиль плотности
#
# $\rho/\rho_c = \theta^n$, за поверхностью плотность равна нулю.

# %%
plt.figure(figsize=(8, 4))
for n in ns:
    xi, th = sol[n]
    plt.plot(xi, np.where(th > 0, np.abs(th)**n, 0), label=f"$n = {n}$")
plt.xlim(0, 10)
plt.ylim(0, 1.02)
plt.xlabel(r"$\xi$")
plt.ylabel(r"$\rho/\rho_c$")
plt.legend(ncol=2)
plt.show()

# %% [markdown]
# Случай $n = 0$ — тело постоянной плотности: из $P = K\rho^{(n+1)/n}$ следует
# $\rho \propto P^{n/(n+1)} \to \text{const}$ при $n \to 0$. С ростом $n$ вещество всё сильнее
# собирается к центру.
#
# ## Ответ
#
# | Пункт | Результат |
# |---|---|
# | a) | $K = C_n\,G\,\mathfrak M^{(n-1)/n} R^{(3-n)/n}$ |
# | b) | $n = 3$ |
# | c) | $n = 1$, $P = K\rho^2$; в реальности таких звёзд нет |
# | d) | $\theta'' = -\theta^n - 2\theta'/\xi$ |
# | e) | графики выше; $\xi_1 = 2.449,\ 3.142,\ 3.654,\ 6.897,\ 14.97$ для $n = 0,\ 1,\ 1.5,\ 3,\ 4$ |
# | f) | $n \geqslant 5$: радиус бесконечен |
# | g) | $\rho/\rho_c = \theta^n$, графики выше |
