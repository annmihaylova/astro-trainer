answer("a", "Большая полуось", "Semi-major axis", "а. е.|au", "a", tol=0.01, astropy="au")
answer("e", "Эксцентриситет", "Eccentricity", "", "e", tol=0.003)
answer("i", "Наклонение к эклиптике", "Inclination to the ecliptic", "°", "np.degrees(inc)", tol=0.12, astropy="deg")
answer("Om", "Долгота восходящего узла", "Longitude of the ascending node", "°", "np.degrees(Om) % 360", tol=2, astropy="deg",
       mistakes=[("np.degrees(Om) % 360 + 180", "Это долгота нисходящего узла: в восходящем Z растёт.",
                  "This is the descending node: Z increases at the ascending one.")])
answer("w", "Аргумент перигелия", "Argument of perihelion", "°", "np.mean(w)", tol=3, astropy="deg",
       accept=[("np.mean(w) - 360", 3)],
       mistakes=[("(np.mean(w) + np.degrees(Om)) % 360",
                  "Это долгота перигелия. Аргумент отсчитывают от восходящего узла, нужно вычесть Ω.",
                  "This is the longitude of perihelion. The argument is counted from the ascending node, subtract Ω."),
                 ("(np.mean(w) + 180) % 360", "Ответ отличается на 180°: перепутаны перигелий и афелий или узлы.",
                  "The answer is off by 180°: perihelion and aphelion or the two nodes are mixed up.")])
i0 = "np.abs(t - t0).argmin()"
answer("M0", "Аномалия на 1 сентября 2023 г. (средняя или истинная)", "Anomaly on September 1, 2023 (mean or true)", "°",
       "np.degrees(M0)", tol=2.5, astropy="deg",
       accept=[(f"np.degrees(nu[{i0}]) % 360", 2.5), ("np.degrees(M0) - 360", 2.5), (f"np.degrees(nu[{i0}])", 2.5)])
choice("light", "Пропорциональна ли освещённость от Марса его фазе", "Is the illuminance from Mars proportional to its phase", [
    ("yes", "да, в пределах точности данных", "yes, within the accuracy of the data"),
    ("slow", "нет, освещённость убывает медленнее фазы", "no, the illuminance drops more slowly than the phase"),
    ("fast", "нет, освещённость убывает быстрее фазы", "no, the illuminance drops faster than the phase")], "fast", weight=2)

step("r", "Наименьшее и наибольшее расстояние Марса от Солнца или подгонка r(t)",
     "The smallest and the largest distance of Mars from the Sun or a fit of r(t)", ["a", "e"],
     values=["r.min()", "r.max()", "a", "e"], rel=0.002)
step("P", "Период обращения", "Orbital period", ["a", "M0"], values=["P", "P / 365.25"], rel=0.003)
step("earth", "Гелиоцентрическая долгота Земли от равноденствия", "Heliocentric longitude of the Earth from the equinox",
     ["i", "Om", "w"], array="LE", code=r"/\s*365(\.\d+)?|equinox|03-20")
step("xyz", "Эклиптические гелиоцентрические координаты Марса", "Ecliptic heliocentric coordinates of Mars", ["i", "Om", "w"],
     array="X")
step("z", "Высота Марса над плоскостью эклиптики", "Height of Mars above the ecliptic", ["i", "Om"], array="Z")
step("peri", "Долгота перигелия или долгота Марса на 1 сентября", "Longitude of perihelion or of Mars on September 1", ["w"],
     values=["np.mean(w)", "(np.mean(w) + np.degrees(Om)) % 360", f"np.degrees(lam[{i0}]) % 360", f"np.degrees(lam[{i0}])"], rel=0.008)
step("kepler", "Уравнение Кеплера E − e sin E = M или время от перигелия", "Kepler's equation E − e sin E = M or the time from perihelion",
     ["a", "e", "M0"], values=["(2 * np.pi - M0) / 2 / np.pi * P", "M0 / 2 / np.pi * P"], rel=0.012,
     code=r"[eE]\w*\s*\*\s*(np\.|math\.)?sin\(\s*[Ee]")
step("psi", "Фазовый угол Марса", "Phase angle of Mars", ["light"], array="psi")
step("k", "Фаза Марса", "Phase of Mars", ["light"], array="k")
step("m0", "Блеск, приведённый к единичным расстояниям", "Magnitude reduced to unit distances", ["light"], array="m0", plot="phase")

plot("phase", "Приведённый блеск от фазового угла", "Reduced magnitude against the phase angle", ["points"],
     x=("psi", "фазовый угол, °|phase angle, °", ["ψ", "φ", "α", "β", "θ", "phase", "фаз", "угол", "angle", "k"]),
     y=("m0", "приведённый блеск|reduced magnitude", ["m", "m0", "m 0", "mag", "блеск", "зв вел", "звездн", "величин", "привед", "reduced"]))
