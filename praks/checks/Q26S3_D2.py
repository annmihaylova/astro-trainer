N = ["n", "число", "количеств", "number", "count", "звезд", "stars", "частота"]
R = ["r", "ρ", "θ", "расстоян", "радиус", "distance", "radius", "separation", "мин", "arcmin"]
SIGMA = ["Σ", "σ", "n", "ρ", "плотност", "density", "звезд", "stars"]

numbers("pm", "Центр сгущения: μ_α·cos δ; μ_δ", "Center of the clump: μ_α·cos δ; μ_δ", "мс дуги/год|mas/yr", "pm0", tol=0.4)
answer("d", "Среднее расстояние до скопления", "Mean distance to the cluster", "пк|pc", "d", rel=0.04, astropy="pc",
       formula=("1000 / plx", {"plx": "p.mean()"}))
answer("ed", "Погрешность среднего расстояния", "Error of the mean distance", "пк|pc", "d * ep / p.mean()", tol=0.6, astropy="pc",
       accept=[("4.0", 2.5)],
       mistakes=[("np.std(1000 / p)", "Похоже на разброс отдельных звёзд: погрешность среднего меньше в √N раз.",
                  "This looks like the scatter of single stars: the error of the mean is √N times smaller.")])
answer("ra", "Центр скопления, α", "Cluster center, α", "°", "cc.ra.deg", tol=0.15, accept=[("cc.ra.deg / 15", 0.01)], astropy="deg")
answer("dec", "Центр скопления, δ", "Cluster center, δ", "°", "cc.dec.deg", tol=0.12, astropy="deg")
answer("radius", "Радиус скопления (радиус ядра или радиус по профилю плотности)",
       "Cluster radius (core radius or radius from the density profile)", "угл. мин|arcmin", "rcore", rel=0.25,
       accept=[("np.median(r[mem])", 6), (60, 30)])
choice("bright", "Концентрируются ли яркие звёзды к центру", "Whether bright stars concentrate toward the center", [
    ("yes", "да, различие намного больше ошибок", "yes, the difference is much larger than the errors"),
    ("no", "уверенно утверждать нельзя, различие сравнимо с ошибками",
     "it cannot be claimed with confidence, the difference is comparable to the errors"),
    ("faint", "концентрируются тусклые звёзды", "it is the faint stars that concentrate")], "no")

step("pm_plot", "Диаграмма собственных движений", "Proper motion diagram", ["pm"], plot="pm")
step("circle", "Отбор звёзд по собственному движению", "Selection of stars by proper motion", ["pm", "d", "ra", "dec"],
     array="df['pmRA'][sel]", any_length=True, code=r"hypot\([^\n]*pm|pm\w*[^\n]*[<>]")
step("plx", "Средний параллакс скопления", "Mean parallax of the cluster", ["d", "ed"], values=["p.mean()"], rel=0.02)
step("sem", "Погрешность среднего: деление на √N", "Error of the mean: division by √N", ["ed"], values=["ep"], rel=0.3,
     code=r"/\s*(np\.|math\.)?sqrt\(|\bsem\(|\*\*\s*0?\.5")
step("members", "Отбор членов скопления по параллаксу или расстоянию", "Selection of cluster members by parallax or distance",
     ["ra", "dec", "radius", "bright"], array="df['Plx'][mem]", any_length=True, code=r"sigma_clip")
step("dist", "Угловые расстояния звёзд от центра", "Angular distances of the stars from the center", ["radius", "bright"],
     array="r[mem]", any_length=True, code=r"separation\(|cos\(")
step("profile", "Плотность звёзд в кольцах: деление на площадь", "Star density in rings: division by the area", ["radius", "bright"],
     plot="profile", array="area", code=r"pi\s*\*\s*\(")
step("halves", "Деление на две группы по медиане блеска", "Split into two groups at the median magnitude", ["bright"],
     value="Gm", rel=0.02, code=r"argsort|sort_values")

# Without data: the engine thins clouds over 20000 points, so single points are not found.
plot("pm", "Диаграмма собственных движений", "Proper motion diagram", ["points", "image"],
     x=("df['pmRA']", "μ_α·cos δ, мс дуги/год|μ_α·cos δ, mas/yr", ["μ", "pmra", "pm", "собственн", "proper"]),
     y=("df['pmDE']", "μ_δ, мс дуги/год|μ_δ, mas/yr", ["μ", "pmde", "pmdec", "pm", "собственн", "proper"]), required=True)
# Without data: either parallaxes or distances can be used.
plot("distance", "Распределение по параллаксу или расстоянию", "Distribution of parallax or distance", ["hist"],
     x=(None, "параллакс или расстояние|parallax or distance",
        ["ϖ", "π", "plx", "параллакс", "parallax", "расстоян", "distance", "d", "r", "пк", "pc"]),
     y=(None, "число звёзд|number of stars", N), required=True)
# Without data: raw α, δ and offsets from the center differ by a shift, which the engine does not try.
plot("sky", "Карта неба", "Sky map", ["points"],
     x=(None, "α, ° или смещение по α|α, °, or offset in α", ["α", "ra", "ra_icrs", "прямое восх", "right asc", "ξ", "x", "восток", "east", "Δα"]),
     y=(None, "δ, ° или смещение по δ|δ, °, or offset in δ", ["δ", "de", "dec", "de_icrs", "склонен", "declination", "η", "y", "север", "north", "Δδ"]),
     required=True)
plot("profile", "Профиль плотности скопления", "Density profile of the cluster", ["points", "line", "hist"],
     x=("rc", "расстояние от центра r, угл. мин|distance from the center r, arcmin", R),
     y=("king(rc, *popt)", "плотность Σ, звёзд/кв. мин|density Σ, stars/arcmin²", SIGMA),
     log=(False, True), tol=0.15, required=True, any_order=False)
plot("halves", "Профили яркой и тусклой групп", "Profiles of the bright and faint groups", ["points", "line", "hist"],
     x=("rc", "расстояние от центра r, угл. мин|distance from the center r, arcmin", R),
     y=("king(rc, *popt) / 2", "плотность Σ, звёзд/кв. мин|density Σ, stars/arcmin²", SIGMA),
     log=(False, True), tol=0.12, required=True, any_order=False)
