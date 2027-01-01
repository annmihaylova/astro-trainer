"""Численная проверка ответов тура Q26S3."""
import numpy as np
from scipy.integrate import quad, solve_ivp
from scipy.optimize import brentq
from common import *

answers = {}

# ---------------------------------------------------------------- T1
# единицы: а. е., mu = 1
acc = 0.1 / 0.9**2
speed = lambda r: np.sqrt(2 / r - 2 / 3)
start = 2.1 * speed(2.1)


def moment(r, s):
    # dL/dr = s a r / v; замена снимает особенность при r = 3
    f = lambda q: 2 * q * (3 - q * q) / speed(3 - q * q) if q > 0 else 0
    return start + s * acc * quad(f, np.sqrt(3 - r), np.sqrt(0.9))[0]


far = brentq(lambda r: moment(r, -1) + r * speed(r), 2.2, 3 - 1e-9)
near = brentq(lambda r: moment(r, 1) - r * speed(r), 0.05, 1)


def orbit(s):
    def f(t, y):
        r3, v = np.hypot(y[0], y[1])**3, np.hypot(y[2], y[3])
        return [y[2], y[3], -y[0] / r3 - s * acc * y[3] / v,
                -y[1] / r3 + s * acc * y[2] / v]
    sol = solve_ivp(f, (0, 60), [2.1, 0, 0, speed(2.1)], rtol=1e-10,
                    atol=1e-12, max_step=0.01)
    return np.hypot(sol.y[0], sol.y[1]), np.hypot(sol.y[2], sol.y[3])


r_out, v_out = orbit(-1)
r_in, v_in = orbit(1)
print('T1', far, r_out.min(), r_out.max(), near, r_in.min(), r_in.max())
kms = np.sqrt(GMSUN / AU) / 1e3
print('T1 v', [kms * speed(q) for q in (near, 2.1, far)])
assert abs(r_out.max() / far - 1) < 1e-4 and abs(r_in.min() / near - 1) < 1e-3
answers['T1'] = [far, near]

# ---------------------------------------------------------------- T2
e = 0.055
M = np.linspace(0, 2 * np.pi, 100001)
nu = true_anomaly(M, e)
rr = (1 - e * e) / (1 + e * np.cos(nu))
empty = np.unwrap(np.arctan2(rr * np.sin(nu), rr * np.cos(nu) + 2 * e))
lib, lat = deg(np.abs(nu - M).max()), 1.5 + 5.15
# видна ли точка хоть раз: прямоугольник подземных точек
rng = np.random.default_rng(1)
p = rng.normal(size=(400000, 3))
p /= np.linalg.norm(p, axis=1)[:, None]
edge = np.linspace(-1, 1, 41)
pts = [(a, b) for a in edge for b in edge if max(abs(a), abs(b)) == 1]
seen = np.zeros(len(p), bool)
for a, b in pts:
    l_, b_ = rad(a * lib), rad(b * lat)
    seen |= p @ np.array([np.cos(b_) * np.cos(l_), np.cos(b_) * np.sin(l_),
                          np.sin(b_)]) > 0
print('T2 пустой фокус', deg(np.abs(empty - M).max()), 'доля', seen.mean(),
      'биения, лет', 1 / (1 / 27.2122 - 1 / 27.5546) / 365.25)
answers['T2'] = [lib, lat, 0.5 + rad(lib + lat) / np.pi]
assert abs(seen.mean() - answers['T2'][2]) < 3e-3

# ---------------------------------------------------------------- T3
spot = 625 * 2 * 697e3 / 149.6e6
flux = 1360 * 324 / (np.pi * (spot * 500)**2)
theta = np.arccos(REARTH / (REARTH + 625e3))
d3 = np.hypot(625e3, 10 * spot * 500)
lam = 0.1 * 1360 * 324 / np.pi / d3**2
print('T3 луна', flux / (1360 * 10**(-0.4 * 14)), 'угол', deg(theta))
answers['T3'] = [spot, flux, deg(theta) / 180,
                 -26.7 - 2.5 * np.log10(lam / 1360)]

# ---------------------------------------------------------------- T4
# проверка разложения на кривой V ~ r^(1 - alpha/2)
for alpha in (1.0, 2.0, 2.5):
    w = lambda r: r**(-alpha / 2)
    l, d = rad(30), 1e-4
    R = np.sqrt(1 + d * d - 2 * d * np.cos(l))
    vr, vt = (w(R) - 1) * np.sin(l), (w(R) - 1) * np.cos(l) - w(R) * d
    A, B = alpha / 4, alpha / 4 - 1
    assert abs(vr / d - A * np.sin(2 * l)) < 1e-3
    assert abs(vt / d - A * np.cos(2 * l) - B) < 1e-3
answers['T4'] = [2, 2]

# ---------------------------------------------------------------- T5
m = GMSUN / C**3
rsun = 697e6
one = lambda a: 2 * m * np.log(4 * a * (AU / rsun)**2)
exact = 2 * m * quad(lambda z: 1 / np.sqrt(rsun**2 + z * z), 0, AU,
                     points=[rsun, 10 * rsun], limit=200)[0]
assert abs(2 * exact / one(1) - 1) < 1e-4
print('T5 мкс: Меркурий', one(.3871) * 1e6, 'Венера', one(.7233) * 1e6,
      'Марс', one(1.5237) * 1e6, 'Нептун', one(30) * 1e6, 'км',
      one(.3871) * C / 1e3)
answers['T5'] = [one(.7233) * 1e6, one(.7233) * C / 1e3]

