# %% [markdown]
# # Q23S2 · D2. I'll Stay a Distant Light
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2023/Q23S2D.pdf) · data: `trails.jpg`, `atlas.pdf`
#
# A long-exposure photo of the night sky: the stars have left arc-shaped trails. The exposure started
# on February 5 at 20:20 UT, and the frame edges are horizontal. We need to find the coordinates of the site
# and the exposure time.

# %%
import numpy as np
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.optimize import curve_fit
from astropy.coordinates import SkyCoord, FK5
from astropy.time import Time

DATA = ""  # folder with the task files

# %% [markdown]
# 1. We identify the stars. The brightest trail is Procyon, next to it is Gomeisa, below are the head of Hydra
# and Alphard, at the top are β and δ Cnc, and at the left edge is the end of the Regulus trail. So north is up, east is
# to the left, and the stars move from left to right: the start of a trail is its left end.
#
# Halfway up the frame the trails are straight and horizontal. A trail is straight only on the
# celestial equator (a great circle), and it is horizontal if the camera points exactly south,
# at the meridian. Then "up" in the frame is both toward the zenith and toward the celestial pole.
#
# 2. We measure the pixel coordinates of the start and end of each star's trail. `nan` means the end is outside the frame.

# %%
img = plt.imread(DATA + "trails.jpg")
ny, nx = img.shape[:2]

names = ["Procyon", "Gomeisa", "Alphard", "Regulus", "β Cnc", "δ Cnc",
         "ζ Hya", "ε Hya", "δ Hya", "θ Hya", "α Mon", "λ Gem"]
ra_j2000 = ["07h39m18s", "07h27m09s", "09h27m35s", "10h08m22s", "08h16m31s", "08h44m41s",
            "08h55m24s", "08h46m47s", "08h37m39s", "09h14m22s", "07h41m15s", "07h18m06s"]
dec_j2000 = ["+05d13m30s", "+08d17m21s", "-08d39m31s", "+11d58m02s", "+09d11m08s", "+18d09m15s",
             "+05d56m44s", "+06d25m07s", "+05d42m14s", "+02d18m51s", "-09d33m04s", "+16d32m25s"]
# track start (x0, y0) and end (x1, y1), pixels
nan = np.nan
x0 = np.array([2493, 2742, 247, nan, 1745, 1177, 952, 1131, 1318, 548, 2459, 2925])
y0 = np.array([1121, 864, 2293, nan, 803, 31, 1058, 1022, 1084, 1353, 2328, 153])
x1 = np.array([3456, 3726, 1222, 364, 2659, 2087, 1875, 2048, 2231, 1493, 3421, nan])
y1 = np.array([1104, 829, 2261, 501, 797, 51, 1070, 1032, 1089, 1363, 2365, nan])
print("frame", nx, "x", ny, "px")

# %% [markdown]
# 3. Star coordinates for the date. The year is not given in the statement; we take 2022 (the year the photo was taken, from the
# file metadata). We precess the star coordinates from J2000 to the equinox of date: over 22 years precession shifts
# them by ~0.3°.

# %%
t0 = Time("2022-02-05 20:20:00")
stars = SkyCoord(ra_j2000, dec_j2000, frame="fk5").transform_to(FK5(equinox=t0))
ra, dec = stars.ra.rad, stars.dec.rad

# %% [markdown]
# 4. A model of the photo. The camera gives a central (gnomonic) projection of the sky. Let the frame center point at
# $(\alpha_0, \delta_0)$, and let $f$ be the focal length in pixels. A star at $(\alpha, \delta)$
# lands at $x = c_x - f\xi$, $y = c_y - f\eta$, where
#
# $$\xi = \frac{\cos\delta\sin(\alpha - \alpha_0)}{D},\quad
# \eta = \frac{\sin\delta\cos\delta_0 - \cos\delta\sin\delta_0\cos(\alpha - \alpha_0)}{D},\quad
# D = \sin\delta\sin\delta_0 + \cos\delta\cos\delta_0\cos(\alpha - \alpha_0).$$
#
# The frame center is on the meridian, so at the start of the exposure $\alpha_0$ equals the local sidereal time $s_0$.
# By the end of the exposure the sky has rotated, and $\alpha_0$ has grown by $\Delta$. We fit $s_0$,
# $\delta_0$, $f$ and $\Delta$ to all the trail ends.

