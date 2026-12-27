SPEED = ["v", "rv", "vr", "скорост", "velocity", "лучев", "radial"]

answer("dv", "Разность нулевых точек, B − A", "Zero-point difference, B − A", "м/с|m/s", "pe[6] - pe[5]", tol=0.45,
       accept=[("mB - mA", 0.25)])
answer("P", "Период сигнала", "Signal period", "сут|d", "1 / f[np.argmax(power)]", tol=0.7)
answer("K", "Круговая орбита, K", "Circular orbit, K", "м/с|m/s", "pc[0]", rel=0.07)
answer("T0", "Круговая орбита, T₀ как BJD − 2457000", "Circular orbit, T₀ as BJD − 2457000", "сут|d", "pc[1]", tol=2.5,
       accept=[(f"pc[1] + {k} * pc[2]", 2.5) for k in range(-2, 26) if k]
       + [(f"2457000 + pc[1] + {k} * pc[2]", 2.5) for k in range(-2, 26)],
       mistakes=[("pc[1] - pc[2] / 2", "Похоже на сдвиг на полпериода: проверьте знак K.",
                  "This looks half a period off: check the sign of K."),
                 ("pc[1] + pc[2] / 2", "Похоже на сдвиг на полпериода: проверьте знак K.",
                  "This looks half a period off: check the sign of K.")])
answer("K2", "Эллиптическая орбита, K", "Elliptical orbit, K", "м/с|m/s", "pe[0]", rel=0.07)
answer("e", "Эксцентриситет", "Eccentricity", "", "pe[1]", tol=0.05)
answer("w", "Аргумент перицентра ω", "Argument of periapsis ω", "°", "np.degrees(pe[2]) % 360", tol=16, astropy="deg",
       accept=[("np.degrees(pe[2]) % 360 - 360", 16)])
choice("shape", "Что говорят данные об орбите", "What the data say about the orbit", [
    ("circle", "круговой модели достаточно, эллипс не лучше", "the circular model is enough, the ellipse is no better"),
    ("ellipse", "орбита уверенно некруговая", "the orbit is definitely not circular"),
    ("unknown", "эллипс лучше, но в пределах случайных ошибок", "the ellipse is better, but within random errors")], "ellipse")
answer("m", "Минимальная масса планеты", "Minimum planet mass", "M⊕", "m.value", rel=0.08,
       formula=("K2 * sqrt(1 - e ** 2) * (P * 86400 / 2 / pi / 6.674e-11) ** (1 / 3) * 1.989e30 ** (2 / 3) / 5.972e24",
                {"K2": "pe[0]", "e": "pe[1]", "P": "pe[4]"}))
answer("a", "Большая полуось", "Semi-major axis", "а. е.|au", "a.to(u.au).value", astropy="au",
       formula=("(6.674e-11 * 1.989e30 * (P * 86400) ** 2 / 4 / pi ** 2) ** (1 / 3) / 1.496e11", {"P": "pe[4]"}))
choice("type", "Тип планеты", "Type of planet", [
    ("hot_jupiter", "горячий юпитер", "hot Jupiter"),
    ("cold_jupiter", "холодный юпитер", "cold Jupiter"),
    ("neptune", "тёплый или горячий нептун", "warm or hot Neptune"),
    ("super_earth", "суперземля", "super-Earth"),
    ("earth", "планета земной массы", "Earth-mass planet")], "neptune")

step("means", "Средние скорости каждого прибора или ряд с вычтенными нулями",
     "Mean velocity of each instrument or the series with zero points removed", ["dv", "P", "K", "T0"],
     values=["mA", "mB", "v[isA].mean()", "v[~isA].mean()"], array="vc")
step("power", "Периодограмма", "Periodogram", ["P", "K", "a"], plot="power", code=r"LombScargle|lombscargle")
step("phase", "Свёртка с найденным периодом", "Folding with the period found", ["P", "K", "T0"], plot="phase",
     array="phase")
step("chi_c", "χ² круговой модели", "χ² of the circular model", ["K", "T0", "shape"], value="chi_c", rel=0.05)
step("kepler", "Решение уравнения Кеплера", "Solving Kepler's equation", ["K2", "e", "w"],
     code=r"1\s*-\s*e\w*\s*\*\s*(np\.|math\.)?cos|newton|fsolve|root_scalar|brentq|[Kk]epler")
step("chi_e", "χ² эллиптической модели", "χ² of the elliptical model", ["K2", "e", "w", "shape"], value="chi_e", rel=0.05)
step("kepler3", "Третий закон Кеплера: кубический корень", "Kepler's third law: cube root", ["a", "m", "type"],
     values=["a.to(u.m).value", "a.to(u.km).value", "a.to(u.cm).value"], code=r"\*\*\s*\(?\s*1\.?0?\s*/\s*3|cbrt")
step("mass", "Масса планеты в других единицах", "Planet mass in other units", ["m", "type"],
     values=["m.value", "m.value * M_earth.value", "m.value * M_earth.value * 1e3", "m.value / 317.8", "m.value * 3.003e-6"],
     rel=0.08)

# Without data: raw BJD and BJD - 2457000 differ by a shift, which the engine does not try.
plot("rv", "Лучевая скорость от времени", "Radial velocity against time", ["points"],
     x=("t", "время, сут|time, d", ["bjd", "jd", "t", "время", "time", "дата", "date", "сут", "сутки", "day", "days"]),
     y=("v", "лучевая скорость v, м/с|radial velocity v, m/s", SPEED), required=True, free=("shift", None))
# Without data: the normalization in the statement is not the one of astropy.
plot("power", "Периодограмма", "Periodogram", ["line", "points"],
     x=(None, "период P, сут или частота|period P, d, or frequency",
        ["p", "период", "period", "f", "ν", "ω", "частот", "freq", "t"]),
     y=(None, "мощность Π|power Π", ["мощност", "power", "Π", "\\Pi", "п", "p", "периодограмм", "periodogram", "z"]),
     required=True)
# Without data: the zero of the phase is free.
plot("phase", "Фазовая кривая", "Phase curve", ["points"],
     x=(None, "фаза|phase", ["фаза", "фазы", "phase", "φ"]),
     y=(None, "лучевая скорость v, м/с|radial velocity v, m/s", SPEED), required=True)
