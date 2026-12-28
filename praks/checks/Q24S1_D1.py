answer("P", "Период системы", "Period of the system", "сут|d", "P", rel=0.01, astropy="d")
# a sine curve with a negative amplitude is the same curve with another phase
answer("K", "Орбитальная скорость компоненты", "Orbital speed of the component", "км/с|km/s", "abs(K)", astropy="km/s",
       accept=["-abs(K)"],
       mistakes=[("2 * abs(K)", "Похоже на полный размах лучевой скорости: орбитальная скорость равна его половине.",
                  "This looks like the full range of the radial velocity: the orbital speed is half of it.")])
answer("gamma", "Лучевая скорость всей системы", "Radial velocity of the whole system", "км/с|km/s", "gamma",
       astropy="km/s",
       mistakes=[("v.mean()", "Похоже на простое среднее измерений: они распределены по фазам неравномерно и смещают его.",
                  "This looks like the plain mean of the data: the points are spread unevenly over phase and shift it.")])

step("search", "Поиск периода по неравномерным данным", "Period search in uneven data", ["P"], plot="power",
     code=r"(?i)lomb|scargle|phase_?disp|string_?length|for .*(period|freq|\bP\b)")
step("freq", "Период или частота обращения", "Orbital period or frequency", ["P", "K", "gamma"],
     values=["P", "1 / P", "2 * np.pi / P"], rel=0.01)
step("fold", "Кривая лучевых скоростей, свёрнутая с периодом", "Velocity curve folded with the period",
     ["K", "gamma"], plot="phase", code=r"%\s*1\b|%\s*P|np\.mod|modf|\.fold\(")
step("model", "Синусоида с постоянным сдвигом", "Sine curve with a constant offset", ["P", "K", "gamma"],
     code=r"(sin|cos)\(.*\+|\+.*(sin|cos)\(")
step("range", "Полуразмах скорости", "Half of the velocity range", ["K"],
     values=["abs(K)", "-abs(K)", "np.ptp(v) / 2"], rel=0.02)
step("middle", "Средняя линия синусоиды", "Middle line of the sine curve", ["gamma"],
     values=["gamma", "(v.max() + v.min()) / 2"], rel=0.02)

# the zero of phase is free, so the folded curve is recognised by its axes
plot("phase", "Лучевая скорость от фазы", "Radial velocity against phase", ["points", "line"],
     x=(None, "фаза|phase", ["фаза", "phase", "φ", "orbital phase", "t mod P"]),
     y=(None, "лучевая скорость, км/с|radial velocity, km/s",
        ["v", "vr", "rv", "V_r", "лучев", "скорост", "radial", "velocity", "км/с", "km/s"]))
plot("power", "Периодограмма", "Periodogram", ["line", "points"],
     x=("1 / freq", "период, сут|period, d", ["p", "период", "period", "t", "частот", "freq", "f", "ν", "ω"]),
     y=("power", "мощность|power", ["мощност", "power", "p", "спектр", "амплитуд", "amplitude"]), tol=0.05)
