# %% [markdown]
# # Q23S2 · D3. Там увидишь в окнах свет
#
# [Условие (PDF)](https://astroedu.ru/assets/problems/hq/2023/Q23S2D.pdf) · данные: `photo1.jpg`, `photo2.jpg`, `photo1_scaled.png`, `aero.png`
#
# Две фотографии сделаны одновременно с высоты 40 м: на первой заходящая Луна и три далёких дома
# с «горящими» окнами, на второй восход Солнца и ТЭЦ с тремя трубами. Нужно найти высоту труб,
# фазовый угол Луны, долю горящих окон и разброс установки окон по азимуту.

# %%
import numpy as np
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy import ndimage as ndi

DATA = ""  # folder with the task files

# %% [markdown]
# 1. **Масштаб.** Оба кадра сняты на 55 мм, плотность пикселей матрицы 6086.76 на дюйм (из данных
# файла). Фокусное расстояние в пикселях $f = 55/25.4 \cdot 6086.76 \approx 13\,180$ пикс, то есть
# $1° \approx 230$ пикс. Угол от центра кадра по горизонтали $\arctan\frac{x - x_c}{f}$,
# малые углы по вертикали — $(y_1 - y_2)/f$.
#
# 2. **Азимут и расстояние** до точки с известными координатами считаем на плоской Земле:
# смещения к северу и к востоку $R_\oplus\Delta\varphi$ и $R_\oplus\cos\varphi\,\Delta\lambda$.

# %%
p1 = plt.imread(DATA + "photo1.jpg")
p2 = plt.imread(DATA + "photo2.jpg")
sc = plt.imread(DATA + "photo1_scaled.png")[..., :3]
aero = plt.imread(DATA + "aero.png")[..., :3]
f = 55 / 25.4 * 6086.763
xc = p1.shape[1] / 2
Re = 6371e3
lat0, lon0, h0 = 55.929588, 37.523612, 40

def off(x):
    # horizontal angle from the frame centre, deg
    return np.degrees(np.arctan((x - xc) / f))

def azdist(lat, lon):
    dn = np.radians(lat - lat0) * Re
    de = np.radians(lon - lon0) * Re * np.cos(np.radians(lat0))
    return np.degrees(np.arctan2(de, dn)) % 360, np.hypot(dn, de)

A_tec, d_tec = azdist(55.940414, 37.565294)
print("f =", round(f), "пикс;  ТЭЦ: азимут", round(A_tec, 2), "°, расстояние", round(d_tec), "м")

# %% [markdown]
# 3. **Измерения на снимках** (пиксели): оси и верх труб, линия леса под ними, центры Солнца и Луны
# и центры трёх горящих фасадов.

# %%
chim_x = np.array([1621, 1803, 1987])   # photo2: chimney axes
chim_top, tree2 = 2339, 2503            # photo2: chimney tops and tree line
sun_x, sun_y = 3882.5, 2373             # photo2: Sun centre
moon_x, moon_y, tree1 = 736, 1951, 2709 # photo1: Moon centre and tree line under it
bld_x = np.array([4652, 4733, 4850])    # photo1: centres of the glowing facades

fig, ax = plt.subplots(1, 3, figsize=(13, 4))
ax[0].imshow(p2[2250:2560, 1500:2100], extent=(1500, 2100, 2560, 2250))
ax[0].plot(chim_x, [chim_top] * 3, "c+", ms=12)
ax[0].axhline(tree2, color="c", lw=0.8)
ax[0].set_title("трубы ТЭЦ (photo2)")
ax[1].imshow(p2[2200:2560, 3650:4100], extent=(3650, 4100, 2560, 2200))
ax[1].plot(sun_x, sun_y, "c+", ms=12)
ax[1].set_title("Солнце (photo2)")
ax[2].imshow(p1[1850:2750, 400:1100], extent=(400, 1100, 2750, 1850))
ax[2].plot(moon_x, moon_y, "c+", ms=12)
ax[2].axhline(tree1, color="c", lw=0.8)
ax[2].set_title("Луна (photo1)")
plt.tight_layout()
plt.show()

# %% [markdown]
# ## a) Высота труб ТЭЦ
#
# 4. Горизонта на снимке нет, высоты отсчитываем от далёкой линии леса. С высоты 40 м горизонт
# опущен на $\sqrt{2h/R_\oplus} = 0.20°$, а кромка леса видна ещё чуть ниже; принимаем её высоту
# $-0.25°$. Земля у ТЭЦ и у точки съёмки на одном уровне. Тогда при угловой высоте верха трубы
# $\alpha$
#
# $$H = h_0 + d\tan\alpha + \frac{d^2}{2R_\oplus}.$$

# %%
h_tree = -0.25
alpha = np.degrees((tree2 - chim_top) / f) + h_tree
H = h0 + d_tec * np.tan(np.radians(alpha)) + d_tec**2 / (2 * Re)
print("alpha =", round(alpha, 3), "°,  H =", round(H), "м")

# %% [markdown]
# ## b) Фазовый угол Луны
#
# Фазовый угол равен $180° - \psi$, где $\psi$ — угловое расстояние между Солнцем и Луной на небе.
#
# 5. **Азимуты.** На photo2 ориентир — средняя труба ТЭЦ. На photo1 ориентир — три горящих дома:
# снимаем середины их восточных фасадов с аэрофотоснимка (север вверху) и переводим пиксели
# в широту и долготу по углам снимка из условия.

