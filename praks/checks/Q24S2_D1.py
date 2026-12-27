CENTER = dict(tol=0.1, rel=0)


def mode(name):
    return f"np.histogram({name}, bins=500)[1][np.argmax(np.histogram({name}, bins=500)[0])]"


numbers("A", "1. Центр скопления по выборке A: α; δ", "1. Cluster center from sample A: α; δ", "°",
        [mode("ra"), mode("dec")], accept=[["np.median(ra)", "np.median(dec)"], ["ra.mean()", "dec.mean()"]], **CENTER)
numbers("B", "1. Центр скопления по выборке B: α; δ", "1. Cluster center from sample B: α; δ", "°",
        ["ra_c", "dec_c"], accept=[["np.median(ra[B])", "np.median(dec[B])"], ["ra[B].mean()", "dec[B].mean()"]], **CENTER)
answer("d", "4. Расстояние до скопления", "4. Distance to the cluster", "пк|pc", "d", astropy="pc",
       mistakes=[("1000 / np.nanmean(p[B])",
                  "Похоже на среднее по всей выборке: его смещают близкие звёзды фона с большими параллаксами.",
                  "This looks like the mean over the whole sample: nearby field stars with large parallaxes shift it.")])
answer("D", "4. Линейный размер (диаметр) области радиусом 0.5°",
       "4. Linear size (diameter) of the region with a radius of 0.5°", "пк|pc", "D", astropy="pc",
       formula=("2 * d * radians(0.5)", {"d": "d"}),
       mistakes=[("D / 2", "Похоже на радиус области: диаметр вдвое больше.",
                  "This looks like the radius of the region: the diameter is twice as large.")])
choice("spread", "5. Главная причина разброса параллаксов", "5. Main cause of the spread in parallax", options=[
    ("depth", "протяжённость скопления вдоль луча зрения", "depth of the cluster along the line of sight"),
    ("errors", "ошибки измерения параллаксов", "parallax measurement errors"),
    ("same", "обе причины дают одинаковый вклад", "both causes contribute equally"),
    ("orbit", "движение Земли по орбите", "orbital motion of the Earth")], right="errors")
answer("J", "6. Точка поворота: величина J", "6. Turn-off point: J magnitude", "зв. вел.|mag",
       "t['J'].iloc[j] + mu", tol=0.6)
answer("JH", "6. Точка поворота: цвет J − H", "6. Turn-off point: J − H color", "зв. вел.|mag",
       "(t['J'] - t['H']).iloc[j]", tol=0.05)
answer("age", "6. Возраст скопления", "6. Age of the cluster", "млрд лет|Gyr", "10 ** 9.65 / 1e9", tol=1.1,
       astropy="Gyr")

step("deg", "Координаты объектов в градусах", "Object coordinates in degrees", ["A", "B"], array="ra")
step("map", "Карта выборок на небе", "Sky map of the samples", ["A", "B"], plot="map")
step("sample", "Отбор по вероятности членства", "Selection by membership probability", ["B", "d", "J", "JH", "age"],
     array="ra[B]", code=r">=?\s*(90|89|0?\.9)")
step("peak", "Характерный параллакс скопления", "Typical parallax of the cluster", ["d", "D"], value="p_max", rel=0.02)
step("hist", "Гистограмма параллаксов", "Histogram of parallaxes", ["d", "spread"], plot="plx")
step("width", "Ширина пика в мсд или в угловой мере", "Width of the peak in mas or as an angle", ["spread"],
     values=["fwhm", "np.degrees(fwhm / p_max)", "d * fwhm / p_max"], rel=0.12)
step("near", "Расстояния объектов от центра и отбор ближе 15′", "Distances from the center and the 15′ cut",
     ["J", "JH", "age"], array="r", code=r"<=?\s*(0?\.25|15)\b")
step("cmd", "Диаграмма «цвет–величина»", "Color–magnitude diagram", ["J", "JH", "age"], plot="cmd")
step("mu", "Модуль расстояния для сдвига изохрон", "Distance modulus used to shift the isochrones", ["J", "age"],
     value="mu", tol=0.12)

plot("map", "2. Карта объектов обеих выборок", "2. Map of both samples", ["points"],
     x=("ra", "прямое восхождение α, °|right ascension α, °", ["α", "ra", "прямое восх", "right asc"]),
     y=("dec", "склонение δ, °|declination δ, °", ["δ", "dec", "склонен"]), required=True)
# the number of rings is free
plot("n", "3. Плотность объектов от расстояния до центра", "3. Object density against distance from the center",
     ["points", "line", "hist"],
     x=("rc", "расстояние ρ, °|distance ρ, °", ["ρ", "r", "расстоян", "радиус", "distance", "radius", "θ"]),
     y=("N / S", "плотность n, на 0.01 кв. град.|density n, per 0.01 sq. deg",
        ["n", "плотност", "density", "число", "number", "концентрац", "объект", "object", "кв", "sq", "σ"]),
     required=True, log=(False, True), tol=0.12)
# the cut in distance from the center is free: whole sample B and its core both fit
plot("plx", "5. Распределение параллаксов", "5. Distribution of parallaxes", ["hist"], hist="p[B & (r < 0.6)]",
     x=(None, "параллакс, мсд|parallax, mas", ["π", "p", "plx", "параллакс", "parallax", "мсд", "mas"]),
     y=(None, "число объектов|number of objects",
        ["n", "число", "количеств", "number", "count", "частот", "плотност", "density", "объект", "object"]),
     required=True)
plot("cmd", "6. Диаграмма «цвет–величина»", "6. Color–magnitude diagram", ["points"],
     x=("JH", "J − H", ["J-H", "J - H", "цвет", "color", "colour"]), y=("J", "J", ["j", "величин", "mag"]),
     required=True, any_order=False)
