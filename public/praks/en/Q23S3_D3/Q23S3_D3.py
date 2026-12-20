# %% [markdown]
# # Q23S3 · D3. What Did the Setup Look Like?
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2023/Q23S3D.pdf) · data: the jury's interactive server
# `http://dev.astroedu.ru:8000/blackbox` (no files)
#
# A ray passes through a periscope of two mirrors, a thin prism ($n = 1.42$, $\varphi = 20°$), a thin lens
# ($F = 150$ mm) and hits a screen at $d_3 = 130$ mm behind the lens. We can send a ray at height $y$
# and angle $\theta$ and get the height $y'$ on the screen. We need the optical distance from the source
# to the screen, the distance from the prism to the lens and the size of the prism.
#
# **The jury's server is not responding at the moment**, so below are the method, the query function and a short test
# of the method on a simulated black box with made-up parameters. All numbers refer to the simulation.

# %%
import urllib.request
import numpy as np
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.optimize import curve_fit

# known parameters, mm and radians
n, phi, F, d3 = 1.42, np.radians(20), 150.0, 130.0
delta = (n - 1) * phi    # thin prism deviation
k = 1 - d3 / F

# %% [markdown]
# ## Method
#
# In the paraxial approximation a gap of length $d$ gives $y \to y + d\,\theta$, the lens gives
# $\theta \to \theta - y/F$, and the prism gives $\theta \to \theta \pm \delta$, $\delta = (n-1)\varphi$. The periscope mirrors
# only lengthen the path: the optical distance from the source to the prism is $d_1$. Let $d_2$ be the distance from the prism
# to the lens. Tracing the ray to the screen, we get
#
# $$y' = k\,y + B\,\theta + C,\qquad k = 1 - \frac{d_3}{F},\quad B = k(d_1 + d_2) + d_3,\quad C = (k d_2 + d_3)\,\delta.$$
#
# For a ray that misses the prism $C = 0$. The plan:
#
# 1. Repeat one query many times to find the noise of the answer.
# 2. Scan $y$ at $\theta = 0$: rays through the prism are shifted by $C$. Find the prism edges
#    by bisection; their difference is the prism size $h$.
# 3. Scan $y$ at different $\theta$, take the rays through the prism and fit $y' - ky = B\theta + C$. Then
#
# $$d_2 = \frac{C/\delta - d_3}{k}, \qquad L = d_1 + d_2 + d_3 = \frac{B - d_3}{k} + d_3.$$
#
# ## Querying the server
#
# The server returns a number (mm) or `no image`, which we turn into `nan`. The function is not called in the notebook.

# %%
def query_server(y, theta):
    url = "http://dev.astroedu.ru:8000/blackbox?y=" + str(y) + "&theta=" + str(theta)
    ans = urllib.request.urlopen(url, timeout=10).read().decode().strip()
    try:
        return float(ans)
    except ValueError:
        return np.nan   # "no image"

# %% [markdown]
# ## Simulation
#
# Made-up parameters: $d_1 = 450$ mm, $d_2 = 180$ mm, the prism covers heights from $-6$ to $+9$ mm
# (size 15 mm) and deflects downward, the lens radius is 40 mm, the answer noise is 0.05 mm.

# %%
np.random.seed(0)

def query_sim(y, theta):
    t = np.radians(theta)
    y1 = y + 450 * t                     # at the prism
    if -6 <= y1 <= 9:
        t = t - delta
    y2 = y1 + 180 * t                    # at the lens
    if abs(y2) > 40:
        return np.nan
    return y2 + d3 * (t - y2 / F) + 0.05 * np.random.randn()

query = np.vectorize(query_sim)   # with a working server: np.vectorize(query_server)

# %% [markdown]
# 1. Noise of the answer.

# %%
sig = np.std(query(np.zeros(50), np.zeros(50)))
print("answer noise:", round(sig, 3), "mm")

# %% [markdown]
# 2. Scan in $y$ at $\theta = 0$. A ray has passed through the prism if $y' - ky$ is clearly different from zero.
#    We refine the edges by bisection to 0.001 mm.

# %%
def through(y):
    return abs(query(y, 0) - k * y) > 10 * sig

ys = np.arange(-40, 41, 1.0)
ins = np.array([through(y) for y in ys])
edges = []
for i in np.where(ins[1:] != ins[:-1])[0]:
    a, b = ys[i], ys[i + 1]
    while b - a > 0.001:
        m = (a + b) / 2
        a, b = (m, b) if through(m) == ins[i] else (a, m)
    edges.append((a + b) / 2)
h = edges[1] - edges[0]
print("prism edges:", round(edges[0], 3), "and", round(edges[1], 3), "mm, h =", round(h, 3), "mm")

# %% [markdown]
# 3. A grid in $\theta$ from $-2°$ to $2°$. At each angle the rays that miss the prism lie at one level
#    (there are more of them, so it is the median), and the rays through the prism are shifted from it by $C$.

# %%
TH, U = [], []
for th in np.arange(-2, 2.01, 0.25):
    u_ = query(ys, th) - k * ys
    good = np.abs(u_ - np.nanmedian(u_)) > 10 * sig
    TH += [np.radians(th)] * good.sum()
    U += list(u_[good])
TH, U = np.array(TH), np.array(U)

def lin(t, B, C):
    return B * t + C

(B, C), pcov = curve_fit(lin, TH, U)
dB, dC = np.sqrt(np.diag(pcov))
d2, dd2 = (C / -delta - d3) / k, dC / delta / k
L, dL = (B - d3) / k + d3, dB / k

plt.figure(figsize=(8, 4))
plt.plot(np.degrees(TH), U, "o", ms=3)
plt.plot(np.degrees(TH), lin(TH, B, C), "r")
plt.xlabel(r"$\theta$, °")
plt.ylabel("$y' - k y$, mm")
plt.show()
print("L =", round(L, 1), "±", round(dL, 1), "mm (true value 760)")
print("d2 =", round(d2, 1), "±", round(dd2, 1), "mm (true value 180)")

# %% [markdown]
# $C < 0$, so the prism deflects downward, and we use $-\delta$ in $d_2$. The method recovers the built-in
# parameters within the uncertainties. With a working server it is enough to replace `query_sim`
# with `query_server`.
#
# ## Answer
#
# There are no real numbers: the jury's server is not responding. For the simulation the method gave:
#
# | Quantity | Found | Built in |
# |---|---|---|
# | Optical distance from source to screen $L$ | $759.8 \pm 1.0$ mm | 760 mm |
# | Distance from prism to lens $d_2$ | $179.9 \pm 0.2$ mm | 180 mm |
# | Prism size $h$ | $15.001 \pm 0.001$ mm | 15 mm |
#
# The uncertainties of $L$ and $d_2$ are from the fit; for $h$ it is the bisection step.
