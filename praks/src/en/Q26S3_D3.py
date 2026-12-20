# %% [markdown]
# # Q26S3 · D3. Russell's Tangyuan
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2026/Q26S3D.pdf) · no data, there was an HTTP API
# `dev.astroedu.ru:8000/satellite`
#
# A satellite moves on a circular orbit with unknown altitude $h$, inclination $i$, longitude of the node
# $\Omega$ and argument of latitude $u_0$ at epoch $t_0$. The jury's server returned the current azimuth and altitude
# of the satellite for an observer in Moscow. We need to find the orbital parameters.
#
# **The jury's server no longer responds**, so below are the method, the query function and a short test
# of the method on a simulated server with made-up parameters. All numbers refer to the simulation.

# %%
import json
import urllib.request
import numpy as np
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.optimize import curve_fit
import astropy.units as u
from astropy.time import Time
from astropy.utils import iers

iers.conf.auto_download = False  # offline run: use the tables shipped with astropy

# %% [markdown]
# ## Method
#
# 1. We query the server every 20 s for 3 h (two revolutions of a low satellite) and record the time
# of each query by our own (accurate) clock.
# 2. Model. The orbit radius is $r = R_\oplus + h$, the argument of latitude is $u = u_0 + n(t - t_0)$,
# $n = \sqrt{GM_\oplus/r^3}$. In the equatorial frame
#
# $$\vec r = r\,(\cos\Omega\cos u - \sin\Omega\sin u\cos i,\ \ \sin\Omega\cos u + \cos\Omega\sin u\cos i,\ \ \sin u\sin i).$$
#
# 3. The observer at latitude $\varphi$ rotates with the Earth, and the position is set by the local
# sidereal time $s$: $\vec R = R_\oplus(\cos\varphi\cos s,\ \cos\varphi\sin s,\ \sin\varphi)$. We project the vector to the satellite
# $\vec\rho = \vec r - \vec R$ onto the local axes "east, north, zenith" and get
# the unit direction vector.
# 4. We also convert the azimuth and altitude from the server into a unit vector and fit the four parameters
# with `curve_fit` on the components of these vectors (this way the azimuth wrapping through 360° does not get in the way).
# We find the initial guess by a search over a coarse grid.
#
# ## Server query
#
# The response format has not survived; we assume JSON with fields `az` and `alt` in degrees. The notebook
# does not call this function.

# %%
def query_server():
    t = Time.now()
    with urllib.request.urlopen("http://dev.astroedu.ru:8000/satellite", timeout=5) as r:
        data = json.loads(r.read().decode())
    return t, data["az"], data["alt"]

# %% [markdown]
# ## Model

# %%
GM, RE = 398600.4, 6378.0  # km^3/s^2, km
phi = np.radians(55.7558)
t0 = Time("2026-02-15T12:00:00")
s0 = t0.sidereal_time("mean", longitude=37.6173 * u.deg).rad  # local sidereal time at t0
w = 2 * np.pi / 86164.1  # Earth rotation, rad/s

def model(dt, h, i, Om, u0):
    # unit vectors (east, north, zenith) to the satellite, stacked into one array
    i, Om, u0 = np.radians([i, Om, u0])
    r = RE + h
    uu = u0 + np.sqrt(GM / r ** 3) * dt
    x = r * (np.cos(Om) * np.cos(uu) - np.sin(Om) * np.sin(uu) * np.cos(i))
    y = r * (np.sin(Om) * np.cos(uu) + np.cos(Om) * np.sin(uu) * np.cos(i))
    z = r * np.sin(uu) * np.sin(i)
    s = s0 + w * dt
    rx, ry, rz = x - RE * np.cos(phi) * np.cos(s), y - RE * np.cos(phi) * np.sin(s), z - RE * np.sin(phi)
    E = -np.sin(s) * rx + np.cos(s) * ry
    N = -np.sin(phi) * np.cos(s) * rx - np.sin(phi) * np.sin(s) * ry + np.cos(phi) * rz
    Z = np.cos(phi) * np.cos(s) * rx + np.cos(phi) * np.sin(s) * ry + np.sin(phi) * rz
    rho = np.sqrt(E ** 2 + N ** 2 + Z ** 2)
    return np.r_[E, N, Z] / np.r_[rho, rho, rho]

def to_vec(az, alt):
    # azimuth from north to east, degrees -> unit vector (east, north, zenith)
    az, alt = np.radians(az), np.radians(alt)
    return np.r_[np.cos(alt) * np.sin(az), np.cos(alt) * np.cos(az), np.sin(alt)]

# %% [markdown]
# ## Simulation
#
# A made-up satellite: $h = 550$ km, $i = 53^\circ$, $\Omega = 120^\circ$, $u_0 = 40^\circ$, response noise
# $0.05^\circ$. The satellite's altitude can be negative too: the server still returns the direction.

# %%
np.random.seed(0)
p_true = [550, 53, 120, 40]
dt = np.arange(0, 3 * 3600, 20.0)  # s from t0
E, N, Z = model(dt, *p_true).reshape(3, -1)
az = np.degrees(np.arctan2(E, N)) % 360 + np.random.normal(0, 0.05, dt.size)
alt = np.degrees(np.arcsin(Z)) + np.random.normal(0, 0.05, dt.size)
print(dt.size, "queries")

# %% [markdown]
# ## Fit

# %%
data = to_vec(az, alt)

# coarse grid for the starting point
grid = [(h, i, Om, u0) for h in [300, 600, 1000, 2000, 5000, 10000, 20000, 36000]
        for i in range(10, 180, 20) for Om in range(0, 360, 30) for u0 in range(0, 360, 30)]
p0 = min(grid, key=lambda p: np.sum((model(dt, *p) - data) ** 2))

popt, pcov = curve_fit(model, dt, data, p0=p0)
perr = np.sqrt(np.diag(pcov))
popt[2:] %= 360
for nm, p, e, pt in zip(["h, km", "i, °", "Omega, °", "u0, °"], popt, perr, p_true):
    print(nm, "=", round(p, 3), "±", round(e, 3), "  (true", pt, ")")

plt.figure(figsize=(8, 4))
plt.plot(dt / 3600, alt, ".", ms=3, label="server responses (simulated)")
plt.plot(dt / 3600, np.degrees(np.arcsin(model(dt, *popt).reshape(3, -1)[2])), "r", label="model")
plt.xlabel("$t - t_0$, h")
plt.ylabel("altitude, °")
plt.legend()
plt.show()

# %% [markdown]
# The method recovers the input parameters with deviations of at most $2\sigma$. With a working
# server the simulation should be replaced by a series of `query_server()` calls.
#
# ## Answer
#
# There are no real numbers: the jury's server does not respond. For the simulation the method gave:
#
# | Parameter | Found | True |
# |---|---|---|
# | $h$ | $549.90 \pm 0.05$ km | 550 km |
# | $i$ | $52.992 \pm 0.004^\circ$ | $53^\circ$ |
# | $\Omega$ | $120.001 \pm 0.005^\circ$ | $120^\circ$ |
# | $u_0$ at $t_0$ = 2026-02-15 12:00 UTC | $39.994 \pm 0.005^\circ$ | $40^\circ$ |
