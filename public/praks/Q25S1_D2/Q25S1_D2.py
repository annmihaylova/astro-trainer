# %% [markdown]
# # Q25S1 · D2. Работа над ошибками
#
# [Условие (PDF)](https://astroedu.ru/assets/problems/hq/2025/Q25S1D.pdf) · данные: `mystsat.csv`
#
# Дано 500 наблюдений спутника Земли из разных мест: момент (MJD), широта и долгота
# наблюдателя, высота и азимут спутника. Нужно оценить большую полуось орбиты
# и наклонение орбиты к экватору.

# %%
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.optimize import curve_fit
import astropy.units as u
from astropy.time import Time
from astropy.coordinates import SkyCoord, AltAz, EarthLocation
from astropy.timeseries import LombScargle

DATA = ""  # folder with the task files

# %% [markdown]
# 1. Прочитаем данные.

# %%
data = pd.read_csv(DATA + "mystsat.csv")
data.head()

# %% [markdown]
# 2. Переведём высоту и азимут в экваториальные координаты $\alpha$, $\delta$ с помощью `astropy`.

# %%
time = Time(data["MJD"], format="mjd")
place = EarthLocation(lat=data["lat"].values * u.deg, lon=data["lon"].values * u.deg)
altaz = SkyCoord(alt=data["alt"].values * u.deg, az=data["az"].values * u.deg,
                 frame=AltAz(obstime=time, location=place))
eq = altaz.transform_to("icrs")
alpha, delta = eq.ra.deg, eq.dec.deg

# %% [markdown]
# 3. **Наклонение.** Спутник движется по большому кругу, наклонённому к экватору на угол $i$,
# поэтому его координаты связаны так:
#
# $$\tan\delta = \tan i \cdot \sin(\alpha + \alpha_0).$$
#
# Подгоним эту кривую к точкам.

# %%
def track(a, i, a0):
    return np.degrees(np.arctan(np.tan(np.radians(i)) * np.sin(np.radians(a + a0))))

popt, pcov = curve_fit(track, alpha, delta, p0=[25, 0])
i = popt[0]
spread = np.std(delta - track(alpha, *popt))

x = np.linspace(0, 360, 500)
plt.figure(figsize=(8, 4))
plt.scatter(alpha, delta, s=5)
plt.plot(x, track(x, *popt), "r")
plt.xlabel(r"$\alpha$, °")
plt.ylabel(r"$\delta$, °")
plt.show()
print("i =", round(i, 1), "°, разброс точек около кривой", round(spread, 1), "°")

# %% [markdown]
# Точки разбросаны около кривой примерно на $1.5°$: за три года орбита немного поворачивается,
# и это и есть точность ответа. Наклонение $i \approx 27.5° \pm 1.5°$.
#
# 4. **Период.** Склонение спутника меняется с периодом его обращения. Найдём этот период
# по периодограмме Ломба — Скаргла. Это аналог преобразования Фурье для неравномерных
# по времени данных: для каждого пробного периода к точкам подгоняется синусоида,
# и чем лучше она ложится, тем выше пик.

# %%
freq = np.linspace(1 / 40, 1 / 10, 100000)
power = LombScargle(data["MJD"], delta).power(freq)
P = 1 / freq[np.argmax(power)]

plt.figure(figsize=(8, 3))
plt.plot(1 / freq, power)
plt.xlabel("$P$, сут")
plt.ylabel("мощность")
plt.show()
print("P =", round(P, 2), "сут")

# %% [markdown]
# 5. **Большая полуось** по третьему закону Кеплера:
#
# $$a = \left(\frac{G M_\oplus P^2}{4\pi^2}\right)^{1/3}.$$

# %%
GM = 3.986e14  # m^3/s^2
a = (GM * (P * 86400) ** 2 / (4 * np.pi ** 2)) ** (1 / 3)
print("a =", round(a / 1e3), "км")

# %% [markdown]
# Период 27.3 суток и $a \approx 4\cdot10^5$ км: этот «спутник» — Луна.
#
# ## Ответ
#
# | Величина | Значение |
# |---|---|
# | Наклонение к экватору | $i \approx 27.5° \pm 1.5°$ |
# | Период | $27.3$ сут |
# | Большая полуось | $a \approx 4\cdot10^5$ км (Луна) |
