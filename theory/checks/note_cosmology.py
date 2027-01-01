"""
Проверка формул конспекта «Космология» и рисунки к нему.

    python theory/checks/note_cosmology.py
"""
from pathlib import Path

import numpy as np
from scipy.integrate import quad, solve_ivp
from scipy.optimize import brentq, minimize_scalar

FIGURES = Path(__file__).resolve().parents[2] / 'src/content/theory/figures'
H0, OM, OL, OR = 68.0, 0.31, 0.69, 9e-5
TH = 977.8 / H0                         # 1/H0, млрд лет
DH = 2.998e5 / H0                       # c/H0, Мпк
SIGMA, C, G, KB = 5.67e-8, 2.998e8, 6.674e-11, 1.381e-23
MPC = 3.0857e22


def close(a, b, tol=1e-3):
    assert abs(a - b) <= tol * max(abs(b), 1e-12), (a, b)


def hubble(a, om=OM, ol=OL, orad=OR):
    ok = 1 - om - ol - orad
    return np.sqrt(om / a**3 + ol + orad / a**4 + ok / a**2)


def age(a, **k):
    # подстановка a = x^2 снимает особенность в нуле
    return TH * quad(lambda x: 2 / x / hubble(x * x, **k), 1e-9,
                     np.sqrt(a))[0]


def comoving(z, **k):
    return DH * quad(lambda s: 1 / hubble(1 / (1 + s), **k), 0, z)[0]


# ---------------------------------------- возраст
flat = dict(om=OM, ol=1 - OM, orad=0)
s = np.sqrt((1 - OM) / OM)
closed = lambda a: TH * 2 / 3 / np.sqrt(1 - OM) * np.arcsinh(s * a**1.5)
for a in (0.2, 0.7, 1.0):
    close(age(a, **flat), closed(a))
eds = dict(om=1, ol=0, orad=0)
close(age(1, **eds), 2 / 3 * TH)
close(age(1, om=0, ol=0, orad=1), TH / 2)
close(age(1, om=0, ol=0, orad=0), TH)
print('возраст', round(age(1), 2), 'ЭдС', round(age(1, **eds), 2), '1/H0',
      round(TH, 2))

# вещество и излучение
y_eq = OR / OM
mix = lambda a: TH * 2 / 3 / np.sqrt(OM) * (
    (a - 2 * y_eq) * np.sqrt(a + y_eq) + 2 * y_eq**1.5)
for a in (y_eq / 3, y_eq, 1 / 1091):
    close(age(a, om=OM, ol=0, orad=OR), mix(a), 3e-3)
print('z_eq', round(1 / y_eq - 1), 't_eq', round(mix(y_eq) * 1e6),
      'тыс. лет; рекомбинация', round(mix(1 / 1091) * 1e6), 'тыс. лет')
for z in (1, 3, 10):
    print('  t(z=%d) =' % z, round(age(1 / (1 + z)), 2), 'H/H0',
          round(hubble(1 / (1 + z)), 2))

# ускорение: q = 0 при rho_m = 2 rho_L
z_acc = (2 * OL / OM)**(1 / 3) - 1
acc = lambda a: -OM / 2 / a**2 + OL * a
close(acc(1 / (1 + z_acc)) + 1, 1)
print('z_acc', round(z_acc, 3), 'давность', round(age(1) - age(1 / (1 + z_acc)), 1),
      'z_L', round((OL / OM)**(1 / 3) - 1, 3), 'q0', round(OM / 2 - OL, 3))

# ---------------------------------------- расстояния
for z in (0.5, 1, 3):
    close(comoving(z, **eds), 2 * DH * (1 - 1 / np.sqrt(1 + z)))
top = minimize_scalar(lambda z: -comoving(z, **eds) / (1 + z), bounds=(0.3, 5),
                      method='bounded')
close(top.x, 1.25, 1e-3)
top2 = minimize_scalar(lambda z: -comoving(z) / (1 + z), bounds=(0.3, 5),
                       method='bounded')
print('D_A max: ЭдС z = 1.25, LCDM z =', round(top2.x, 2), 'D_A =',
      round(-top2.fun), 'Мпк')
