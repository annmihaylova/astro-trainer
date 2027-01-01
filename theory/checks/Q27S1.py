"""Численная проверка ответов тура Q27S1."""
import numpy as np
from scipy.optimize import brentq
from common import *

answers = {}

# ---------------------------------------------------------------- T1
# b) при T/P = 2k/(2k+1) каждый день равен следующей ночи
def half_turn(t, omega, e, n=2 * np.pi):
    f = lambda x: omega * (x - t) - true_anomaly(n * x, e) \
        + true_anomaly(n * t, e) - np.pi
    step = np.pi / (omega - n)
    return brentq(f, t + 0.2 * step, t + 3 * step) - t

worst = 0
for k in (1, 2, 3):
    omega = 2 * np.pi * (2 * k + 1) / (2 * k)
    for t in np.linspace(0, 1, 13):
        day = half_turn(t, omega, 0.05)
        night = half_turn(t + day, omega, 0.05)
        worst = max(worst, abs(night - day))
assert worst < 1e-9, worst

# d) широта эквинокса в летнее солнцестояние: прямой расчёт восходов
def equinox_latitude(period, e, eps):
    n, omega = 2 * np.pi, 2 * np.pi / period

    def sky(t):
        lam = true_anomaly(n * t, e)
        alpha = np.unwrap([lam, np.arctan2(np.cos(eps) * np.sin(lam),
                                           np.cos(lam))])[1]
        return alpha, np.arcsin(np.sin(eps) * np.sin(lam))

    noon = brentq(lambda t: true_anomaly(n * t, e) - np.pi / 2, 0.05, 0.45)

    def difference(lat):
        def half_arc(t):
            return np.arccos(-np.tan(lat) * np.tan(sky(t)[1]))

        theta = sky(noon)[0] + half_arc(noon)      # заход в момент noon

        def event(guess, sign, turn):
            f = lambda t: theta + omega * (t - noon) - sky(t)[0] \
                - sign * half_arc(t) - turn
            return brentq(f, guess - 0.2 * period, guess + 0.2 * period,
                          xtol=1e-15)

        rise = event(noon - period / 2, -1, 0)
        next_rise = event(noon + period / 2, -1, 2 * np.pi)
        return (noon - rise) - (next_rise - noon)

    return brentq(difference, -0.3, 0.3, xtol=1e-14)

p, e, eps = 1 / 300, 0.02, 0.05
exact = equinox_latitude(p, e, eps)
formula = -np.pi**2 * e * p**2 / (2 * eps)
print('T1d', exact, formula, exact / formula)
assert abs(exact / formula - 1) < 0.1

# ---------------------------------------------------------------- T2
r = (GMEARTH * (5 * 3600)**2 / 4 / np.pi**2) ** (1 / 3)
lat, lon, lat0, lon0 = rad([30, 30, 10, -20])
unit = lambda b, l: np.array([np.cos(b) * np.cos(l), np.cos(b) * np.sin(l),
                              np.sin(b)])
d = r * unit(lat, lon) - REARTH * unit(lat0, lon0)
up, east = unit(lat0, lon0), np.array([-np.sin(lon0), np.cos(lon0), 0])
north = np.cross(up, east)
alt = deg(np.arcsin(d @ up / np.linalg.norm(d)))
az = (deg(np.arctan2(d @ east, d @ north)) + 180) % 360
dec = deg(np.arcsin(d[2] / np.linalg.norm(d)))
ha = deg(lon0 - np.arctan2(d[1], d[0]))
print('T2 r', r / 1e3, 'dist', np.linalg.norm(d) / 1e3, 'x', d / 1e3)
answers['T2'] = [az, alt, dec, ha]

