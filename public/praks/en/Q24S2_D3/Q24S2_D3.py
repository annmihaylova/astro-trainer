# %% [markdown]
# # Q24S2 · D3. The Astronomical Tower
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2024/Q24S2D.pdf) · data: `MoonEarth_change5T1.jpg`
#
# An image taken by the Chang'e 5-T1 spacecraft: in the foreground the far side of the Moon (the dark spot is
# Mare Moscoviense), in the distance the Earth. We need to find the distances from the spacecraft to the Moon and to the Earth
# and work out how many days after the image was taken the new Moon came on Earth.

# %%
import numpy as np
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from PIL import Image

DATA = ""  # folder with the task files

# %% [markdown]
# 1. We read the image and convert it to grayscale: brightness is enough for the measurements.

# %%
img = Image.open(DATA + "MoonEarth_change5T1.jpg")
a = np.asarray(img.convert("L")).astype(float)

plt.figure(figsize=(7, 7))
plt.imshow(img)
plt.xlabel("x, px")
plt.ylabel("y, px")
plt.show()

# %% [markdown]
# Both disks are lit from the lower left, with the terminator at the upper right; the Earth is at the upper left.
#
# 2. Diameters and phases. The lit part of a disk is half a circle plus half an ellipse
# (the terminator). Its width across the direction to the Sun equals the full diameter $D$, and along
# the direction to the Sun it equals the lit diameter $D^\star$. So:
#    - we select the lit pixels (brighter than 15 out of 255, just above the background noise);
#    - for each direction $\theta$ we find the width of the spot along it;
#    - the largest width is $D$, the smallest is $D^\star$.
#
# The phase is $F = D^\star/D$, the phase angle is $\Phi = \arccos(2F - 1)$.

# %%
y, x = np.nonzero(a > 15)
th = np.radians(np.arange(0, 180, 0.5))

res = {}
for name, k in [("Moon", x > 900), ("Earth", (x < 600) & (y < 700))]:
    # width of the lit spot along each direction
    w = np.array([np.ptp(x[k] * np.cos(t) + y[k] * np.sin(t)) for t in th])
    D, Ds = w.max(), w.min()
    res[name] = D, Ds
    print(name, ": D =", round(D), "px, D* =", round(Ds), "px, F =", round(Ds / D, 2),
          ", Φ =", round(np.degrees(np.arccos(2 * Ds / D - 1))), "°")

# %% [markdown]
# The edge of a disk is blurred by about a pixel, so we know each width to about
# $\pm 2$ pixels. For the small Earth ($D \approx 100$ px) this is 2 %.
#
# ## 1. Distances to the Moon and to the Earth
#
# The disk of the Moon is larger than the disk of the Earth, so the spacecraft is close to the Moon, and the angles are small.
# The apparent diameter is proportional to $R/x$, so the ratio of the distances to the Earth and to the Moon is
#
# $$\eta = \frac{x_\oplus}{x_\text{M}} = \frac{R_\oplus}{R_\text{M}} \cdot \frac{D_\text{M}}{D_\oplus}.$$
#
# The scale of the image is unknown, so we take $x_\oplus$ equal to the Earth–Moon distance,
# $4\cdot10^5$ km: the spacecraft is near the Moon, and this distance itself is known only to about 5 %
# because of the eccentricity of the Moon's orbit.

# %%
R_E, R_M = 6371, 1737
q = res["Moon"][0] / res["Earth"][0]
eta = R_E / R_M * q
deta = eta * 2 / res["Earth"][0]  # 2 px on the Earth diameter
x_E = 4e5
print("D_Moon / D_Earth =", round(q, 2), ",  η =", round(eta, 1), "±", round(deta, 1))
print("x_Earth ≈", int(x_E), "km,  x_Moon = x_Earth / η ≈", int(round(x_E / eta, -2)), "km")

# %% [markdown]
# ## 2. The nearest new Moon
#
# The spacecraft is close to the Moon, so the phase of the Earth in the image is almost the same as seen from the Moon, and the
# Sun–Earth–Moon angle is $\gamma \approx \Phi_\oplus$.
#
# For an observer on Earth the Moon is waxing: Mare Moscoviense is in the northern hemisphere of the Moon, and the
# lower left edge is lit. Since the new Moon a fraction $\gamma/360°$ of the synodic month has passed, and the time until
# the next new Moon is
#
# $$\Delta t = 29.5^\text{d} \times \frac{360° - \gamma}{360°}.$$

# %%
D, Ds = res["Earth"]
gam = np.degrees(np.arccos(2 * Ds / D - 1))
dgam = np.degrees(2 * (2 / D) / np.sin(np.radians(gam)))  # from 2 px on D*
dt = 29.5 * (360 - gam) / 360
print("γ =", round(gam), "±", round(dgam), "°")
print("until new Moon:", round(dt, 1), "±", round(29.5 * dgam / 360, 1), "d")

# %% [markdown]
# The image was taken on October 28, 2014, and the new Moon came on November 22, 25 days later.
#
# ## Answer
#
# | Quantity | Value |
# |---|---|
# | $D_\text{M}/D_\oplus$ in the image | $7.0$ |
# | Phase and phase angle of the Earth | $F_\oplus = 0.78$, $\Phi_\oplus \approx 56°$ |
# | $\eta = x_\oplus / x_\text{M}$ | $25.8 \pm 0.5$ |
# | Spacecraft–Earth distance | $x_\oplus \approx 4\cdot10^5$ km |
# | Spacecraft–Moon distance | $x_\text{M} \approx 1.5\cdot10^4$ km |
# | Until the nearest new Moon | $\Delta t \approx 25$ d ($24.9 \pm 0.2$) |