q0 = OM / 2 - OL
for z in (0.05, 0.1):
    close(comoving(z) * (1 + z), DH * (z + (1 - q0) / 2 * z * z), 3e-3)
print('z      D_C   D_A   D_L   t_look')
for z in (0.1, 0.5, 1, 3, 10, 1090):
    d = comoving(z)
    print(z, round(d), round(d / (1 + z), 1), round(d * (1 + z)),
          round(age(1) - age(1 / (1 + z)), 2))

# горизонты
part = DH * quad(lambda x: 2 * x / x**4 / hubble(x * x), 1e-7, 1,
                 limit=200)[0]
event = DH * quad(lambda a: 1 / a**2 / hubble(a), 1, np.inf)[0]
print('горизонт частиц', round(part), 'Мпк =', round(part * 3.26e-3, 1),
      'млрд св. лет; событий', round(event), round(event * 3.26e-3, 1))
z_event = brentq(lambda z: comoving(z) - event, 0.5, 10)
z_c = brentq(lambda z: comoving(z) - DH, 0.5, 10)
print('z: горизонт событий', round(z_event, 2), 'v = c сейчас', round(z_c, 2))
rec = DH * quad(lambda x: 2 * x / x**4 / hubble(x * x), 1e-7,
                np.sqrt(1 / 1091), limit=200)[0]
print('горизонт при рекомбинации, градусы',
      round(np.degrees(rec / comoving(1090)), 2))

# взаимное красное смещение, ЭдС: прямое интегрирование луча
z1, z2, angle = 1.0, 3.0, np.radians(60)
chi = lambda z: 2 * (1 - 1 / np.sqrt(1 + z))
sep = np.sqrt(chi(z1)**2 + chi(z2)**2 - 2 * chi(z1) * chi(z2) * np.cos(angle))
eta = 2 / np.sqrt(1 + z1)               # конформное время, c/H0
formula = (eta / (eta - sep))**2
sol = solve_ivp(lambda t, a: [-np.sqrt(a[0])], (0, sep), [1 / (1 + z1)],
                rtol=1e-10)
close(1 / (1 + z1) / sol.y[0, -1], formula)
print('взаимное 1+z (z=1, z=3, 60 град):', round(formula, 2))

# ---------------------------------------- реликтовое излучение
rho_c = 3 * (H0 * 1e3 / MPC)**2 / 8 / np.pi / G
u = 4 * SIGMA * 2.725**4 / C
print('rho_c', rho_c, 'атомов H на м3', rho_c / 1.67e-27, 'u', u, 'Omega_gamma',
      u / C**2 / rho_c, 'с нейтрино', 1.68 * u / C**2 / rho_c)
n_g = 20.28e6 * 2.725**3
n_b = 0.049 * rho_c / 1.67e-27
print('фотонов', n_g, 'барионов', n_b, 'отношение', n_b / n_g)


def saha(T, chi_ev=13.6):
    n = n_b * (T / 2.725)**3 * 0.76
    f = (2 * np.pi * 9.109e-31 * KB * T)**1.5 / 6.626e-34**3 / n \
        * np.exp(-chi_ev * 1.602e-19 / KB / T)
    return (-f + np.sqrt(f * f + 4 * f)) / 2


half = brentq(lambda T: saha(T) - 0.5, 2500, 6000)
print('половина ионизована при', round(half), 'К; X(3000) =', saha(3000),
      '; наивно 13.6 эВ/k =', round(13.6 * 1.602e-19 / KB))

# ---------------------------------------- сферический коллапс: 18 pi^2
# шар: a = A(1-cos t), время B(t - sin t); фон ЭдС rho = 1/(6 pi G t^2)
GM = 1.0
A, B = 1.0, 1.0                          # A^3 = GM B^2
rho_vir = GM / (4 / 3 * np.pi * A**3)    # радиус равен половине 2A
back = 1 / (6 * np.pi * (2 * np.pi * B)**2)
close(rho_vir / back, 18 * np.pi**2)
print('18 pi^2 =', round(18 * np.pi**2, 1))


