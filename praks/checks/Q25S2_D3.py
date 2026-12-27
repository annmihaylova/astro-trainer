answer("M", "Самая длинная серия восходов подряд в Мурманске", "Longest series of consecutive sunrises in Murmansk", "дни|days",
       "runs(r_m).max()", tol=3,
       mistakes=[("runs(~r_m).max()", "Это серия дней без восходов.", "This is a series of days without a sunrise."),
                 ("runs(r_m).sum()", "Это все дни с восходами за год, а они идут двумя сериями.",
                  "This is all the sunrise days of a year, and they form two series.")])
answer("P90", "Вероятность восхода в Мурманске после 90 восходов подряд", "Probability of a sunrise in Murmansk after 90 sunrises in a row", "",
       "P_m[89]", tol=0.006, formula=("1 - 1 / (M - 90 + 1)", {"M": "runs(r_m).max()"}))
choice("fast", "Где уверенность убывает быстрее всего", "Where the confidence drops fastest",
       [("eq", "около экватора", "near the equator"), ("mid", "на средних широтах", "at middle latitudes"),
        ("circle", "сразу за полярными кругами", "just beyond the polar circles"), ("pole", "около полюсов", "near the poles")], "pole")
answer("lat", "Широта |φ|, до которой 90-й восход подряд вероятнее 95 %",
       "Latitude |φ| up to which the 90th sunrise in a row is more likely than 95%", "°", "good.max()", tol=1,
       mistakes=[(66.56, "Это полярный круг. Немного дальше от экватора серии восходов ещё длиннее 109 дней.",
                  "This is the polar circle. A little farther from the equator the series of sunrises are still longer than 109 days.")])
numbers("after", "Пункт e для Мурманска: значения N, при которых вероятность больше нуля",
        "Part e for Murmansk: the values of N with a probability above zero", "", ["Ne[Pe == 0.5][0]", "Ne[Pe == 1][0]"], tol=3)

step("dec", "Склонение Солнца в течение года", "Declination of the Sun over the year", ["M", "lat", "after"], array="dec", any_length=True)
step("cond", "Условие восхода |δ| < 90° − |φ|", "Sunrise condition |δ| < 90° − |φ|", ["M", "P90", "lat", "fast"],
     code=r"90\s*-\s*(np\.)?(abs|lat|phi|fi|f\b|φ)|tan\(.*tan\(|pi\s*/\s*2\s*-")
step("runs", "Длины серий восходов в Мурманске", "Lengths of the sunrise series in Murmansk", ["P90", "after"], values=["131", "130"], tol=1)
step("curve", "График вероятности для Мурманска", "Probability plot for Murmansk", ["P90"], plot="murmansk", array="P_m")
step("map", "Вероятность на сетке широт и N", "Probability on a grid of latitudes and N", ["fast", "lat"], plot="map")
step("night", "Длины полярной ночи и полярного дня в Мурманске", "Lengths of the polar night and polar day in Murmansk", ["after"],
     values=["50", "54"], tol=0.5)

PROB = ["p", "вероятн", "probability"]
plot("murmansk", "Вероятность восхода в Мурманске от N", "Probability of a sunrise in Murmansk against N", ["line", "points"],
     x=("N", "N", ["n", "число", "дни", "day", "number"]), y=("P_m", "вероятность P|probability P", PROB), required=True, tol=0.04)
plot("map", "Карта вероятности по широте и N", "Map of the probability over latitude and N", ["image"],
     x=(None, "N", ["n", "число", "дни", "day", "number"]), y=(None, "широта φ, °|latitude φ, °", ["φ", "широт", "lat", "latitude"]), required=True)
# the peaks are repeated so that a flat zero line does not pass
plot("after", "Вероятность восхода после N дней с восходами и N без", "Probability of a sunrise after N days with and N without sunrises",
     ["points", "line"], x=("np.array([10, 30, 50, 50, 54, 54])", "N", ["n", "число", "дни", "day", "number"]),
     y=("np.array([0, 0, 0.5, 0.5, 1, 1])", "вероятность P|probability P", PROB), required=True, tol=0.07)