# %%
la1, lo1, la2, lo2 = 55.910917, 37.403556, 55.908073, 37.406904
ny_a, nx_a = aero.shape[:2]
bld_aero = np.array([[450, 675], [350, 560], [362, 330]])   # x, y in aero.png
lat_b = la1 + (la2 - la1) * bld_aero[:, 1] / ny_a
lon_b = lo1 + (lo2 - lo1) * bld_aero[:, 0] / nx_a
A_bld, d_bld = azdist(lat_b, lon_b)

A_moon = np.mean(A_bld - off(bld_x)) + off(moon_x)
A_sun = A_tec - off(chim_x[1]) + off(sun_x)
print("азимуты домов", np.round(A_bld, 2), "°, расстояние", round(np.mean(d_bld)), "м")
print("азимут Солнца", round(A_sun, 2), "°, Луны", round(A_moon, 2), "°")

# %% [markdown]
# 6. **Высоты** светил отсчитываем от линии леса, как в пункте a). Угловое расстояние — по
# сферической теореме косинусов:
#
# $$\cos\psi = \sin h_1\sin h_2 + \cos h_1\cos h_2\cos(A_1 - A_2).$$

# %%
h_sun = np.degrees((tree2 - sun_y) / f) + h_tree
h_moon = np.degrees((tree1 - moon_y) / f) + h_tree
A1, h1, A2, h2 = np.radians([A_sun, h_sun, A_moon, h_moon])
psi = np.degrees(np.arccos(np.sin(h1) * np.sin(h2) + np.cos(h1) * np.cos(h2) * np.cos(A1 - A2)))
print("h_sun =", round(h_sun, 2), "°,  h_moon =", round(h_moon, 2), "°")
print("psi =", round(psi, 2), "°,  фазовый угол", round(180 - psi, 1), "°")

# %% [markdown]
# Луна за 1–2 дня от полнолуния.
#
# ## c) Доля горящих окон
#
# 7. **Всего окон.** На увеличенном фрагменте отдельные окна размыты. Принимаем шаг окон 3 м по
# вертикали (этаж) и по горизонтали. На расстоянии 7.7 км это 25 пикс на фрагменте, поэтому делим
# прямоугольник каждого фасада на клетки 25 × 25 пикс.
#
# 8. **Горящие окна** — яркие пятна: локальные максимумы красного канала, заметно выше окрестности.

# %%
# facade rectangles on photo1_scaled: x0, x1, y0, y1
fac = np.array([[355, 580, 350, 840], [715, 1010, 350, 840], [1110, 1725, 355, 820]])
red = ndi.gaussian_filter(sc[..., 0], 2.5)
peaks = (red == ndi.maximum_filter(red, size=13)) & (red > 0.45) & \
        (red - ndi.minimum_filter(red, size=31) > 0.08)

n_all = n_glow = 0
for x0, x1, y0, y1 in fac:
    n_all += round((x1 - x0) / 25) * round((y1 - y0) / 25)
    n_glow += peaks[y0:y1, x0:x1].sum()
p = n_glow / n_all

yy, xx = np.nonzero(peaks)
plt.figure(figsize=(12, 4.5))
plt.imshow(sc)
plt.plot(xx, yy, "c+", ms=6)
for x0, x1, y0, y1 in fac:
    plt.gca().add_patch(plt.Rectangle((x0, y0), x1 - x0, y1 - y0, fill=False, ec="w"))
plt.xlim(300, 1780)
plt.ylim(880, 300)
plt.show()
print("окон", n_all, ", горящих", n_glow, ":  доля", round(p, 2))

# %% [markdown]
# Два соседних горящих окна иногда сливаются в одно пятно, так что это оценка снизу.
#
# ## d) Ошибка установки окон
#
# 9. Окно — вертикальное зеркало. Мы видим в нём Солнце, если его нормаль отклонена от «идеальной»
# (биссектрисы направлений на Солнце и на нас) не больше чем на $\rho/2$, где $\rho = 0.267°$ —
# угловой радиус Солнца (поворот зеркала на $\varepsilon$ поворачивает луч на $2\varepsilon$).
# Раз окон горит много, фасады стоят почти точно «зеркально», и средняя ошибка равна нулю.
# Тогда при нормальном распределении ошибок с СКО $\sigma$ доля горящих окон
#
# $$p = \int_{-\rho/2}^{\rho/2} \frac{1}{\sqrt{2\pi}\sigma}e^{-\varepsilon^2/2\sigma^2}\,d\varepsilon
# \approx \frac{\rho}{\sqrt{2\pi}\,\sigma}, \qquad \sigma = \frac{\rho}{\sqrt{2\pi}\,p}.$$

# %%
rho = 0.267
sigma = rho / (np.sqrt(2 * np.pi) * p)
print("sigma =", round(sigma, 2), "°")

# %% [markdown]
# ## Ответ
#
# | Пункт | Результат |
# |---|---|
# | a) высота труб ТЭЦ | ≈ 64 м |
# | b) фазовый угол Луны | ≈ 18.7° |
# | c) доля горящих окон | ≈ 0.36 (319 из 895, оценка снизу) |
# | d) СКО установки окон | ≈ 0.3° |