# %%
cx, cy = nx / 2, ny / 2

def project(a, d, a0, d0, f):
    D = np.sin(d) * np.sin(d0) + np.cos(d) * np.cos(d0) * np.cos(a - a0)
    xi = np.cos(d) * np.sin(a - a0) / D
    eta = (np.sin(d) * np.cos(d0) - np.cos(d) * np.sin(d0) * np.cos(a - a0)) / D
    return cx - f * xi, cy - f * eta

s_ok, e_ok = ~np.isnan(x0), ~np.isnan(x1)

def model(_, s0, d0, f, delta):
    xs, ys = project(ra[s_ok], dec[s_ok], s0, d0, f)
    xe, ye = project(ra[e_ok], dec[e_ok], s0 + delta, d0, f)
    return np.concatenate([xs, ys, xe, ye])

measured = np.concatenate([x0[s_ok], y0[s_ok], x1[e_ok], y1[e_ok]])
popt, pcov = curve_fit(model, None, measured, p0=[np.radians(120), 0, 4600, np.radians(10)])
s0, d0, f, delta = popt
rms = np.sqrt(np.mean((model(None, *popt) - measured) ** 2))
print("f =", round(f), "px,  delta0 =", round(np.degrees(d0), 1), "°,  rms of points", round(rms, 1), "px")

# %% [markdown]
# 5. We check that the model trails fall on the photo.

# %%
plt.figure(figsize=(10, 6.7))
plt.imshow(img)
for k in range(len(names)):
    x, y = project(ra[k], dec[k], s0 + np.linspace(0, delta, 50), d0, f)
    plt.plot(x, y, "r", lw=1)
    plt.text(np.nan_to_num(x0[k], nan=10), np.nan_to_num(y0[k], nan=y1[k]) - 30, names[k], color="yellow", fontsize=8)
plt.plot(x0, y0, "c+", ms=8)
plt.plot(x1, y1, "c+", ms=8)
plt.xlim(0, nx)
plt.ylim(ny, 0)
plt.xlabel("x, px")
plt.ylabel("y, px")
plt.show()

# %% [markdown]
# 6. Longitude and exposure. The longitude is the difference between the local and Greenwich sidereal times
# at the start of the exposure. The exposure is the time the sky takes to rotate by $\Delta$ (15.041° per hour).

# %%
gmst = t0.sidereal_time("mean", "greenwich").deg
lon = (np.degrees(s0) - gmst) % 360
dt = np.degrees(delta) / 15.041 * 60
print("s0 =", round(np.degrees(s0) / 15, 3), "h,  longitude", round(lon, 1), "° E")
print("exposure", round(dt, 1), "min")

# %% [markdown]
# The latitude cannot be found from this photo. There is no horizon in the frame, and at another latitude the photo
# would look exactly the same, only the camera would have to be tilted at a different angle: the frame center at
# declination $\delta_0 \approx 3°$ is at altitude $90° - \varphi + \delta_0$. All we can say is that the site
# is in the northern hemisphere: the camera points south, and the stars move from left to right.
#
# ## Answer
#
# | Quantity | Value |
# |---|---|
# | Longitude | $\lambda \approx 41.0° \pm 0.3°$ E |
# | Latitude | cannot be found from the photo (northern hemisphere) |
# | Sidereal time at the start | $s_0 = 8^h08^m$ |
# | Exposure | $45.2$ min |
#
# The longitude uncertainty is an estimate; it comes mainly from the unknown year (~0.25°) and the lens distortion.
