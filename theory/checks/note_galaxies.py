"""
Проверка формул конспекта «Динамика галактик» и рисунки к нему.

    python theory/checks/note_galaxies.py
"""
from pathlib import Path

import numpy as np
from scipy.integrate import quad, solve_ivp
from scipy.optimize import brentq, minimize_scalar
from scipy.special import i0, i1, k0, k1

FIGURES = Path(__file__).resolve().parents[2] / 'src/content/theory/figures'
G_KPC = 4.301e-6       # кпк (км/с)^2 / M_sun
GYR = 977.8            # 1/(км/с/кпк) в млн лет


def close(a, b, tol=1e-3):
    assert abs(a - b) <= tol * max(abs(b), 1e-12), (a, b)


def deriv(f, x, h=1e-5):
    return (f(x + h) - f(x - h)) / 2 / h


# ---------------------------------------- сферические модели, G = M = a = 1
models = {
    'plummer': (
        lambda r: -1 / np.sqrt(1 + r * r),
        lambda r: r**3 / (1 + r * r)**1.5,
        lambda r: 3 / 4 / np.pi / (1 + r * r)**2.5),
    'isochrone': (
        lambda r: -1 / (1 + np.sqrt(1 + r * r)),
        lambda r: r**3 / ((1 + np.sqrt(1 + r * r))**2 * np.sqrt(1 + r * r)),
        None),
    'hernquist': (
        lambda r: -1 / (1 + r),
        lambda r: r * r / (1 + r)**2,
        lambda r: 1 / 2 / np.pi / r / (1 + r)**3),
    'log': (
        lambda r: 0.5 * np.log(1 + r * r),
        lambda r: r**3 / (1 + r * r),
        lambda r: (3 + r * r) / (1 + r * r)**2 / 4 / np.pi),
}

for name, (phi, mass, rho) in models.items():
    for r in (0.3, 1.0, 4.0):
        close(r * r * deriv(phi, r), mass(r))
        if rho:
            close(deriv(mass, r) / 4 / np.pi / r**2, rho(r))

speed = lambda name: lambda r: np.sqrt(models[name][1](r) / r)
for name in ('plummer', 'isochrone', 'hernquist'):
    top = minimize_scalar(lambda r: -speed(name)(r), bounds=(0.1, 10),
                          method='bounded', options={'xatol': 1e-9})
    print(name, 'максимум при r/a =', round(top.x, 4), 'v^2 a/GM =',
          round(top.fun**2, 4))
close(speed('plummer')(np.sqrt(2))**2, 2 / 3 / np.sqrt(3))
close(speed('hernquist')(1)**2, 0.25)

# модифицированная хаббловская модель: проекция и масса
for R in (0.0, 1.0, 3.0):
    line = 2 * quad(lambda z: (1 + R * R + z * z)**-1.5, 0, np.inf)[0]
    close(line, 2 / (1 + R * R))
inside = quad(lambda r: r * r * (1 + r * r)**-1.5, 0, 5)[0]
close(inside, np.arcsinh(5) - 5 / np.sqrt(26))

# ---------------------------------------- экспоненциальный диск, GM = h = 1
disk = lambda R: np.sqrt(2 * (R / 2)**2 * (
    i0(R / 2) * k0(R / 2) - i1(R / 2) * k1(R / 2)))
ball = lambda R: np.sqrt((1 - np.exp(-R) * (1 + R)) / R)
top = minimize_scalar(lambda R: -disk(R), bounds=(1, 4), method='bounded')
print('диск: максимум при R/h =', round(top.x, 3), 'v =', round(-top.fun, 3),
      'против шара', round(disk(top.x) / ball(top.x), 3))

# вертикальное равновесие: sigma^2 dln(rho)/dz = -2 pi G Sigma(<z)
z0 = 0.7
rho = lambda z: np.cosh(z / z0)**-2
s2 = 2 * np.pi * z0**2
for z in (0.2, 1.0, 2.0):
    half = quad(rho, 0, z)[0]
    close(s2 * deriv(lambda q: np.log(rho(q)), z), -4 * np.pi * half)
close(s2, np.pi * (2 * z0) * z0)

