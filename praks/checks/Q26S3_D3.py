# The server of the task is down, so the numbers are those of the simulated satellite.

answer("h", "Высота орбиты", "Orbit altitude", "км|km", "popt[0]", tol=15, astropy="km",
       accept=[(550, 15)],
       mistakes=[("popt[0] + RE", "Похоже на радиус орбиты: высота меньше его на радиус Земли.",
                  "This looks like the orbit radius: the altitude is smaller by the Earth's radius.")])
answer("i", "Наклонение", "Inclination", "°", "popt[1]", tol=1, astropy="deg",
       mistakes=[("180 - popt[1]", "Похоже на 180° − i: проверьте направление движения.",
                  "This looks like 180° − i: check the direction of motion.")])
answer("Om", "Долгота восходящего узла", "Longitude of the ascending node", "°", "popt[2]", tol=2, astropy="deg",
       accept=[("popt[2] - 360", 2)],
       mistakes=[("popt[2] + 180", "Похоже на нисходящий узел: он отстоит на 180°.",
                  "This looks like the descending node: it is 180° away.")])
answer("u", "Аргумент широты на эпоху t₀", "Argument of latitude at epoch t₀", "°", "popt[3]", tol=2, astropy="deg",
       accept=[("popt[3] - 360", 2)])

step("data", "Ряд измерений высоты спутника над горизонтом", "Series of the satellite's altitude measurements", ["h", "i", "Om", "u"],
     array="alt", any_length=True, plot="alt", code=r"urlopen|requests\.get")
step("kepler", "Угловая скорость по третьему закону Кеплера", "Angular velocity from Kepler's third law", ["h", "u"],
     values=["np.sqrt(GM / (RE + popt[0]) ** 3)", "2 * np.pi * np.sqrt((RE + popt[0]) ** 3 / GM)",
             "2 * np.pi * np.sqrt((RE + popt[0]) ** 3 / GM) / 60"], rel=0.01,
     code=r"sqrt\([^\n]*\*\*\s*3|\*\*\s*\(?-?(3\s*/\s*2|1\.5)")
step("sidereal", "Звёздное время наблюдателя", "Sidereal time of the observer", ["Om"],
     values=["s0", "np.degrees(s0)", "np.degrees(s0) / 15"], rel=0.001,
     code=r"sidereal_time|86164|7\.29\d*e-0?5|15\.04|AltAz|ITRS|gmst|GMST")
step("horizon", "Переход к азимуту и высоте", "Conversion to azimuth and altitude", ["h", "i", "Om", "u"],
     code=r"AltAz|arcsin|arctan2|asin\(|atan2\(")
step("fit", "Подгонка четырёх параметров", "Fit of the four parameters", ["h", "i", "Om", "u"],
     code=r"curve_fit|least_squares|minimize|differential_evolution|emcee|basinhopping")

plot("alt", "Высота спутника от времени: данные и модель", "Satellite altitude against time: data and model", ["points", "line"],
     x=(None, "время t − t₀|time t − t₀", ["t", "время", "time", "ч", "мин", "сек", "hours", "min"]),
     y=(None, "высота, °|altitude, °", ["h", "высот", "alt", "altitude", "elevation"]))
