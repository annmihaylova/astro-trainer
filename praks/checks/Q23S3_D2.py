cloudy = ("Похоже, что в подгонке остались пасмурные дни, точки резко ниже остальных.",
          "It looks like cloudy days, points far below the others, are still in the fit.")
answer("eps", "Наклон экватора планеты к плоскости орбиты", "Tilt of the planet's equator to its orbit", "°", "eps", tol=3,
       astropy="deg", mistakes=[(25.34, *cloudy), ("90 - eps", "Похоже на 90° − ε: угол отсчитан от плоскости орбиты до оси вращения.",
                                 "This looks like 90° − ε: the angle is measured from the orbital plane to the spin axis.")])
answer("phi", "Широта посадки (по модулю)", "Landing latitude (absolute value)", "°", "abs(phi)", tol=3, astropy="deg",
       accept=[("-abs(phi)", 3)], mistakes=[(50.84, *cloudy)])
answer("T", "Средняя температура на планете", "Mean temperature of the planet", "К|K", "T.to('K').value", tol=30, astropy="K",
       mistakes=[("T.to('K').value - 273.15", "Это температура в градусах Цельсия, а поле в кельвинах.",
                  "This is the temperature in degrees Celsius, but the field is in kelvins."),
                 ("T.to('K').value * 2**0.5", "Похоже, что планета поглощает и излучает одной и той же площадью: излучает вся поверхность, 4πR².",
                  "It looks like absorbing and emitting areas are equal: the whole surface, 4πR², emits.")])
choice("life", "Есть ли смысл искать жизнь", "Does it make sense to look for life", [
    ("cold", "нет, вся вода замёрзла", "no, all water is frozen"),
    ("hot", "нет, вода выкипела", "no, water has boiled away"),
    ("yes", "да, вода на поверхности может быть жидкой", "yes, water on the surface can be liquid")], "yes")

step("curve", "График дневной энергии от времени", "Plot of the daily energy against time", ["eps", "phi"], plot="curve")
step("clean", "Пасмурные дни выброшены", "Cloudy days removed", ["eps", "phi"], array="E[ok]",
     code=r"\[\s*~?(ok|good|mask|sel|use|clear|keep|clean|cond)\w*\s*\]|sigma_?clip|medfilt|rolling|percentile|quantile|loss\s*=")
step("day", "Длина дня: cos H₀ = −tg φ · tg δ", "Day length: cos H₀ = −tan φ · tan δ", ["eps", "phi"],
     code=r"(arccos|acos)\([^\n]*tan\(|tan\([^\n]*\n[^\n]*(arccos|acos)\(|quad\(|trapz|trapezoid|cumsum")
step("P", "Год планеты", "Year of the planet", ["eps", "phi", "T", "life"], values=["P", "P / 365.25", "2 * np.pi / P", "P * 86400"],
     rel=0.02)
step("star", "Светимость звезды F5 V", "Luminosity of an F5 V star", ["T"], values=["L.value", "L.to('W').value"], rel=0.04,
     code=r"\b6[4-6]\d\d|1\.4\s*\*\s*R|3\.828e")
step("orbit", "Радиус орбиты по третьему закону Кеплера", "Orbital radius from Kepler's third law", ["T", "life"],
     values=["a.value", "a.to('m').value", "a.to('km').value"], rel=0.04)
step("balance", "Тепловой баланс планеты", "Heat balance of the planet", ["T", "life"],
     code=r"\*\*\s*\(?\s*(0?\.25|1\s*/\s*4)|278|279|254|255|sqrt\((np\.)?sqrt")

plot("curve", "Энергия за сутки от времени", "Daily energy against time", ["points", "line"],
     x=("t[ok]", "время t, земные сутки|time t, Earth days", ["t", "врем", "time", "сут", "day", "дни", "день"]),
     y=("E[ok]", "энергия E, кДж|energy E, kJ", ["e", "q", "w", "энерг", "energy", "кдж", "kj"]))