# ---------------------------------------- розетка в изохронном потенциале
phi = models['isochrone'][0]
r_a, v_a = 3.0, 0.3
E, L = v_a**2 / 2 + phi(r_a), r_a * v_a
radial = lambda r: 2 * (E - phi(r)) - L * L / r / r
r_p = brentq(radial, 0.05, 2.5)


def angle(r1, r2):
    f = lambda t: (lambda r: L / r / r / np.sqrt(radial(r))
                   * (r2 - r1) / 2 * np.sin(t))(
        (r1 + r2) / 2 - (r2 - r1) / 2 * np.cos(t))
    return 2 * quad(f, 1e-6, np.pi - 1e-6)[0]


turn = angle(r_p, r_a)
close(turn, np.pi * (1 + L / np.sqrt(L * L + 4)), 1e-3)
print('розетка: r_p =', round(r_p, 3), 'поворот', round(np.degrees(turn), 1))


def orbit(r, v, slope, t, n=6000):
    def f(_, y):
        q = np.hypot(y[0], y[1])
        return [y[2], y[3], -slope(q) * y[0] / q, -slope(q) * y[1] / q]
    return solve_ivp(f, (0, t), [r, 0, 0, v], rtol=1e-10, atol=1e-12,
                     t_eval=np.linspace(0, t, n)).y


