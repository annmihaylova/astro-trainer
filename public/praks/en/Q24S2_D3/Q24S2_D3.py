# %% [markdown]
# # Q24S2 · D3. The Astronomical Tower
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2024/Q24S2D.pdf) · data: `MoonEarth_change5T1.jpg`
#
# An image from the Chang'e 5-T1 spacecraft shows the far side of the Moon (the dark spot is Mare Moscoviense)
# and the Earth in the distance. Find the distances from the spacecraft to the Moon and to the Earth, and how many days
# after the image was taken the new Moon came on Earth.

# %%
import numpy as np
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from PIL import Image

DATA = ""  # folder with the task files

# %%
img = Image.open(DATA + "MoonEarth_change5T1.jpg")
a = np.asarray(img.convert("L")).astype(float)

plt.figure(figsize=(7, 7))
plt.imshow(img)
plt.xlabel("x, px")
plt.ylabel("y, px")
plt.show()

# %% [markdown]
# ## Diameters and phases
#
# The lit part of a disk is made of half a circle and half an ellipse. Across the direction to the Sun its width
# is the full diameter $D$, along that direction it is the lit diameter $D^\star$.
#
# We take pixels brighter than 15 out of 255 (just above the background noise) and find the width of the spot along every direction $\theta$.
# The largest width is $D$, the smallest is $D^\star$. The phase is $F = D^\star/D$, the phase angle is $\Phi = \arccos(2F - 1)$.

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
# The edge of a disk is blurred, and the widths are known to about $\pm 2$ pixels. For the small Earth
# ($D \approx 100$ px) this is 2 %.
#
# ## 1. Distances to the Moon and to the Earth
#
# The disk of the Moon is larger than that of the Earth, so the spacecraft is close to the Moon. The angles are small,
# the apparent diameter is proportional to $R/x$, and the ratio of the distances to the Earth and to the Moon is
#
# $$\eta = \frac{x_\oplus}{x_\text{M}} = \frac{R_\oplus}{R_\text{M}} \cdot \frac{D_\text{M}}{D_\oplus}.$$
#
# The scale of the image is unknown. The spacecraft is near the Moon, so we take $x_\oplus$ equal to the Earth–Moon
# distance, $4\cdot10^5$ km. It is accurate to about 5 % because the Moon's orbit is eccentric.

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
# The spacecraft is close to the Moon, so the Sun–Earth–Moon angle is $\gamma \approx \Phi_\oplus$.
#
# Mare Moscoviense is in the northern hemisphere of the Moon, and north is roughly up in the image. The lower left edge is lit,
# and for an observer on Earth the Moon is waxing. A fraction $\gamma/360°$ of the synodic month has passed since
# the new Moon, and the time left until the next one is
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
