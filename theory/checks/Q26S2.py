"""Численная проверка ответов тура Q26S2."""
import numpy as np
from scipy.integrate import quad, solve_ivp
from scipy.optimize import brentq, minimize_scalar
from scipy.special import k1
from common import *

answers = {}

# ---------------------------------------------------------------- T1
ejected = 0.01 * MSUN / (60 * DALTON) * 0.1
decay = 2 ** (40 / 2.62)
found = 2e5 / 100e-4
d4 = np.sqrt(ejected / decay / found / (16 * np.pi)) / PC
print('T1 decay', decay, 'N', ejected, 'без 1/4:', 2 * d4)
answers['T1'] = [d4]

# ---------------------------------------------------------------- T2
M = 4 * MSUN
rg = 2 * G * M / C**2
age = 13.8e9 * YEAR
a0 = (8 / 5 * C * rg**3 * age) ** 0.25
a1 = a0 / 1000
tau = 5 * a1**4 / (8 * C * rg**3)
f1 = np.sqrt(G * M / a1**3) / 2 / np.pi
turns = 1.6 * f1 * tau
print('T2 rg', rg, 'a0', a0, a0 / AU, 'f1', f1, 'v/c', np.sqrt(rg / 2 / a1))
answers['T2'] = [a0, tau / DAY, turns]
# прямое интегрирование потерь энергии
eta = 0.25


def spiral(t, y):
    power = -C**5 / G / 5 * eta**2 * (rg / y[0])**5
    return [power * 2 * y[0]**2 / (G * eta * M**2),
            np.sqrt(G * M / y[0]**3) / 2 / np.pi]


stop = lambda t, y: y[0] - 0.02 * a1
stop.terminal = True
sol = solve_ivp(spiral, (0, 2 * tau), [a1, 0], events=stop, rtol=1e-9)
assert abs(sol.t[-1] / tau - 1) < 1e-5 and abs(sol.y[1, -1] / turns - 1) < 1e-3

# ---------------------------------------------------------------- T4
nu = C / 10
two_delta = E**2 * 1e10 / (4 * np.pi**2 * 8.854e-12 * 9.109e-31 * nu**2)
focus = 1 / two_delta                                  # пк, R = 1 пк
center = 1 / (1 - 980 / focus)**2
ring = np.sqrt(1 - (two_delta * 980)**2)
print('T4 n', np.sqrt(1 - two_delta), 'F', focus, 'b', ring,
      'наклон', ring**2 / (two_delta * 980)**2)
answers['T4'] = [deg(ring / 980) * 3600, center]


# точная трассировка: шар с показателем 1 в среде n, угол поворота луча
def bend(b):
    i = np.arcsin(b)
    return 2 * (i - np.arcsin(b * np.sqrt(1 - two_delta)))


ring2 = brentq(lambda b: b - 980 * bend(b), 0.2, 0.9)
assert abs(ring2 / ring - 1) < 5e-3, ring2
slope = 1 - 980 * bend(1e-4) / 1e-4
assert abs(1 / slope**2 / center - 1) < 1e-2

# ---------------------------------------------------------------- T5
gamma = 50 / E / 938.2e6
ly = 9.46e15
far = C * 1e-3 * 0.158 / H0 * 1e6 * PC
look = quad(lambda z: 1 / (1 + z) / np.sqrt(0.31 * (1 + z)**3 + 0.69),
            0, 0.158)[0] * 977.8 / H0
print('T5 gamma', gamma, 'd', far / PC / 1e6, 'Мпк; время света', look,
      'млрд лет ->', look * 1e9 * YEAR / gamma / DAY, 'сут')
answers['T5'] = [np.sqrt(100 / 0.058) * 3.6, 4.37 * ly / 2 / gamma**2,
                 2.5e6 * ly / 2 / gamma**2, far / C / gamma / DAY]

