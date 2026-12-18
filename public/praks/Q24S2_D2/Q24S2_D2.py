# %% [markdown]
# # Q24S2 · D2. Откройся
#
# [Условие (PDF)](https://astroedu.ru/assets/problems/hq/2024/Q24S2D.pdf) · данные: `ngc3201_1.fits` … `ngc3201_5.fits`
#
# Пять снимков шарового скопления NGC 3201 с переменной звездой типа RR Лиры в центре
# указанного фрагмента. Калибровочная звезда ($m_0 = 14.81$) лежит на 80 пикселей ниже.
# Нужно измерить блеск переменной, найти расстояние до скопления при $M = 0.58$, $A = 0.25^m$
# и сказать, что будет без вычитания фона.

# %%
import numpy as np
import matplotlib.pyplot as plt
%config InlineBackend.figure_format = "retina"
from scipy.ndimage import label, uniform_filter
from astropy.io import fits
from astropy.stats import sigma_clipped_stats

DATA = ""  # folder with the task files

# %% [markdown]
# 1. Прочитаем кадры. Пятый кадр повёрнут на $180°$ относительно остальных (это видно
# по картинке), а фрагмент для него задан в координатах развёрнутого кадра, поэтому сразу
# его развернём. Фрагменты из условия: $x_1, x_2, y_1, y_2$.

# %%
img = {i: fits.getdata(DATA + f"ngc3201_{i}.fits").astype(float) for i in range(1, 6)}
img[5] = np.rot90(img[5], 2)

box = {1: (860, 1060, 668, 868), 2: (869, 1069, 673, 873), 3: (205, 435, 190, 420),
       4: (262, 462, 195, 395), 5: (641, 841, 709, 909)}

# %% [markdown]
# ## 1. Снимки и фрагменты
#
# Яркость показываем от 5-го до 99.5-го процентиля. Массив индексируется сначала по $y$,
# потом по $x$: фрагмент — это `img[y1:y2, x1:x2]`.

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
# Целевая звезда в центре фрагмента, калибровочная — на 80 пикселей ниже. Блеск целевой
# звезды заметно меняется от кадра к кадру: это переменная.
#
# ## 2. Видимая звёздная величина
#
# Найдём блеск звёзд простыми средствами:
#
# 1. **Фон и шум** фрагмента — медиана и стандартное отклонение с отсечением ярких
#    пикселей звёзд (`sigma_clipped_stats`). Вычитаем фон.
# 2. **Звезда** — связная область пикселей ярче $1.5\sigma$ (после лёгкого сглаживания $3\times3$),
#    содержащая самый яркий пиксель рядом с ожидаемым положением. Целевая — в квадрате
#    $\pm5$ пикселей от центра фрагмента, калибровочная — $81 \pm 15$ пикселей ниже.
# 3. **Поток** — сумма отсчётов по области, и $m = m_0 - 2.5\lg(F/F_0)$.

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
print("m по кадрам:", np.round(m, 2))
print("средний блеск m =", round(m.mean(), 2))

# %% [markdown]
# Размах около 1.4 зв. вел. — обычная амплитуда звезды типа RR Лиры. Пять кадров сняты
# в случайных фазах, кривую блеска по ним не построить, поэтому берём
# простое среднее.
#
# ## 3. Расстояние до NGC 3201
#
# $$m - M - A = 5\lg d - 5 \quad\Rightarrow\quad d = 10^{\,0.2\,(m - M - A) + 1}\ \text{пк}.$$

# %%
M, A = 0.58, 0.25
d = 10 ** (0.2 * (m.mean() - M - A) + 1)
print("d =", round(d / 1000, 1), "кпк")

# %% [markdown]
# Средний блеск по пяти случайным фазам известен с точностью в несколько десятых звёздной
# величины, поэтому расстояние — примерно с точностью 10 %.
#
# ## 4. Без вычитания фона
#
# Без вычитания к потоку каждой звезды добавляется фон под её областью, и у слабой звезды
# относительно больше. Разница блеска целевой и калибровочной звёзд уменьшается; целевая
# в среднем слабее калибровочной, поэтому покажется ярче, а скопление — ближе. Проверим
# на тех же областях.

# %%
d_raw = 10 ** (0.2 * (np.mean(m_raw) - M - A) + 1)
print("без фона: m =", round(np.mean(m_raw), 2), ", d =", round(d_raw / 1000, 1), "кпк")

# %% [markdown]
# Звезда стала ярче, расстояние уменьшилось. Насколько — зависит от размера области:
# чем она больше, тем больше фона в неё попадает.
#
# ## Ответ
#
# | Величина | Значение |
# |---|---|
# | $m$ на снимках 1–5 | 14.67, 15.19, 15.53, 14.17, 15.44 |
# | Средний блеск | $m \approx 15.0$ |
# | Расстояние до NGC 3201 | $d \approx 6.8$ кпк, точность около 10 % |
# | Без вычитания фона | звезда кажется ярче, расстояние меньше (6.7 кпк) |
