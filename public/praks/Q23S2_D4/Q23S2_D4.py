# %% [markdown]
# # Q23S2 · D4. What spring is like on Mars
#
# [Условие (PDF)](https://astroedu.ru/assets/problems/hq/2023/Q23S2D.pdf) · данные: `ephemeris.dat`
#
# Даны эфемериды Марса за 2023–2028 гг.: $\alpha$, $\delta$, блеск, расстояния до Земли $d$
# и до Солнца $r$. Нужно найти кеплеровы элементы орбиты Марса на 1 сентября 2023 г.
# и проверить, пропорциональна ли освещённость от Марса его фазе.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.optimize import curve_fit
from astropy.time import Time
from astropy.coordinates import SkyCoord
import astropy.units as u

DATA = ""  # folder with the task files

# %% [markdown]
# 1. Прочитаем данные и переведём даты в юлианские дни.

# %%
df = pd.read_csv(DATA + "ephemeris.dat", sep="\t")
t = Time(list(pd.to_datetime(df["Date"], format="%Y-%b-%d").dt.strftime("%Y-%m-%d"))).jd
r, dist, mag = df["r"].values, df["d"].values, df["Mag"].values
df.head()

# %% [markdown]
# ## a) Кеплеровы элементы
#
# 2. **$a$, $e$, период и средняя аномалия.** Расстояние до Солнца меняется по закону Кеплера:
#
# $$r = a(1 - e\cos E), \qquad E - e\sin E = M = M_0 + \frac{2\pi(t - t_0)}{P},$$
#
# где $M_0$ — средняя аномалия на $t_0$ = 1 сентября 2023 г. Подгоним эту зависимость к $r(t)$.
# Уравнение Кеплера решаем итерациями $E \leftarrow M + e\sin E$.

# %%
t0 = Time("2023-09-01").jd

def kepler_E(M, e):
    E = M
    for _ in range(50):
        E = M + e * np.sin(E)
    return E

def r_model(t, a, e, M0, P):
    return a * (1 - e * np.cos(kepler_E(M0 + 2 * np.pi * (t - t0) / P, e)))

# start: a and e from the min and max r
p0 = [(r.max() + r.min()) / 2, (r.max() - r.min()) / (r.max() + r.min()), 4, 687]
popt, pcov = curve_fit(r_model, t, r, p0=p0)
a, e, M0, P = popt
M0 = M0 % (2 * np.pi)
print("a =", round(a, 5), "а. е.,  e =", round(e, 5))
print("P =", round(P, 2), "сут,  M0 =", round(np.degrees(M0), 1), "°")

# %% [markdown]
# 3. **Гелиоцентрические координаты Марса.** Геоцентрический вектор Марса строим по $\alpha$,
# $\delta$, $d$ и поворачиваем из экваториальной системы в эклиптическую на $\varepsilon = 23.44°$.
# Земля движется по кругу радиусом 1 а. е.; в равноденствие её гелиоцентрическая долгота
# равна 180°: $L_\oplus = 180° + 360°\,(t - t_{eq})/365.2422$. Складываем два вектора.

# %%
c = SkyCoord(df["RA"], df["Dec"], unit=(u.hourangle, u.deg))
ra, dec = c.ra.rad, c.dec.rad
eps = np.radians(23.44)
xq, yq, zq = np.cos(dec) * np.cos(ra), np.cos(dec) * np.sin(ra), np.sin(dec)
t_eq = Time("2023-03-20 21:25").jd
LE = np.pi + 2 * np.pi * (t - t_eq) / 365.2422
# heliocentric ecliptic coordinates of Mars, au
X = dist * xq + np.cos(LE)
Y = dist * (yq * np.cos(eps) + zq * np.sin(eps)) + np.sin(LE)
Z = dist * (-yq * np.sin(eps) + zq * np.cos(eps))

# %% [markdown]
# 4. **Наклонение $i$ и долгота узла $\Omega$.** Все точки лежат в плоскости орбиты, проходящей
# через Солнце:
#
# $$Z = \tan i\,(Y\cos\Omega - X\sin\Omega).$$

# %%
def plane(xy, i, Om):
    return np.tan(i) * (xy[1] * np.cos(Om) - xy[0] * np.sin(Om))