# ---------------------------------------------------------------- T3
r1, r2, vr = REARTH + 400e3, REARTH + 3000e3, 3.5e3
v1, v2 = np.sqrt(GMEARTH / r1), np.sqrt(GMEARTH / r2)
dv1 = v1 * (np.sqrt(2 * r2 / (r1 + r2)) - 1)
dv2 = v2 * (1 - np.sqrt(2 * r1 / (r1 + r2)))
fuel1 = 40 * (1 - np.exp(-dv1 / vr))
fuel = 40 * (1 - np.exp(-(dv1 + dv2) / vr))
after = 40 - fuel1 - 0.2 * fuel1
fuel2 = after * (1 - np.exp(-dv2 / vr))
print('T3 dv', dv1, dv2, 'm1', fuel1, 'm', fuel, 'm2', fuel - fuel1,
      fuel2, 'stage', 0.2 * fuel1, 'v', v1, v2)
answers['T3'] = [fuel, (fuel - fuel1 - fuel2) * 1e3]

# ---------------------------------------------------------------- T4
fa = [np.sqrt(2.63**2 - 1.18**2), np.sqrt(4.25**2 - 3.53**2)]
size = np.mean(fa)
D = 20e6 * PC
area = 4 * np.pi * (D * 100) ** 2
flux_a = [1.364e-15 * 2.63 * 59.0, 0.563e-15 * 4.25 * 88.6]
flux_o = [0.739e-15 * 2.63 * 54.4, 0.291e-15 * 4.25 * 85.6]
print('T4', fa, flux_a, flux_o, 'coef', np.pi / 4 / np.log(2))
answers['T4'] = [size, 20e6 * size / 206265,
                 area * np.mean(flux_a) * 1e-7, area * np.mean(flux_o) * 1e-7]

# ---------------------------------------------------------------- T5
w = [fa_ * s / f for fa_, s, f in zip(fa, (1.18, 3.53), (2.63, 4.25))]
k2 = np.mean([(88.6**2 - 59.0**2), (85.6**2 - 54.4**2)]) / (w[1]**2 - w[0]**2)
k = np.sqrt(k2)
omega = k * 1e3 / (D / 206265) / np.sin(rad(60))
diff = np.mean([59.0**2 - 54.4**2, 88.6**2 - 85.6**2])
L2 = 8 * np.log(2)
heat = diff / L2 / (1 - 1 / 16)                       # kT/m_H, (км/с)^2
T = heat * 1e6 * 1.0079 * DALTON / KB
turb = np.sqrt(np.mean([
    (59.0**2 - 18.84**2 - k2 * w[0]**2) / L2 - heat,
    (88.6**2 - 18.84**2 - k2 * w[1]**2) / L2 - heat]))
rho = 3 * omega**2 / 4 / np.pi / G * PC**3 / MSUN
wide = [np.sqrt(L2 * (heat / m + turb**2) + k2 * size**2) for m in (1, 16)]
shift = k * (fa[1] / 4.25) ** 2
print('T5 w', w, 'k', k, 'heat', heat, 'omega', omega, 'shift nm',
      shift / 2.998e5 * 656.3)
answers['T5'] = [T, turb, omega, 2 * np.pi / omega / YEAR / 1e6, rho,
                 wide[0], wide[1], shift]

# прямая свёртка: профиль остаётся гауссовым, ширина и сдвиг те же
x = np.linspace(-12, 12, 1201)
v = np.linspace(-250, 250, 1001)
F = np.sqrt(L2)
s0 = np.sqrt(heat + turb**2 + 18.84**2 / L2)
for x0 in (0.0, 1.0):
    weight = np.exp(-x**2 / 2 / (size / F)**2
                    - (x0 - x)**2 / 2 / (3.53 / F)**2)
    line = (weight[:, None] * np.exp(
        -(v[None] - k * x[:, None])**2 / 2 / s0**2)).sum(0)
    mean = (line * v).sum() / line.sum()
    sigma = np.sqrt((line * (v - mean)**2).sum() / line.sum())
    gauss = np.exp(-(v - mean)**2 / 2 / sigma**2)
    assert np.abs(line / line.max() - gauss).max() < 2e-3
    print('T5 sim', x0, mean, sigma * F)

# ---------------------------------------------------------------- T6
rc, n0, al = 3.086e16, 1e8, 1e-19
nmax = np.pi**2 * al * n0**2 * rc**3
rs = brentq(lambda u: nmax * 2 / np.pi * (np.arctan(u) - u / (1 + u * u))
            - 1e47, 0.1, 50)
