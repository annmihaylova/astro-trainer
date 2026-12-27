names("stars", "Две яркие звезды на фотографии", "Two bright stars in the picture",
      [["Кастор", "Castor", "α Близнецов", "альфа Близнецов", "α Gem", "alpha Gem", "α Geminorum", "alpha Geminorum"],
       ["Поллукс", "Pollux", "β Близнецов", "бета Близнецов", "β Gem", "beta Gem", "β Geminorum", "beta Geminorum"]])
# positions with an error of 2 px move a by 0.06-0.09 au
answer("a", "Большая полуось Марса a по снимку", "Semi-major axis a of Mars from the picture", "а. е.|au", "a", tol=0.13, astropy="AU")
answer("da", "Погрешность a", "Uncertainty of a", "а. е.|au", "da", tol=0.035, accept=[(0.12, 0.035)], astropy="AU")
choice("fa", "Физический смысл f_a", "Physical meaning of f_a",
       [("mars", "частота обращения Марса вокруг Солнца", "frequency of Mars's revolution around the Sun"),
        ("rot", "частота вращения Марса вокруг оси", "rotation frequency of Mars"),
        ("syn", "синодическая частота Марса: 1/f_a даёт синодический период",
         "synodic frequency of Mars: 1/f_a is the synodic period"),
        ("retro", "величина, обратная длительности попятного движения", "inverse of the duration of the retrograde motion")], "syn")
choice("t0", "Физический смысл t₀", "Physical meaning of t₀",
       [("loop", "время между двумя стояниями", "time between the two stations"),
        ("opp", "время от противостояния до стояния", "time from the opposition to the station"),
        ("peri", "время от прохождения перигелия до стояния", "time from the perihelion passage to the station"),
        ("first", "время от стояния до первого снимка", "time from the station to the first image")], "opp")

step("image", "Снимок открыт в ноутбуке", "The picture is opened in the notebook", ["stars"], code=r"imread|Image\.open|imshow")
step("time", "Время от стояния до снимков", "Time from the station to the images", ["a", "da"], array="t",
     values=["t[-1]", "t[-1] * 365.25", "t[0]", "t[0] * 365.25"], rel=0.005)
step("dist", "Расстояние Марса от точки стояния", "Distance of Mars from the station", ["a", "da"], array="D",
     values=["D[-1] / D[0]", "D[0] / D[-1]", "D[-1]"], rel=0.015)
step("model", "Модель D(t) в коде", "The D(t) model in code", ["a", "fa", "t0"], code=r"arctan|arccot|atan|acot")
step("fit", "Подгонка модели к точкам", "Fit of the model to the points", ["a", "da"], code=r"curve_fit|minimize|least_squares|leastsq|argmin|lmfit")
step("t0", "Значение t₀", "Value of t₀", ["t0"], values=["t0", "t0 * 365.25"], tol="0.004", rel=0.04)
step("fa", "Значение f_a или синодический период", "Value of f_a or the synodic period", ["fa"],
     values=["f0", "1 / f0", "365.25 / f0"], rel=0.06)

# the statement allows any relative units of distance
plot("D", "Пройденное расстояние от времени", "Distance traveled against time", ["points", "line"],
     x=(None, "время от стояния t|time from the station t", ["t", "δt", "время", "time", "дни", "сут", "day", "дата", "date"]),
     y=(None, "расстояние D|distance D", ["d", "s", "l", "r", "расстоян", "distance", "смещен", "путь", "displacement", "пикс", "pix"]),
     required=True)