# ---------------------------------------------------------------- T6
def height(flow, ratio=3.0, u=1500.0, gm=G * 7.35e22, radius=1738e3):
    def f(t, y):
        mass = max(ratio - flow * t, 1.0)
        thrust = u * flow / mass if t < (ratio - 1) / flow else 0
        return [y[1], thrust - gm / y[0]**2]
    stop = (ratio - 1) / flow
    s1 = solve_ivp(f, (0, stop), [radius, 0], rtol=1e-9)
    r, v = s1.y[:, -1]
    return gm / (gm / r - v * v / 2) - radius


heights = [height(q) for q in (0.01, 0.1, 1.0, 100.0)]
v = 1500 * np.log(3)
ideal = v**2 * 1738e3 / (2 * G * 7.35e22 / 1738e3 - v**2)
print('T6', heights, ideal)
assert np.all(np.diff(heights) > 0) and abs(heights[-1] / ideal - 1) < 1e-2

# ---------------------------------------------------------------- T8
unit = lambda a, d: np.array([np.cos(d) * np.cos(a), np.cos(d) * np.sin(a),
                              np.sin(d)])
n = unit(rad(60), rad(80))
turn = 2 * np.outer(n, n) - np.eye(3)
for a2, d2 in rad([[10, 20], [200, -50], [60, 70], [0, 90]]):
    x = turn @ unit(a2, d2)
    s, c = np.sin(rad(70)), np.cos(rad(70))
    assert abs(x[2] - s * np.sin(d2) - c * np.cos(d2) * np.cos(a2 - rad(60))) < 1e-7
    a1, d1 = np.arctan2(x[1], x[0]), np.arcsin(x[2])
    assert abs(np.cos(d1) * np.sin(a1 - rad(60))
               + np.cos(d2) * np.sin(a2 - rad(60))) < 1e-7
    assert abs(np.cos(d1) * np.cos(a1 - rad(60)) - c * np.sin(d2)
               + s * np.cos(d2) * np.cos(a2 - rad(60))) < 1e-7
# кривая rho1 = 2 rho2: радиус относительно середины диаметра
p1, p2 = unit(0, rad(90)), unit(0, rad(70))
centre = unit(0, rad(70 - 20 / 3))
side = np.array([0, 1.0, 0])
g = lambda q: np.arccos(np.clip(p1 @ q, -1, 1)) - 2 * np.arccos(
    np.clip(p2 @ q, -1, 1))
across = brentq(lambda w: g(np.cos(w) * centre + np.sin(w) * side), 0.1, 0.5)
answers['T8'] = [60,
                 deg(np.arcsin((p1 + p2)[2] / np.linalg.norm(p1 + p2)))]
print('T8 полудиаметры', 40 / 3, deg(across))

# ---------------------------------------------------------------- T9
k1_ = 1 / 2000 / (0.5143 - 0.6122 * 0.0080 / 0.0199)
k2_ = -k1_ * 0.0080 / 0.0199
r1 = 2 / k1_
r3 = 1 / (k2_ + 1 / r1)
lam1, lam2 = 656.3, 486.1


def index(n1, n2, lam):
    b = (n2 - n1) / (1 / lam2**2 - 1 / lam1**2)
    return n1 + b * (1 / lam**2 - 1 / lam1**2)


green = ((index(1.5143, 1.5223, 540) - 1) * k1_
         + (index(1.6122, 1.6321, 540) - 1) * k2_)
answers['T9'] = [r1, r3, green * 1000]

# ---------------------------------------------------------------- T10
sun = np.array([1.342e11, -4.327e10, 5.557e10])
moon = np.array([3.185e8, -1.025e8, 1.298e8])
gst = (6 + 38 / 60 + 22 / 3600 + 148 * 24 * (1.00273791 - 1)
       + (13 + 8 / 60 + 55 / 3600) * 1.00273791) % 24
res = []
for v in (sun, moon):
    lon = np.arctan2(v[1], v[0])
    res += [deg(np.arcsin(v[2] / np.linalg.norm(v))),
            (gst + deg(lon) / 15) % 24]
axis = (moon - sun) / np.linalg.norm(moon - sun)


def hit(a, b):
    k = np.array([1 / a, 1 / a, 1 / b])
    q, w = moon * k, axis * k
    aa, bb, cc = w @ w, 2 * q @ w, q @ q - 1
    return moon + axis * (-bb - np.sqrt(bb * bb - 4 * aa * cc)) / 2 / aa


near_point = np.linalg.norm(np.cross(moon, axis))
for a, b in ((6371e3, 6371e3), (6378e3, 6357e3)):
    g_ = hit(a, b)
    print('T10', a, deg(np.arcsin(g_[2] / np.linalg.norm(g_))),
          deg(np.arctan2(g_[1], g_[0])))
g_ = hit(6371e3, 6371e3)
dist = REARTH / 1e3 * np.arccos(g_ @ sun / np.linalg.norm(g_)
                                / np.linalg.norm(sun))
print('T10 gst', gst, 'ось проходит в', near_point / 1e3, 'км; Солнце lon',
      deg(np.arctan2(sun[1], sun[0])), 'dist', np.linalg.norm(moon) / 1e3)
answers['T10'] = [*res, deg(np.arcsin(g_[2] / np.linalg.norm(g_))),
                  -deg(np.arctan2(g_[1], g_[0])), dist]

if __name__ == '__main__':
    for task, values in answers.items():
        print(task, [float(f'{x_:.5g}') for x_ in values])
