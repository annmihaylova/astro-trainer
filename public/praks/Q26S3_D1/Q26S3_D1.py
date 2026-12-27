# %% [markdown]
# # Q26S3 · D1. Ламянь по-ченьски
#
# [Условие (PDF)](https://astroedu.ru/assets/problems/hq/2026/Q26S3D.pdf) · данные: `XYZ.txt`
#
# Даны гелиоцентрические декартовы координаты цефеид. Цефеиды молодые и лежат в диске Галактики,
# поэтому по ним видно, как он изогнут. Построить карты числа объектов и медианного $Z$ по клеткам,
# найти наклон $Z(Y)$ в полосах.

# %%
import numpy as np
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.optimize import curve_fit
from scipy.stats import binned_statistic_2d

DATA = ""  # folder with the task files

# %% [markdown]
# ## a) Отбор

# %%
X, Y, Z = np.loadtxt(DATA + "XYZ.txt", unpack=True)
ok = (X >= -12) & (X <= 10) & (Y >= -15) & (Y <= 15) & (Z >= -5) & (Z <= 5)
X, Y, Z = X[ok], Y[ok], Z[ok]
print("всего", len(ok), "цефеид, осталось", ok.sum())

# %% [markdown]
# ## b) Карта в плоскости $(X, Y)$
#
# Шкалу цвета ограничиваем $\pm1$ кпк, иначе её растянут несколько точек с большим $|Z|$.

# %%
fig, ax = plt.subplots(figsize=(7, 8))
sc = ax.scatter(X, Y, c=Z, s=6, cmap="coolwarm", vmin=-1, vmax=1)
ax.plot(0, 0, "*", color="k", ms=10, label="Солнце")
ax.set_aspect("equal")
ax.set_xlabel("$X$, кпк")
ax.set_ylabel("$Y$, кпк")
ax.legend(loc="upper left")
fig.colorbar(sc, ax=ax, shrink=0.7, label="$Z$, кпк")
plt.show()

# %% [markdown]
# Около Солнца цефеиды лежат в плоскости ($Z\approx0$). Со стороны антицентра ($X<0$) $Z$ в основном
# положительна при $Y>0$ и отрицательна при $Y<0$. Это изгиб диска.
#
# ## c) Число объектов в клетках $2\times2$ кпк

# %%
xe = np.arange(-12, 10.1, 2)
ye = np.arange(-15, 15.1, 2)
cnt = binned_statistic_2d(X, Y, None, "count", bins=[xe, ye]).statistic

fig, ax = plt.subplots(figsize=(7, 8))
im = ax.pcolormesh(xe, ye, np.where(cnt > 0, cnt, np.nan).T)
ax.set_aspect("equal")
ax.set_xlabel("$X$, кпк")
ax.set_ylabel("$Y$, кпк")
fig.colorbar(im, ax=ax, shrink=0.7, label="число цефеид в клетке")
plt.show()

# %% [markdown]
# Больше всего цефеид около Солнца: каталог неполон, далёкие звёзды теряются.
#
# ## d) Медиана $Z$ в клетках
#
# Клетки, где меньше 3 объектов, не показываем: медиана по 1–2 точкам ничего не значит.

# %%
zmed = binned_statistic_2d(X, Y, Z, "median", bins=[xe, ye]).statistic
zmed[cnt < 3] = np.nan

fig, ax = plt.subplots(figsize=(7, 8))
im = ax.pcolormesh(xe, ye, zmed.T, cmap="coolwarm", vmin=-1, vmax=1)
ax.set_aspect("equal")
ax.set_xlabel("$X$, кпк")
ax.set_ylabel("$Y$, кпк")
fig.colorbar(im, ax=ax, shrink=0.7, label="медиана $Z$, кпк")
plt.show()

# %% [markdown]
# При $Y<-5$ кпк медиана $Z$ почти везде отрицательна, при $Y>5$ кпк в основном положительна.
# Около Солнца $Z\approx 0$.
#
# ## e) Наклон $Z(Y)$ в полосах
#
# Полосы шириной 2 кпк по $X$, границы те же, что у клеток. Если в полосе не меньше 20 объектов, подгоняем
# прямую $Z = Z_0 + bY$. Характерное $X$ — среднее по полосе.

# %%
def line(y, Z0, b):
    return Z0 + b * y

