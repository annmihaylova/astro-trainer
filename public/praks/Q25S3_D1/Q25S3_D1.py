# %% [markdown]
# # Q25S3 · D1. Апокалипсис не сегодня
#
# [Условие (PDF)](https://astroedu.ru/assets/problems/hq/2025/Q25S3D.pdf) · данные: `ast_cat.dat`
#
# Дан каталог орбит астероидов, сближающихся с Землёй: $e$, $a$, $i$, $\Omega$, $\omega$.
# Нужно записать матрицу перехода из орбитальной системы в эклиптическую, посчитать, сколько
# орбит «зацеплены» с орбитой Земли, и нарисовать, где эти орбиты протыкают плоскость эклиптики
# внутри земной орбиты.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"

DATA = ""  # folder with the task files

# %% [markdown]
# ## a) Матрица поворота
#
# Из системы $\mathcal{O}'$ в $\mathcal{O}$ переходим тремя поворотами: на $\omega$ вокруг $z'$
# (перицентр уходит от линии узлов), на $i$ вокруг линии узлов (наклоняем плоскость орбиты)
# и на $\Omega$ вокруг $z$ (линия узлов встаёт на свою долготу):
#
# $$R_z(\varphi) = \begin{pmatrix}\cos\varphi & -\sin\varphi & 0\\ \sin\varphi & \cos\varphi & 0\\ 0&0&1\end{pmatrix},\qquad
# R_x(i) = \begin{pmatrix}1&0&0\\ 0&\cos i&-\sin i\\ 0&\sin i&\cos i\end{pmatrix},\qquad
# A = R_z(\Omega)\,R_x(i)\,R_z(\omega).$$
#
# Перемножив, получим
#
# $$A = \begin{pmatrix}
# \cos\Omega\cos\omega - \sin\Omega\sin\omega\cos i & -\cos\Omega\sin\omega - \sin\Omega\cos\omega\cos i & \sin\Omega\sin i\\
# \sin\Omega\cos\omega + \cos\Omega\sin\omega\cos i & -\sin\Omega\sin\omega + \cos\Omega\cos\omega\cos i & -\cos\Omega\sin i\\
# \sin\omega\sin i & \cos\omega\sin i & \cos i
# \end{pmatrix},\qquad \vec r = A\,\vec r',\quad \vec r' = r(\cos\nu,\ \sin\nu,\ 0).$$
#
# ## b) Сколько орбит зацеплено с земной
#
# 1. Прочитаем данные.

# %%
cols = ["full", "num", "name", "e", "a", "i", "Om", "w"]
df = pd.read_csv(DATA + "ast_cat.dat", header=None, names=cols)
e, a = df["e"].values, df["a"].values
Om, w = np.radians(df["Om"].values), np.radians(df["w"].values)
print(len(df), "астероидов")

# %% [markdown]
# 2. Орбита пересекает плоскость эклиптики в узлах. Из третьей строки матрицы
# $z = r\sin i\,\sin(\nu+\omega)$, значит, узлы при $\nu = -\omega$ (восходящий) и $\nu = \pi-\omega$
# (нисходящий):
#
# $$r_1 = \frac{a(1-e^2)}{1+e\cos\omega},\qquad r_2 = \frac{a(1-e^2)}{1-e\cos\omega}.$$
#
# 3. Орбиты зацеплены, если ровно один узел лежит внутри земной орбиты ($r < 1$ а. е.), а другой
# снаружи. Если оба внутри или оба снаружи, орбиты можно растащить.

# %%
r1 = a * (1 - e**2) / (1 + e * np.cos(w))
r2 = a * (1 - e**2) / (1 - e * np.cos(w))
in1, in2 = r1 < 1, r2 < 1
linked = in1 != in2
print("зацеплены:", linked.sum(), "орбит")

# %% [markdown]
# ## c) Точки пересечения внутри земной орбиты
#
# Берём у зацепленных орбит тот узел, что внутри 1 а. е. Восходящий узел лежит в направлении
# $\Omega$, нисходящий — в противоположном:
#
# $$x = \pm r\cos\Omega,\qquad y = \pm r\sin\Omega.$$

# %%
r = np.where(in1, r1, r2)[linked]
sgn = np.where(in1, 1, -1)[linked]
x = sgn * r * np.cos(Om[linked])
y = sgn * r * np.sin(Om[linked])

t = np.linspace(0, 2 * np.pi, 400)
plt.figure(figsize=(7, 7))
plt.scatter(x, y, s=6, label="точки пересечения")
plt.plot(np.cos(t), np.sin(t), "k--", lw=1, label="орбита Земли")
plt.plot(0, 0, "*", color="orange", ms=12, label="Солнце")
plt.gca().set_aspect("equal")
plt.xlabel("$x$, а. е.")
plt.ylabel("$y$, а. е.")
plt.legend(loc="lower center", bbox_to_anchor=(0.5, 1.0), ncol=3, fontsize=8)
plt.show()

# %% [markdown]
# Объектов не очень много, заполнение неравномерное. Выделяется группа объектов с очень
# близкими к Солнцу точками пересечения.
#
# ## Ответ
#
# | Пункт | Результат |
# |---|---|
# | a) | $A = R_z(\Omega)\,R_x(i)\,R_z(\omega)$, явный вид выше |
# | b) | зацеплены **1317** орбит из 3392 |
# | c) | диаграмма выше: заполнение неравномерное, выделяется группа точек очень близко к Солнцу |
