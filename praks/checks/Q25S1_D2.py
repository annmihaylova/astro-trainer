answer("a", "Большая полуось", "Semi-major axis", "км|km", "a / 1e3", astropy="km",
       accept=[384400],
       formula=("(3.986e14 * (P * 86400) ** 2 / 4 / pi ** 2) ** (1 / 3) / 1e3", {"P": "P"}))
answer("i", "Наклонение орбиты к экватору", "Inclination to the equator", "°", "i", tol=2, astropy="deg",
       mistakes=[("90 - i", "Похоже на 90° − i: угол отсчитан от оси вращения Земли.",
                  "This looks like 90° − i: the angle is measured from the Earth's axis.")])

step("eq", "Экваториальные координаты спутника", "Equatorial coordinates of the satellite", ["a", "i"], array="delta")
step("track", "График δ(α) с синусоидальной полосой точек", "δ(α) plot with a sine-like band of points", ["i"], plot="track")
step("fit", "Подгонка наклонения или наибольшее склонение", "Fit of the inclination or the largest declination", ["i"],
     value="i", tol=1.5, code=r"curve_fit|minimize|polyfit|max\(")
step("power", "Поиск периода по склонению", "Search for the period in declination", ["a"], plot="power",
     code=r"LombScargle|lombscargle|curve_fit|fft")
step("P", "Период обращения", "Orbital period", ["a"], values=["P", "P * 86400", "P * 24"], rel=0.02)

plot("track", "Склонение от прямого восхождения", "Declination against right ascension", ["points"],
     x=("alpha", "прямое восхождение α, °|right ascension α, °", ["α", "ra", "прямое восх", "right asc"]),
     y=("delta", "склонение δ, °|declination δ, °", ["δ", "dec", "склонен"]))
plot("power", "Периодограмма", "Periodogram", ["line", "points"],
     x=("1 / freq", "период, сут|period, d", ["p", "период", "period", "t", "частота", "freq", "f", "ν"]),
     y=("power", "мощность|power", ["мощность", "power", "p"]), tol=0.05)