rows = []
print(" полоса X, кпк    N    <X>     Z0, кпк           b")
for x1, x2 in zip(xe[:-1], xe[1:]):
    s = (X >= x1) & (X < x2)
    if s.sum() < 20:
        print(f"[{x1:4.0f},{x2:4.0f})  {s.sum():4d}  пропускаем")
        continue
    popt, pcov = curve_fit(line, Y[s], Z[s])
    ez0, eb = np.sqrt(np.diag(pcov))
    rows.append([x1, X[s].mean(), *popt, ez0, eb])
    print(f"[{x1:4.0f},{x2:4.0f})  {s.sum():4d}  {X[s].mean():5.2f}  {popt[0]:6.2f} ± {ez0:.2f}  {popt[1]:6.3f} ± {eb:.3f}")
x1s, xm, z0, b, ez0, eb = np.array(rows).T

# %%
fig, ax = plt.subplots(1, 2, figsize=(10, 4))
ax[0].errorbar(xm, z0, ez0, fmt="o", capsize=3)
ax[0].set_ylabel("$Z_0$, кпк")
ax[1].errorbar(xm, b, eb, fmt="o", capsize=3, color="C1")
ax[1].set_ylabel("$b$")
for a in ax:
    a.axhline(0, color="gray", lw=1)
    a.set_xlabel(r"$\langle X\rangle$ полосы, кпк")
plt.tight_layout()
plt.show()

# %% [markdown]
# Наклон $b$ положительный и растёт к антицентру: от $\approx0.015$ при $X = 3$–7 кпк до
# $\approx0.05$ при $X\approx-3\ldots-5$ кпк. Там на 10 кпк по $Y$ диск поднимается на полкилопарсека:
# при $Y>0$ он изогнут вверх, при $Y<0$ вниз. $Z_0$ к антицентру уходит в минус. В полосе $[-10, -8)$
# мало точек, и ошибка велика.
#
# ## f) $Z(Y)$ по полосам
#
# Ось $Z$ обрезана на $\pm2$ кпк, чтобы был виден наклон.

# %%
fig, axs = plt.subplots(4, 3, figsize=(10, 10), sharex=True, sharey=True)
axs = axs.ravel()
yy = np.array([-15, 15])
for a, x1, z0k, bk in zip(axs, x1s, z0, b):
    s = (X >= x1) & (X < x1 + 2)
    a.scatter(Y[s], Z[s], s=4, alpha=0.6)
    a.plot(yy, line(yy, z0k, bk), "r")
    a.set_title(f"$X$ от {x1:.0f} до {x1 + 2:.0f} кпк", fontsize=9)
for a in axs[len(x1s):]:
    a.axis("off")
axs[0].set_ylim(-2, 2)
fig.supxlabel("$Y$, кпк")
fig.supylabel("$Z$, кпк")
plt.tight_layout()
plt.show()

# %% [markdown]
# ## Ответ
#
# После отбора осталось 1698 цефеид.
#
# | Полоса $X$, кпк | $N$ | $\langle X\rangle$, кпк | $Z_0$, кпк | $b$ |
# |---|---|---|---|---|
# | [−10, −8) | 20 | −9.01 | $-0.57 \pm 0.22$ | $0.014 \pm 0.037$ |
# | [−8, −6) | 57 | −6.89 | $-0.33 \pm 0.12$ | $0.039 \pm 0.018$ |
# | [−6, −4) | 147 | −4.82 | $-0.19 \pm 0.04$ | $0.054 \pm 0.007$ |
# | [−4, −2) | 209 | −2.94 | $-0.12 \pm 0.03$ | $0.053 \pm 0.006$ |
# | [−2, 0) | 305 | −1.04 | $-0.05 \pm 0.03$ | $0.033 \pm 0.005$ |
# | [0, 2) | 428 | 0.98 | $-0.06 \pm 0.02$ | $0.019 \pm 0.004$ |
# | [2, 4) | 285 | 2.88 | $-0.05 \pm 0.03$ | $0.015 \pm 0.005$ |
# | [4, 6) | 129 | 4.87 | $-0.06 \pm 0.07$ | $0.015 \pm 0.009$ |
# | [6, 8) | 69 | 6.90 | $-0.09 \pm 0.14$ | $0.016 \pm 0.017$ |
# | [8, 10) | 38 | 8.94 | $0.17 \pm 0.31$ | $0.004 \pm 0.043$ |
#
# Полоса $[-12, -10)$ пропущена: в ней меньше 20 объектов.