rr = np.linspace(0, rs, 200001) * rc
f = 4 * np.pi * al * rr**2 * (n0 / (1 + (rr / rc)**2))**2
assert abs(np.trapezoid(f, rr) / 1e47 - 1) < 1e-6
answers['T6'] = [nmax, rs]

# ---------------------------------------------------------------- T7
af, ag = 0.03849, 0.04683
dmin = (ag - af) * AU
syn = 1 / (1 / 9.21 - 1 / 12.35)
rg = 1.13 * REARTH
tide = 2 * 1.04 * GMEARTH * rg / dmin**3
star = 2 * 0.0898 * GMSUN * rg / (ag * AU)**3
moon = 2 * G * 7.35e22 * REARTH / 3.844e8**3
q = af / ag
angle = deg(np.arcsin(q))
theta = np.linspace(0, 2 * np.pi, 2000001)
xf, yf = q * np.cos(theta), q * np.sin(theta)
cospsi = (1 - xf) / np.hypot(1 - xf, yf)
share = np.mean(3 * cospsi**2 < 1)
psi = np.arccos(1 / np.sqrt(3))
b1 = np.arcsin(np.sin(psi) / q)
print('T7', tide, star, moon, 'beta', deg(b1), 'phases',
      180 - deg(psi) - deg(b1), deg(b1) - deg(psi), share * syn)
answers['T7'] = [dmin / 1e3, syn, tide, star / tide, tide / moon,
                 angle, share]

# ---------------------------------------------------------------- T8
# точки кривых сняты с векторного рисунка: (напряжение мВ, ток мкА)
curves = np.load('Q27S1_T8_curves.npz')
at = lambda name, u: np.interp(u, curves[name][:, 0], curves[name][:, 1])
resp, slope, gain = [], [], []
for mode in ('off', 'on'):
    resp.append((at(mode + '_cal', 2.4) - at(mode, 2.4)) * 1e-6 / 100e-12)
    near = np.abs(curves[mode][:, 0] - 2.4) < 0.035
    fit = np.polyfit(curves[mode][near, 0], curves[mode][near, 1], 1)
    slope.append(fit[0] * 1e-3)
    gain.append(resp[-1] / (1 + 100 * slope[-1]))
    print('T8', mode, at(mode, 2.4), at(mode + '_cal', 2.4), 'pts', near.sum())
aeff = 0.65 * np.pi * 36
power = [0.5 * s * 1e-26 * aeff * 64e9 for s in (1.31, 9.36)]
print('T8 P', power, 'G', slope, 'dV', [g * power[1] * 100 for g in gain])
answers['T8'] = [resp[0], resp[1], slope[0] * 1e3, slope[1] * 1e3,
                 *(g * p_ * 1e12 for p_ in power for g in gain)]

# ---------------------------------------------------------------- T9
m, ph = 0.511e6, 10.0
emax = lambda E_: 2 * E_ * ph * (1 + np.sqrt(1 - (m / E_)**2)) / 2 / (
    E_ * (1 - np.sqrt(1 - (m / E_)**2)) + 2 * ph)
emin = brentq(lambda E_: emax(E_) - 1e9, 1e8, 1e11)
pair = m * m / ph
emin2 = brentq(lambda E_: emax(E_) - pair, 1e9, 1e12)
# точная формула против прямого закона сохранения
E_, th = 3e9, 1e-4
beta = np.sqrt(1 - (m / E_)**2)
eg = E_ * ph * (1 + beta) / (E_ * (1 - beta * np.cos(th)) + ph * (1 + np.cos(th)))
pe = np.array([E_ * beta - ph - eg * np.cos(th), -eg * np.sin(th)])
assert abs((E_ + ph - eg)**2 - pe @ pe - m * m) / m / m < 1e-2
answers['T9'] = [emin / 1e9, pair / 1e9, emin2 / 1e9]

if __name__ == '__main__':
    for task, values in answers.items():
        print(task, [float(f'{x_:.5g}') for x_ in values])
