"""Численная проверка ответов тура Q26S1."""
import numpy as np
from scipy.integrate import quad
from scipy.optimize import brentq
from common import *

answers = {}

# ---------------------------------------------------------------- T1
def azimuth_ratio(phi, delta):
    t = np.linspace(0, 2 * np.pi, 20001)
    s, c, tg = np.sin(phi), np.cos(phi), np.tan(delta)
    rate = (s - c * tg * np.cos(t)) / (
        np.sin(t)**2 + (np.cos(t) * s - tg * c)**2)
    rate = np.abs(rate)
    return rate.max() / max(rate.min(), 1e-12)

assert abs(azimuth_ratio(rad(30), 0) - 4) < 1e-3
for phi in range(5, 90, 5):
    # лучше экваториального светила не бывает
    best = min(azimuth_ratio(rad(phi), rad(d))
               for d in np.arange(-88, 89, 1) if abs(d) != phi)
    assert abs(best - 1 / np.sin(rad(phi))**2) < 1e-2 * best, (phi, best)
answers['T1'] = [30]

# ---------------------------------------------------------------- T2
e = 0.6
nu = np.linspace(0, 2 * np.pi, 200001)
xi = np.unwrap(np.arctan2(e + np.cos(nu), -np.sin(nu)))
rate = np.gradient(xi, nu)
assert abs(rate.max() / rate.min() - 4) < 1e-3
target = np.sqrt(rate.max() * rate.min())
half = nu < np.pi
answers['T2'] = [e, deg(np.interp(target, rate[half], nu[half]))]

# ---------------------------------------------------------------- T3
eps = np.sqrt(20 / 4 / np.pi)          # градусы
answers['T3'] = [2 * rad(eps), 2 * eps]
# прямой расчёт аналеммы: перицентр в солнцестояние
ec, ob = 2 * rad(eps), rad(eps)
M = np.linspace(0, 2 * np.pi, 20001)
lam = true_anomaly(M, ec) + np.pi / 2
alpha = lam + np.angle(np.exp(1j * (np.arctan2(
    np.cos(ob) * np.sin(lam), np.cos(lam)) - lam)))
X = deg(M + np.pi / 2 - alpha)
Y = deg(np.arcsin(np.sin(ob) * np.sin(lam)))
square = abs(np.trapezoid(Y, X))
print('T3', 'площадь', square, 'U', np.ptp(X) / np.ptp(Y))
assert abs(square / 20 - 1) < 0.01

# ---------------------------------------------------------------- T4
lya = 121.567
z1, z2 = 486.4 / lya - 1, 510.7 / lya - 1
hub = 2.998e5 / H0
path = quad(lambda z: hub * (1 + z)**-2.5, z1, z2)[0]
print('T4', hub, hub * (1 + (z1 + z2) / 2)**-2.5 * (z2 - z1), path)
answers['T4'] = [z1, z2, -2.5, path]

# ---------------------------------------------------------------- T5
tau3 = -np.log(0.65)
zgp = (1 + np.log(10) / tau3 * 7) ** (2 / 3) - 1
answers['T5'] = [tau3, zgp, ((1 + zgp)**1.5 - 1) / (7**1.5 - 1)]

# ---------------------------------------------------------------- T6
x = np.linspace(-80, 80, 20001)
mean = lambda l: np.mean(1 / (70**2 + l**2 + x**2))
horizon = 6371 * np.arccos(6371 / 6441)
print('T6 horizon', horizon, 'dip', deg(np.arccos(6371 / 6441)),
      'alt at 1000 km', deg(np.arctan2(6441 * np.cos(1000 / 6371) - 6371,
                                       6441 * np.sin(1000 / 6371))))
answers['T6'] = [mean(150) / mean(0), 0]

# ---------------------------------------------------------------- T7
# доля лучей, попавших на зеркало: трассировка по кругу объектива
rng = np.random.default_rng(0)
pts = rng.uniform(-1, 1, (2000000, 2))
pts = pts[(pts**2).sum(1) < 1]
for rho in (0.02, 0.05, 0.08):
    y, y0 = pts[:, 0] * 0.5, -5 * rho          # в единицах D, F = 5D
    hit = (y > 0) & (5 * y / (y - y0) >= 2.5)
    u = 10 * rho
    S = np.arccos(u) - u * np.sqrt(1 - u * u)
    assert abs(hit.mean() - S / np.pi) < 2e-3
    print('T7', rho, 2.5 * np.log10((np.pi - S) / S))

u = 0.5
S = np.arccos(u) - u * np.sqrt(1 - u * u)
answers['T7'] = [deg(0.1), 2.5 * np.log10((np.pi - S) / S)]

# ---------------------------------------------------------------- T8
A = 12 / 11
answers['T8'] = [np.sqrt(A**3 / 3)]

# ---------------------------------------------------------------- T9
k = 1.35e5 / (0.1**-1.35 - 20**-1.35)
part = lambda a, b: quad(lambda m: k * m**-2.35, a, b)[0]
mass = quad(lambda m: k * m**-1.35, 0.1, 1)[0] \
    + quad(lambda m: k * m**-1.35, 1, 20)[0]
pieces = [(0.23, 2.3, 0.1, 0.43), (1, 3.9, 0.43, 2), (1.5, 3.5, 2, 20)]
light = [quad(lambda m: c * k * m**(p - 2.35), a, b)[0]
         for c, p, a, b in pieces]
assert abs(part(0.1, 20) / 1e5 - 1) < 1e-6
print('T9 L', light, sum(light), 'N>8', part(8, 20))
answers['T9'] = [k, part(0.1, 1) / 1e5, part(8, 20) / 1e5, mass,
                 mass / sum(light)]

if __name__ == '__main__':
    for task, values in answers.items():
        print(task, [float(f'{x_:.5g}') for x_ in values])
