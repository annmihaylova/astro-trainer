# %% [markdown]
# # Q24S2 · D2. Open Sesame
#
# [Statement (PDF, in Russian)](https://astroedu.ru/assets/problems/hq/2024/Q24S2D.pdf) · data: `ngc3201_1.fits` … `ngc3201_5.fits`
#
# Five images of the globular cluster NGC 3201 have an RR Lyrae variable at the center of the given cutout
# and a calibration star ($m_0 = 14.81$) 80 pixels below it. Measure the brightness of the variable, find the distance
# to the cluster for $M = 0.58$, $A = 0.25^m$, and say what happens without background subtraction.

# %%
import numpy as np
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.ndimage import label, uniform_filter
from astropy.io import fits
from astropy.stats import sigma_clipped_stats

DATA = ""  # folder with the task files

# %% [markdown]
# The fifth frame is rotated by $180°$ relative to the others, and its cutout is given in the coordinates
# of the frame turned back. So we rotate it first.

# %%
img = {i: fits.getdata(DATA + f"ngc3201_{i}.fits").astype(float) for i in range(1, 6)}
img[5] = np.rot90(img[5], 2)

box = {1: (860, 1060, 668, 868), 2: (869, 1069, 673, 873), 3: (205, 435, 190, 420),
       4: (262, 462, 195, 395), 5: (641, 841, 709, 909)}

# %% [markdown]
# ## 1. Images and cutouts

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
# The star at the center of the cutout changes its brightness noticeably from frame to frame.
#
# ## 2. Apparent magnitude
#
# The background of a cutout is the median, the noise $\sigma$ is the standard deviation. Bright star pixels are clipped.
#
# A star is a connected region of pixels brighter than the background by $1.5\sigma$ (after $3\times3$ smoothing) that contains the
# brightest pixel near the expected position. We look for the target within $\pm5$ pixels of the center of the cutout,
# and for the calibration star $81 \pm 15$ pixels below.
#
# The flux $F$ is the sum of counts over the region minus the background, and $m = m_0 - 2.5\lg(F/F_0)$, where $F_0$ is the flux of the calibration star.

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
# The range is about 1.4 mag, typical for an RR Lyrae star. The frames were taken at random phases
# and do not give a light curve, so we take the simple mean.
#
# ## 3. Distance to NGC 3201
#
# $$m - M - A = 5\lg d - 5 \quad\Rightarrow\quad d = 10^{\,0.2\,(m - M - A) + 1}\ \text{pc}.$$

# %%
M, A = 0.58, 0.25
d = 10 ** (0.2 * (m.mean() - M - A) + 1)
print("d =", round(d / 1000, 1), "kpc")

# %% [markdown]
# The mean magnitude over five random phases is known to a few tenths of a magnitude,
# and the distance to about 10 %.
#
# ## 4. Without background subtraction
#
# The background under each star's region adds to its flux, and for a faint star the addition is relatively larger.
# The target is on average fainter than the calibration star, so it will look brighter, and the cluster closer.
# We check this on the same regions.

# %%
d_raw = 10 ** (0.2 * (np.mean(m_raw) - M - A) + 1)
print("without background: m =", round(np.mean(m_raw), 2), ", d =", round(d_raw / 1000, 1), "kpc")

# %% [markdown]
# The larger the region, the more background it contains and the stronger the effect.
#
# ## Answer
#
# | Quantity | Value |
# |---|---|
# | $m$ in images 1–5 | 14.67, 15.19, 15.53, 14.17, 15.44 |
# | Mean magnitude | $m \approx 15.0$ |
# | Distance to NGC 3201 | $d \approx 6.8$ kpc, accuracy about 10 % |
# | Without background subtraction | the star looks brighter, the distance is smaller (6.7 kpc) |