# ---------------------------------------- эпицикл при плоской кривой вращения
eps = 0.01
path = orbit(1 + eps, 1 / (1 + eps), lambda q: 1 / q, 2 * np.pi / np.sqrt(2))
t = np.linspace(0, 2 * np.pi / np.sqrt(2), path.shape[1])
r = np.hypot(path[0], path[1])
dphi = np.unwrap(np.arctan2(path[1], path[0])) - t
close(r.min(), 1 - eps, 1e-3)
close(np.ptp(dphi) / np.ptp(r), np.sqrt(2), 2e-2)          # 2 omega/kappa
assert dphi[len(t) // 8] < 0                # снаружи звезда отстаёт
close(r[-1], 1 + eps, 1e-3)

A, B = 15.0, -12.0
omega, kappa = A - B, np.sqrt(-4 * B * (A - B))
print('Солнце: kappa', round(kappa, 1), 'kappa/omega', round(kappa / omega, 3),
      'период', round(2 * np.pi / kappa * GYR), 'год',
      round(2 * np.pi / omega * GYR), 'млн лет; отношение дисперсий',
      round(np.sqrt(-B / (A - B)), 2))
# vertical: nu^2 = 4 pi G rho, rho = 0.1 M_sun/pc^3
nu = np.sqrt(4 * np.pi * G_KPC * 0.1e9)
print('вертикальный период', round(2 * np.pi / nu * GYR), 'млн лет')

# ---------------------------------------- приливный радиус
for slope, k in ((0.0, 3), (1.0, 2)):                     # M(R) ~ R^slope
    m = 1e-6
    f = lambda x: -(1 - x)**(slope - 2) + (1 - x) + m / x**2
    x = brentq(f, 1e-4, 0.1)
    close(x, (m / k)**(1 / 3), 1e-2)

# ---------------------------------------- числа в тексте
print('M(8 кпк, 240 км/с) =', f'{240**2 * 8 / G_KPC:.3g}')
print('rho гало, v=220, r=8:', round(220**2 / 4 / np.pi / G_KPC / 64 / 1e9, 4))
print('скопление sigma=1000, R=1.5 Мпк: 5s2R/G =',
      f'{5 * 1e6 * 1500 / G_KPC:.3g}')
print('релаксация: N=1e11', f'{1e11 / 8 / np.log(1e11):.2g}', 'N=1e5',
      f'{1e5 / 8 / np.log(1e5):.3g}', 'пересечений')
print('газ: kT при sigma 1000, mu 0.6:',
      round(0.6 * 938.2e3 * (1000 / 2.998e5)**2, 2), 'кэВ')


# ======================================== рисунки
def svg(name, width, height, body):
    (FIGURES / f'{name}.svg').write_text(
        f'<svg viewBox="0 0 {width} {height}" '
        f'xmlns="http://www.w3.org/2000/svg">\n{body}\n</svg>\n',
        encoding='utf-8')


def line(points, style):
    text = ' '.join(f'{x:.1f},{y:.1f}' for x, y in points)
    return f'<polyline class="{style}" points="{text}"/>'


def arrow(x1, y1, x2, y2, style, s=8):
    a = np.arctan2(y2 - y1, x2 - x1)
    ends = [(x2 - s * np.cos(a + q), y2 - s * np.sin(a + q))
            for q in (-0.4, 0.4)]
    return line([(x1, y1), (x2, y2)], style) + line(
        [ends[0], (x2, y2), ends[1]], style)


# кривые вращения
X, Y = (lambda q: 50 + q / 6 * 380), (lambda q: 250 - q / 1.05 * 215)
q = np.linspace(0.01, 6, 200)
curves = [
    (np.sqrt(1 / q[q > 0.95]), q[q > 0.95], 'dash', 'точка', 1.1, 1.0),
    (speed('hernquist')(q), q, 'ink', 'Хернквист', 4.3, 0.28),
    (speed('plummer')(q), q, 'main', 'Пламмер', 1.2, 0.505),
    (speed('log')(q), q, 'second', 'логарифмическое гало', 3.2, 1.0),
]
body = (arrow(50, 250, 450, 250, 'thin') + arrow(50, 250, 50, 18, 'thin')
        + ''.join(f'<text class="muted" x="{X(n):.0f}" y="270" '
                  f'text-anchor="middle">{n}</text>' for n in range(7)))
for value, arg, style, label, lx, ly in curves:
    body += line(zip(X(arg), Y(value)), style)
    body += f'<text class="muted" x="{X(lx):.0f}" y="{Y(ly):.0f}">{label}</text>'
body += ('<text class="it" x="440" y="290">r/a</text>'
         '<text class="it" x="14" y="24">v</text>')
svg('galaxy-curves', 470, 300, body)

# розетка
path = orbit(r_a, v_a, lambda s: deriv(phi, s), 75, 1400)
body = line(zip(160 + path[0] * 46, 160 - path[1] * 46), 'main')
for radius in (r_a, r_p):
    body += (f'<circle class="dash" cx="160" cy="160" '
             f'r="{radius * 46:.1f}"/>')
body += ('<circle class="dot" cx="160" cy="160" r="3"/>'
         f'<text class="muted" x="{160 + r_a * 46 + 6:.0f}" y="165">апоцентр'
         '</text>')
svg('galaxy-rosette', 380, 320, body)

# эпицикл
cx, cy, R = 200.0, 330.0, 230.0
arc = np.radians(np.linspace(40, 140, 80))
gx, gy = cx, cy - R
ellipse = np.linspace(0, 2 * np.pi, 80)
a, b = 62.0, 62 / np.sqrt(2)
body = line(zip(cx + R * np.cos(arc), cy - R * np.sin(arc)), 'dash')
body += line(zip(gx + a * np.cos(ellipse), gy + b * np.sin(ellipse)), 'main')
# вращение Галактики вправо (по часовой), эпицикл против часовой
body += arrow(cx + R * np.sin(.42), cy - R * np.cos(.42),
              cx + R * np.sin(.56), cy - R * np.cos(.56), 'ink')
body += arrow(gx + 8, gy - b, gx - 12, gy - b, 'main')
body += arrow(gx - 8, gy + b, gx + 12, gy + b, 'main')
body += line([(cx, 285), (cx, gy)], 'thin')
body += (f'<circle class="dot" cx="{gx}" cy="{gy}" r="3.5"/>'
         f'<circle class="dot-main" cx="{gx + a * .6:.1f}" '
         f'cy="{gy - b * .8:.1f}" r="5"/>'
         f'<text class="it" x="{cx + 8}" y="230">R</text>'
         '<text class="muted" x="308" y="88">вращение</text>'
         '<text class="muted" x="308" y="104">Галактики</text>'
         f'<text class="muted" x="{gx - 30}" y="{gy - b - 10:.0f}">отстаёт</text>'
         f'<text class="muted" x="{gx - 72}" y="{gy + b + 18:.0f}">обгоняет'
         '</text><text class="muted" x="212" y="282">к центру</text>')
svg('galaxy-epicycle', 400, 295, body)
print('всё сходится')
