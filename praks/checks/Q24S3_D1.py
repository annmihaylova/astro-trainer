choice("err", "1. Относительная ошибка параллакса с ростом параллакса", "1. Relative parallax error as parallax grows",
       options=[("up", "в среднем растёт", "grows on average"),
                ("down", "в среднем убывает", "decreases on average"),
                ("none", "от параллакса не зависит", "does not depend on parallax")], right="down")
choice("flat", "3. Профиль, близкий к равномерному распределению", "3. Profile close to a uniform distribution",
       options=[("surface", "поверхностный", "surface"), ("volume", "объёмный", "volume"),
                ("both", "оба", "both"), ("none", "ни один из них", "neither of them")], right="volume")
answer("n", "4. Средняя концентрация белых карликов", "4. Mean number density of white dwarfs", "пк⁻³|pc⁻³", "n", rel=0.2,
       mistakes=[(("len(r) / r.max() ** 3", "0.05 * len(r) / r.max() ** 3"),
                  "Похоже на деление на куб со стороной r: объём шара равен 4πr³/3.",
                  "It looks like the number was divided by a cube of side r: the volume of a sphere is 4πr³/3.")])
choice("stars", "4. По сравнению со всеми звёздами в окрестности Солнца она", "4. Compared with all stars near the Sun it is",
       options=[("same", "примерно такая же", "about the same"),
                ("tens", "меньше в десятки раз", "tens of times lower"),
                ("lots", "меньше в десятки тысяч раз", "tens of thousands of times lower"),
                ("more", "больше в несколько раз", "several times higher")], right="tens", weight=0.5)
choice("flow", "5. Общее движение выборки", "5. Common motion of the sample", options=[
    ("none", "заметных потоков нет, движения хаотичны", "no noticeable streams, the motions are random"),
    ("lag", "потоков нет, есть лишь небольшое среднее отставание от Солнца против оси Y",
     "no streams, only a small mean lag behind the Sun against the Y axis"),
    ("center", "все звёзды движутся к центру Галактики", "all stars move toward the Galactic center"),
    ("pole", "все звёзды удаляются от плоскости Галактики", "all stars move away from the Galactic plane")],
       right=["none", "lag"])
choice("MR", "6. Радиус белого карлика с ростом массы", "6. Radius of a white dwarf as mass grows", options=[
    ("up", "растёт", "grows"), ("down", "уменьшается", "decreases"), ("same", "не меняется", "stays the same")],
       right="down")

step("rel", "График относительной ошибки", "Plot of the relative error", ["err"], plot="err",
     array="df['Dparallax'] / df['parallax']")
step("dist", "Расстояния до звёзд по параллаксам", "Star distances from parallaxes", ["flat", "n", "stars"],
     array="df['dist']")
step("xyz", "Координаты X, Y, Z", "Coordinates X, Y, Z", ["flat", "flow"], array="df['X']", plot="XY")
step("profile", "Объёмный профиль", "Volume profile", ["flat"], plot="volume")
step("size", "Радиус области, занятой выборкой", "Radius of the region covered by the sample", ["n", "stars"],
     values=["r.max()", "4 / 3 * np.pi * r.max() ** 3"], rel=0.03, code=r"4\s*/\s*3|4\s*\*.*/\s*3")
step("vel", "Средние компоненты скорости или их рисунок", "Mean velocity components or their picture", ["flow"],
     values=[f"df['{c}'].mean()" for c in ("velX", "velY", "velZ", "pmra", "pmdec")], rel=0.02,
     code=r"quiver|hist\(.*(vel|pm)|(vel|pm).*mean")
step("abs", "Абсолютные звёздные величины", "Absolute magnitudes", ["MR"],
     array="df['G'] + 5 - 5 * np.log10(df['dist'])", code=r"5\s*\*\s*(np\.|math\.)?(log10|lg)")
step("SB", "Радиусы по закону Стефана — Больцмана", "Radii from the Stefan–Boltzmann law", ["MR"],
     array="R", code=r"\*\*\s*4|(5772|5778|5780)")
step("MRplot", "График «масса — радиус»", "Mass–radius plot", ["MR"], plot="MR")

plot("err", "1. Относительная ошибка параллакса от параллакса", "1. Relative parallax error against parallax", ["points"],
     x=("df['parallax']", "параллакс π, мсд|parallax π, mas", ["π", "p", "plx", "параллакс", "parallax"]),
     y=("df['Dparallax'] / df['parallax']", "относительная ошибка σ/π|relative error σ/π",
        ["σ", "Δ", "dparallax", "ошибк", "погрешност", "error", "relative", "относит", "dp"]),
     required=True, log=(True, True))
plot("XY", "2. Карта в плоскости (X, Y)", "2. Map in the (X, Y) plane", ["points"],
     x=("df['X']", "X, пк|X, pc", ["x"]), y=("df['Y']", "Y, пк|Y, pc", ["y"]), required=True)
# counts, densities and cumulative curves are all fine, so the axes decide
plot("surface", "3. Поверхностный профиль", "3. Surface profile", ["hist", "points", "line"],
     x=(None, "расстояние в плоскости (X, Y), пк|distance in the (X, Y) plane, pc",
        ["X^2+Y^2", "x2", "sqrt", "r", "R_xy", "ρ", "d", "расстоян", "радиус", "distance", "radius"]),
     y=(None, "число или концентрация объектов|number or density of objects",
        ["n", "σ", "ρ", "число", "количеств", "концентрац", "плотност", "number", "density", "count", "пк", "pc"]),
     required=True)
plot("volume", "3. Объёмный профиль", "3. Volume profile", ["hist", "points", "line"],
     x=(None, "расстояние от Солнца r, пк|distance from the Sun r, pc",
        ["r", "d", "расстоян", "радиус", "distance", "radius", "dist"]),
     y=(None, "число или концентрация объектов|number or density of objects",
        ["n", "ρ", "число", "количеств", "концентрац", "плотност", "number", "density", "count", "пк", "pc"]),
     required=True)
# radii may be in km, solar or Earth radii, so the axes decide
plot("MR", "6. Масса и радиус", "6. Mass and radius", ["points"],
     x=(None, "масса, M☉|mass, M☉", ["m", "масс", "mass"]),
     y=(None, "радиус|radius", ["r", "радиус", "radius", "радиусы"]), required=True)