# ---------------------------------------------------------------- T6
i, lat1, dl = rad(10), rad(53 + 1 / 60), rad(158 + 39 / 60 - 109 - 20 / 60)
day = 23 * 60 + 56 + 4.1 / 60
r = (GMEARTH * (day * 60)**2 / 4 / np.pi**2) ** (1 / 3)
u = np.linspace(0, 2 * np.pi, 2000001)
x = np.cos(u) * np.cos(u) + np.cos(i) * np.sin(u) * np.sin(u)
y = -np.cos(u) * np.sin(u) + np.cos(i) * np.sin(u) * np.cos(u)
z = np.sin(i) * np.sin(u)
up = np.array([np.cos(lat1) * np.cos(dl), np.cos(lat1) * np.sin(dl),
               np.sin(lat1)])
cos_t = up @ np.array([x, y, z])
alt = np.degrees(np.arctan2(cos_t - REARTH / r, np.sqrt(1 - cos_t**2)))
best = alt.argmax()
minutes = u[best] / 2 / np.pi * day
lon = np.degrees(np.arctan2(y, x))
print('T6 r', r / 1e3, 'u', deg(u[best]), 'мин', minutes, 'долгота',
      lon.max() * 60, 'высота в u=90', alt[np.abs(u - np.pi / 2).argmin()])
answers['T6'] = [10, lon.max(), 6 + (minutes - 360) / 60, alt[best]]

# ---------------------------------------------------------------- T7
om, ol, orad = 0.31, 0.69, 9e-5
a_eq = (om / ol) ** (1 / 3)
t7 = quad(lambda a: 1 / a / np.sqrt(om / a**3 + ol + orad / a**4),
          a_eq, 1)[0] * 977.8 / H0
answers['T7'] = [1 / a_eq - 1, t7]

# ---------------------------------------------------------------- T8
uu = brentq(lambda q: q * k1(q) - 0.01, 4, 7)
h, z0 = 5 * 60 / uu, 60 / np.arccosh(10)                # секунды дуги
pc = 20e6 / 206265
bright = 10 ** (0.4 * (4.8 + 21.572 - 20))              # L/пк^2
light = 2 * np.pi * h * z0 * pc**2 * bright
mu = 20 + 2.5 * np.log10(h / z0)
diam = 2 * h / 60 * (25 - mu) * 0.4 * np.log(10)
print('T8 u', uu, 'h', h, h * pc, 'z0', z0, z0 * pc, 'I0', bright)
answers['T8'] = [light, 3 * light, mu, diam]
# полная светимость прямым суммированием по картинной плоскости
side = np.linspace(1e-6, 25, 20001)
area = 4 * np.trapezoid(side * k1(side), side)          # по x и z: 2*2
assert abs(area / (2 * np.pi) - 1) < 1e-3

# ---------------------------------------------------------------- T9
scale = 8.314 * 320 / 0.028 / 10
rp, rs = 1.3 * REARTH, 0.2 * 697e6
dd = ((rp + 5 * scale)**2 - rp**2) / rs**2
print('T9 H', scale, 'N', (100 / dd / 1e6)**2, 'delta', (rp / rs)**2)
answers['T9'] = [dd, np.ceil((100 / dd / 1e6)**2)]

# ---------------------------------------------------------------- T10
al, de, ec, ph = rad(101.25), rad(-16.7), rad(23.44), rad(55.75)
beta = np.arcsin(np.sin(de) * np.cos(ec)
                 - np.cos(de) * np.sin(ec) * np.sin(al))
lam = np.linspace(0, 2 * np.pi, 200001)
dec = np.arcsin(np.sin(beta) * np.cos(ec)
                + np.cos(beta) * np.sin(ec) * np.sin(lam))
arg = -np.tan(ph) * np.tan(dec)
share = np.arccos(np.clip(arg, -1, 1)) / np.pi
print('T10 beta', deg(beta), 'dec', deg(dec.min()), deg(dec.max()),
      'восходит', np.mean(arg < 1), 'доля', share.mean(), 'max', share.max())
answers['T10'] = [share.mean() / 2]

if __name__ == '__main__':
    for task, values in answers.items():
        print(task, [float(f'{x_:.5g}') for x_ in values])
