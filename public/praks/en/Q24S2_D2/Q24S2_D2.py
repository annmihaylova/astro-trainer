# %% [markdown]
# # Q24S2 · D2. Open Sesame
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2024/Q24S2D.pdf) · data: `ngc3201_1.fits` … `ngc3201_5.fits`
#
# Five images of the globular cluster NGC 3201 with an RR Lyrae variable at the center
# of the given cutout. The calibration star ($m_0 = 14.81$) lies 80 pixels below it.
# We need to measure the brightness of the variable, find the distance to the cluster for $M = 0.58$, $A = 0.25^m$,
# and say what happens without background subtraction.

# %%
import numpy as np
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.ndimage import label, uniform_filter
from astropy.io import fits
from astropy.stats import sigma_clipped_stats

DATA = ""  # folder with the task files

# %% [markdown]
# 1. We read the frames. The fifth frame is rotated by $180°$ relative to the others (this is visible
# in the picture), and its cutout is given in the coordinates of the rotated frame, so we rotate
# it right away. The cutouts from the statement: $x_1, x_2, y_1, y_2$.

# %%
img = {i: fits.getdata(DATA + f"ngc3201_{i}.fits").astype(float) for i in range(1, 6)}
img[5] = np.rot90(img[5], 2)

box = {1: (860, 1060, 668, 868), 2: (869, 1069, 673, 873), 3: (205, 435, 190, 420),
       4: (262, 462, 195, 395), 5: (641, 841, 709, 909)}

# %% [markdown]
# ## 1. Images and cutouts
#
# We display brightness from the 5th to the 99.5th percentile. The array is indexed first by $y$,
# then by $x$: the cutout is `img[y1:y2, x1:x2]`.

# %%
fig, axs = plt.subplots(2, 5, figsize=(18, 7), dpi=60)
for i in range(1, 6):
    x1, x2, y1, y2 = box[i]
    ny, nx = img[i].shape
    cut = img[i][y1:y2, x1:x2]
    # every 4th pixel is enough for the overview
    v = np.percentile(img[i], [5, 99.5])
    axs[0, i - 1].imshow(img[i][::4, ::4], origin="lower", cmap="gray", vmin=v[0], vmax=v[1], extent=(0, nx, 0, ny))
    axs[0, i - 1].add_patch(plt.Rectangle((x1, y1), x2 - x1, y2 - y1, ec="r", fc="none", lw=2))
    axs[0, i - 1].set_title(f"ngc3201_{i}")
    v = np.percentile(cut, [5, 99.7])
    axs[1, i - 1].imshow(cut, origin="lower", cmap="gray", vmin=v[0], vmax=v[1], extent=(x1, x2, y1, y2))
plt.tight_layout()
plt.show()

# %% [markdown]
# The target star is at the center of the cutout, the calibration star 80 pixels below. The brightness of the target
# star changes noticeably from frame to frame: it is the variable.
#
# ## 2. Apparent magnitude
#
# We measure the brightness of the stars with simple tools:
#
# 1. The background and noise of the cutout are the median and standard deviation with the bright
#    star pixels clipped (`sigma_clipped_stats`). We subtract the background.
# 2. A star is a connected region of pixels brighter than $1.5\sigma$ (after light $3\times3$ smoothing)
#    that contains the brightest pixel near the expected position. The target star is within a square
#    of $\pm5$ pixels around the center of the cutout, the calibration star $81 \pm 15$ pixels below.
# 3. The flux is the sum of counts over the region, and $m = m_0 - 2.5\lg(F/F_0)$.

# %%
m0 = 14.81

def star(s, lab, x0, y0, wx, wy):
    # region that contains the brightest pixel in the search window
    win = s[y0 - wy:y0 + wy + 1, x0 - wx:x0 + wx + 1]
    j, k = np.unravel_index(np.argmax(win), win.shape)
    return lab == lab[y0 - wy + j, x0 - wx + k]

m, m_raw = [], []
for i in range(1, 6):
    x1, x2, y1, y2 = box[i]
    cut = img[i][y1:y2, x1:x2]
    _, bg, rms = sigma_clipped_stats(cut)
    s = cut - bg
    lab, _ = label(uniform_filter(s, 3) > 1.5 * rms)
    cx, cy = (x2 - x1) // 2, (y2 - y1) // 2
    t, c = star(s, lab, cx, cy, 5, 5), star(s, lab, cx, cy - 81, 5, 15)
    m.append(m0 - 2.5 * np.log10(s[t].sum() / s[c].sum()))
    # the same regions without background subtraction (for item 4)
    m_raw.append(m0 - 2.5 * np.log10(cut[t].sum() / cut[c].sum()))

m = np.array(m)
print("m per frame:", np.round(m, 2))
print("mean magnitude m =", round(m.mean(), 2))

# %% [markdown]
# The range is about 1.4 mag, a typical amplitude for an RR Lyrae star. The five frames were taken
# at random phases, and a light curve cannot be built from them, so we take
# the simple mean.
#
# ## 3. Distance to NGC 3201
#
# $$m - M - A = 5\lg d - 5 \quad\Rightarrow\quad d = 10^{\,0.2\,(m - M - A) + 1}\ \text{pc}.$$

# %%
M, A = 0.58, 0.25
d = 10 ** (0.2 * (m.mean() - M - A) + 1)
print("d =", round(d / 1000, 1), "kpc")

# %% [markdown]
# The mean magnitude over five random phases is known to a few tenths of a
# magnitude, so the distance is good to about 10 %.
#
# ## 4. Without background subtraction
#
# Without subtraction, the background under each star's region adds to its flux, and for a faint star
# the addition is relatively larger. The magnitude difference between the target and calibration stars shrinks; the target
# is on average fainter than the calibration star, so it will look brighter, and the cluster closer. We check this
# on the same regions.

# %%
d_raw = 10 ** (0.2 * (np.mean(m_raw) - M - A) + 1)
print("without background: m =", round(np.mean(m_raw), 2), ", d =", round(d_raw / 1000, 1), "kpc")

# %% [markdown]
# The star became brighter and the distance decreased, and the larger the region, the stronger the effect: more
# background falls into it.
#
# ## Answer
#
# | Quantity | Value |
# |---|---|
# | $m$ in images 1–5 | 14.67, 15.19, 15.53, 14.17, 15.44 |
# | Mean magnitude | $m \approx 15.0$ |
# | Distance to NGC 3201 | $d \approx 6.8$ kpc, accuracy about 10 % |
# | Without background subtraction | the star looks brighter, the distance is smaller (6.7 kpc) |