pp, pc = curve_fit(plane, [X, Y], Z, p0=[0.03, 0.9])
inc, Om = pp
print("i =", round(np.degrees(inc), 2), "°,  Omega =", round(np.degrees(Om) % 360, 1), "°")

# %% [markdown]
# 5. **Аргумент перигелия $\omega$.** Наклонение мало, поэтому угол от узла до Марса
# $u \approx \lambda - \Omega$, где $\lambda$ — гелиоцентрическая долгота. Истинная аномалия $\nu$
# известна из шага 2: $\tan\frac{\nu}{2} = \sqrt{\frac{1+e}{1-e}}\tan\frac{E}{2}$.
# Тогда $\omega = \lambda - \Omega - \nu$, усредняем по всем точкам.

# %%
lam = np.arctan2(Y, X)
E_t = kepler_E(M0 + 2 * np.pi * (t - t0) / P, e)
nu = 2 * np.arctan(np.sqrt((1 + e) / (1 - e)) * np.tan(E_t / 2))
w = np.degrees(lam - Om - nu) % 360
print("omega =", round(np.mean(w), 1), "°, разброс по точкам", round(np.std(w), 1), "°")

# %% [markdown]
# Разброс $\omega$ около 1° даёт круговая орбита Земли, поэтому точность $\Omega$ и $\omega$
# порядка 0.5°.
#
# ## b) Пропорциональна ли освещённость фазе?
#
# 6. Фазовый угол $\psi$ (Солнце — Марс — Земля) находим из треугольника со сторонами $r$, $d$
# и 1 а. е.: $\cos\psi = \dfrac{r^2 + d^2 - 1}{2rd}$, фаза $k = (1 + \cos\psi)/2$.
# Чтобы сравнивать «при прочих равных», уберём расстояния: $m_0 = m - 5\lg(rd)$.
# Если освещённость пропорциональна фазе, то $m_0 = \text{const} - 2.5\lg k$.

# %%
cos_psi = (r**2 + dist**2 - 1) / (2 * r * dist)
psi = np.degrees(np.arccos(cos_psi))
k = (1 + cos_psi) / 2
m0 = mag - 5 * np.log10(r * dist)

# straight line m0 = A + B psi
pl = np.polyfit(psi, m0, 1)
const = np.mean(m0 + 2.5 * np.log10(k))

pg = np.linspace(0, 45, 100)
plt.figure(figsize=(8, 4))
plt.plot(psi, m0, ".", label="эфемериды")
plt.plot(pg, np.polyval(pl, pg), "r", label="прямая")
plt.plot(pg, const - 2.5 * np.log10((1 + np.cos(np.radians(pg))) / 2), "k--", label="освещённость $\\propto$ фазе")
plt.gca().invert_yaxis()
plt.xlabel("фазовый угол $\\psi$, °")
plt.ylabel("$m - 5\\lg(rd)$, зв. вел.")
plt.legend()
plt.show()
print("m0 =", round(pl[1], 2), "+", round(pl[0], 4), "* psi")
print("при psi = 40°: фаза k =", round((1 + np.cos(np.radians(40))) / 2, 2),
      ", освещённость по данным x", round(10 ** (-0.4 * pl[0] * 40), 2))

# %% [markdown]
# Нет, не пропорциональна. При $\psi = 40°$ фаза уменьшается всего до 0.88, а освещённость
# падает почти вдвое. Поверхность Марса рассеивает свет не как идеально равномерный диск:
# освещённая часть видна всё более косо, на ней появляются тени от неровностей.
#
# ## Ответ
#
# a) Элементы орбиты Марса на 1 сентября 2023 г. (эклиптика и равноденствие даты):
#
# | Элемент | Значение |
# |---|---|
# | большая полуось $a$ | $1.52364$ а. е. |
# | эксцентриситет $e$ | $0.09344$ |
# | наклонение $i$ | $1.84°$ |
# | долгота восходящего узла $\Omega$ | $49.2° \pm 0.5°$ |
# | аргумент перигелия $\omega$ | $286.6° \pm 0.5°$ |
# | средняя аномалия $M_0$ | $228.8°$ |
# | период $P$ | $686.99$ сут |
#
# b) Нет. Приведённый блеск $m_0 \approx -1.55 + 0.017\,\psi$: при $\psi = 40°$ освещённость
# падает в 1.9 раза ($\times 0.54$), а фаза — только до $0.88$.