# ======================================== рисунки
def line(points, style):
    text = ' '.join(f'{x:.1f},{y:.1f}' for x, y in points)
    return f'<polyline class="{style}" points="{text}"/>'


def svg(name, width, height, body):
    (FIGURES / f'{name}.svg').write_text(
        f'<svg viewBox="0 0 {width} {height}" '
        f'xmlns="http://www.w3.org/2000/svg">\n{body}\n</svg>\n',
        encoding='utf-8')


def axes(x0, y0, x1, y1):
    return (line([(x0, y0), (x1, y0)], 'ink') + line([(x0, y0), (x0, y1)], 'ink'))


# масштабный фактор: время от сегодняшнего дня
X = lambda t: 60 + (t + 15) / 30 * 390
Y = lambda a: 260 - a / 2.4 * 235
body = axes(60, 260, 455, 18)
grid = np.concatenate([np.linspace(0.001, 1, 120), np.linspace(1, 2.4, 60)])
for k, style in ((dict(om=OM, ol=OL, orad=OR), 'main'),
                 (eds, 'second'), (dict(om=0, ol=0, orad=0), 'dash')):
    t0 = age(1, **k)
    pts = [(X(age(a, **k) - t0), Y(a)) for a in grid]
    body += line([p for p in pts if p[0] <= 450], style)
body += (f'<circle class="dot" cx="{X(0):.1f}" cy="{Y(1):.1f}" r="4"/>'
         f'<line class="thin" x1="{X(0):.1f}" x2="{X(0):.1f}" y1="260" '
         f'y2="{Y(1):.1f}"/>')
for t in (-15, -10, -5, 0, 5, 10):
    body += (f'<text class="muted" x="{X(t):.0f}" y="279" '
             f'text-anchor="middle">{t}</text>')
for a in (1, 2):
    body += f'<text class="muted" x="48" y="{Y(a) + 5:.0f}">{a}</text>'
body += (f'<text class="muted" x="{X(6.2):.0f}" y="48">ΛCDM</text>'
         f'<text class="muted" x="{X(3.2):.0f}" y="{Y(.95):.0f}">'
         'Эйнштейн — де Ситтер</text>'
         f'<text class="muted" x="{X(-14.6):.0f}" y="{Y(.62):.0f}">пустая '
         '(пунктир)</text>'
         '<text class="it" x="40" y="24">a</text>'
         '<text class="muted" x="300" y="298">время, млрд лет</text>')
svg('cosmology-scale', 470, 305, body)

# расстояния
X = lambda z: 60 + z / 5 * 385
Y = lambda d: 255 - d / 3.2 * 230
zz = np.linspace(0, 5, 60)
dc = np.array([comoving(z) for z in zz]) / DH
body = axes(60, 255, 455, 18)
for data, style in ((dc * (1 + zz), 'second'), (dc, 'ink'),
                    (dc / (1 + zz), 'main'), (zz, 'dash')):
    body += line([(X(z), Y(d)) for z, d in zip(zz, data) if d < 3.15], style)
body += ''.join(f'<text class="muted" x="{X(z):.0f}" y="274" '
                f'text-anchor="middle">{z}</text>' for z in range(6))
body += ''.join(f'<text class="muted" x="46" y="{Y(d) + 5:.0f}" '
                f'text-anchor="end">{d}</text>' for d in (1, 2, 3))
body += (f'<text class="muted" x="{X(2.0):.0f}" y="34">по светимости</text>'
         f'<text class="muted" x="{X(3.1):.0f}" y="{Y(1.2):.0f}">сопутствующее'
         f'</text><text class="muted" x="{X(2.6):.0f}" y="{Y(.17):.0f}">'
         f'по угловому размеру</text>'
         f'<text class="muted" x="{X(2.95):.0f}" y="{Y(2.62):.0f}">cz</text>'
         '<text class="it" x="440" y="293">z</text>'
         '<text class="muted" x="8" y="16">D·H₀/c</text>')
svg('cosmology-distances', 470, 300, body)
print('всё сходится')
