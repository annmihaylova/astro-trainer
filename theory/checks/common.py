"""Постоянные со справочного листа отборов и мелкие помощники."""
import numpy as np

C = 2.998e8
G = 6.674e-11
H = 6.626e-34
KB = 1.381e-23
E = 1.602e-19
AU = 1.496e11
PC = 206265 * AU
MSUN = 1.989e30
MEARTH = 5.972e24
GMSUN = G * MSUN
GMEARTH = G * MEARTH
REARTH = 6371e3
DAY = 86400.0
YEAR = 365.25 * DAY
H0 = 68.0  # км/с/Мпк
DALTON = 1.661e-27

rad = np.radians
deg = np.degrees


def kepler(mean, e):
    """Эксцентрическая аномалия: метод Ньютона."""
    mean = np.asarray(mean, float)
    x = mean + e * np.sin(mean)
    for _ in range(50):
        x = x - (x - e * np.sin(x) - mean) / (1 - e * np.cos(x))
    return x


def true_anomaly(mean, e):
    """Истинная аномалия, непрерывная по времени."""
    x = kepler(mean, e)
    return x + 2 * np.arctan2(
        e * np.sin(x), 1 + np.sqrt(1 - e * e) - e * np.cos(x)
    )
