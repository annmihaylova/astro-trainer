# %% [markdown]
# # Q23S2 · D3. There You'll See Light in the Windows
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2023/Q23S2D.pdf) · data: `photo1.jpg`, `photo2.jpg`, `photo1_scaled.png`, `aero.png`
#
# Two photos were taken at the same moment from a height of 40 m: the first shows the setting Moon and three distant buildings
# with "glowing" windows, the second shows the sunrise and a power plant with three chimneys. We need the height of the chimneys,
# the phase angle of the Moon, the fraction of glowing windows and the scatter of the window orientations in azimuth.

# %%
import numpy as np
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy import ndimage as ndi

DATA = ""  # folder with the task files

# %% [markdown]
# 1. Scale. Both frames were taken at 55 mm, and the sensor pixel density is 6086.76 per inch (from the file
# metadata). The focal length in pixels is $f = 55/25.4 \cdot 6086.76 \approx 13\,180$ px, so
# $1° \approx 230$ px. The horizontal angle from the frame center is $\arctan\frac{x - x_c}{f}$,
# and small vertical angles are $(y_1 - y_2)/f$.
#
# 2. We compute the azimuth and distance to a point with known coordinates on a flat Earth:
# the offsets to the north and to the east are $R_\oplus\Delta\varphi$ and $R_\oplus\cos\varphi\,\Delta\lambda$.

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
print("f =", round(f), "px;  power plant: azimuth", round(A_tec, 2), "°, distance", round(d_tec), "m")

# %% [markdown]
# 3. Measurements on the photos (pixels): the chimney axes and tops, the tree line below them, the centers of the Sun and the Moon,
# and the centers of the three glowing facades.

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
ax[0].set_title("power plant chimneys (photo2)")
ax[1].imshow(p2[2200:2560, 3650:4100], extent=(3650, 4100, 2560, 2200))
ax[1].plot(sun_x, sun_y, "c+", ms=12)
ax[1].set_title("Sun (photo2)")
ax[2].imshow(p1[1850:2750, 400:1100], extent=(400, 1100, 2750, 1850))
ax[2].plot(moon_x, moon_y, "c+", ms=12)
ax[2].axhline(tree1, color="c", lw=0.8)
ax[2].set_title("Moon (photo1)")
plt.tight_layout()
plt.show()

# %% [markdown]
# ## a) Height of the power plant chimneys
#
# 4. There is no horizon in the photo, so we measure altitudes from the distant tree line. From a height of 40 m the horizon
# is depressed by $\sqrt{2h/R_\oplus} = 0.20°$, and the edge of the forest is seen a little lower still; we take its altitude
# as $-0.25°$. The ground at the power plant and at the camera is at the same level. Then for an angular altitude of the chimney top
# $\alpha$
#
# $$H = h_0 + d\tan\alpha + \frac{d^2}{2R_\oplus}.$$

# %%
h_tree = -0.25
alpha = np.degrees((tree2 - chim_top) / f) + h_tree
H = h0 + d_tec * np.tan(np.radians(alpha)) + d_tec**2 / (2 * Re)
print("alpha =", round(alpha, 3), "°,  H =", round(H), "m")

# %% [markdown]
# ## b) Phase angle of the Moon
#
# The phase angle is $180° - \psi$, where $\psi$ is the angular distance between the Sun and the Moon on the sky.
#
# 5. Azimuths. On photo2 the reference is the middle chimney of the power plant. On photo1 the reference is the three glowing buildings:
# we take the midpoints of their east facades from the aerial photo (north up) and convert the pixels
# to latitude and longitude using the image corners given in the statement.

# %%
la1, lo1, la2, lo2 = 55.910917, 37.403556, 55.908073, 37.406904
ny_a, nx_a = aero.shape[:2]
bld_aero = np.array([[450, 675], [350, 560], [362, 330]])   # x, y in aero.png
lat_b = la1 + (la2 - la1) * bld_aero[:, 1] / ny_a
lon_b = lo1 + (lo2 - lo1) * bld_aero[:, 0] / nx_a
A_bld, d_bld = azdist(lat_b, lon_b)

A_moon = np.mean(A_bld - off(bld_x)) + off(moon_x)
A_sun = A_tec - off(chim_x[1]) + off(sun_x)
print("building azimuths", np.round(A_bld, 2), "°, distance", round(np.mean(d_bld)), "m")
print("azimuth of the Sun", round(A_sun, 2), "°, of the Moon", round(A_moon, 2), "°")

# %% [markdown]
# 6. We measure the altitudes of the Sun and the Moon from the tree line, as in item a). The angular distance comes from the
# spherical law of cosines:
#
# $$\cos\psi = \sin h_1\sin h_2 + \cos h_1\cos h_2\cos(A_1 - A_2).$$

# %%
h_sun = np.degrees((tree2 - sun_y) / f) + h_tree
h_moon = np.degrees((tree1 - moon_y) / f) + h_tree
A1, h1, A2, h2 = np.radians([A_sun, h_sun, A_moon, h_moon])
psi = np.degrees(np.arccos(np.sin(h1) * np.sin(h2) + np.cos(h1) * np.cos(h2) * np.cos(A1 - A2)))
print("h_sun =", round(h_sun, 2), "°,  h_moon =", round(h_moon, 2), "°")
print("psi =", round(psi, 2), "°,  phase angle", round(180 - psi, 1), "°")

# %% [markdown]
# The Moon is 1–2 days from full.
#
# ## c) Fraction of glowing windows
#
# 7. Total number of windows. On the enlarged crop individual windows are blurred. We take the window spacing as 3 m
# vertically (one floor) and horizontally. At a distance of 7.7 km this is 25 px on the crop, so we divide
# the rectangle of each facade into 25 × 25 px cells.
#
# 8. Glowing windows are bright spots: local maxima of the red channel, clearly above their surroundings.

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
print("windows", n_all, ", glowing", n_glow, ":  fraction", round(p, 2))

# %% [markdown]
# Two neighboring glowing windows sometimes merge into one spot, so this is a lower bound.
#
# ## d) Window installation error
#
# 9. A window is a vertical mirror. We see the Sun in it if its normal deviates from the "ideal" one
# (the bisector of the directions to the Sun and to us) by no more than $\rho/2$, where $\rho = 0.267°$ is
# the angular radius of the Sun (turning a mirror by $\varepsilon$ turns the ray by $2\varepsilon$).
# Since many windows glow, the facades are oriented almost exactly "as mirrors", and the mean error is zero.
# Then for normally distributed errors with standard deviation $\sigma$ the fraction of glowing windows is
#
# $$p = \int_{-\rho/2}^{\rho/2} \frac{1}{\sqrt{2\pi}\sigma}e^{-\varepsilon^2/2\sigma^2}\,d\varepsilon
# \approx \frac{\rho}{\sqrt{2\pi}\,\sigma}, \qquad \sigma = \frac{\rho}{\sqrt{2\pi}\,p}.$$

# %%
rho = 0.267
sigma = rho / (np.sqrt(2 * np.pi) * p)
print("sigma =", round(sigma, 2), "°")

# %% [markdown]
# ## Answer
#
# | Item | Result |
# |---|---|
# | a) height of the power plant chimneys | ≈ 64 m |
# | b) phase angle of the Moon | ≈ 18.7° |
# | c) fraction of glowing windows | ≈ 0.36 (319 of 895, lower bound) |
# | d) standard deviation of window orientation | ≈ 0.3° |
