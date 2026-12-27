def ngc(*numbers):
    return [[f"NGC {n}", str(n), *extra] for n, *extra in numbers]


BH = ["BH 229", "HP 1", "229"]

answer("r", "c) Коэффициент корреляции двух оценок расстояния",
       "c) Correlation coefficient of the two distance estimates", "", "np.corrcoef(df['DH'], df['DT'])[0, 1]", tol=0.004)
choice("dep", "d) Зависимость лучевой скорости от галактической долготы",
       "d) Dependence of radial velocity on galactic longitude", options=[
           ("none", "нет", "none"),
           ("linear", "есть, скорость линейно растёт с долготой", "present, velocity grows linearly with longitude"),
           ("plus", "есть, синусоида с максимумом около l = 90°", "present, a sine curve with its maximum near l = 90°"),
           ("minus", "есть, синусоида с минимумом около l = 90°", "present, a sine curve with its minimum near l = 90°"),
       ], right="minus")
names("bar", "e) Скопления внутри бара", "e) Clusters inside the bar", [BH])
choice("scale", "e) Меняется ли этот список при другой оценке расстояний",
       "e) Does this list change with the other distance estimate", options=[
           ("yes", "да", "yes"), ("no", "нет", "no")], right="no", weight=0.5)
# 6441 and 6838 lie on the very border of the thick disk and may be listed too
names("thick", "f) Скопления внутри толстого диска", "f) Clusters inside the thick disk",
      [BH, *ngc((6273, "M19"), (6293,), (6304,), (6316,), (6380,), (6388,), (6569,), (6656, "M22"),
                (6441,), (6838, "M71"))], enough=9)
names("thin", "g) Скопления внутри тонкого диска", "g) Clusters inside the thin disk",
      [BH, *ngc((6304,), (6656, "M22"), (6838, "M71"))])

step("corr", "Коэффициент корреляции", "Correlation coefficient", ["r"],
     code=r"corrcoef|pearsonr|linregress|\.corr\(|\bcov\(")
step("gal", "Галактические координаты", "Galactic coordinates", ["dep", "bar", "scale", "thick", "thin"], array="b")
step("vl", "График лучевой скорости от долготы", "Plot of radial velocity against longitude", ["dep"], plot="vl")
step("sun", "Амплитуда синусоиды V sin l", "Amplitude of the sine curve V sin l", ["dep"],
     values=["V", "-V", "np.linalg.lstsq(np.c_[np.ones(len(l)), np.sin(l)], df['rv'], rcond=None)[0][1]",
             "-np.linalg.lstsq(np.c_[np.ones(len(l)), np.sin(l)], df['rv'], rcond=None)[0][1]"], rel=0.03)
step("xyz", "Высота Z над плоскостью Галактики", "Height Z above the Galactic plane", ["bar", "scale", "thick", "thin"],
     array="Z")
step("q", "Координаты в осях бара и уравнение эллипсоида", "Coordinates along the bar axes and the ellipsoid equation",
     ["bar", "scale"], array="xp", code=r"3\.14.*\n?.*1\.18.*\n?.*0?\.81")
step("R", "Расстояние R от оси Галактики", "Distance R from the Galactic axis", ["thick", "thin"], array="R", plot="ZR")
step("border", "Граница диска: |Z|/h₀ + R/r₀ ≤ 3", "Border of the disk: |Z|/h₀ + R/r₀ ≤ 3", ["thick", "thin"],
     array="np.abs(Z) / 0.8 + R / 2.6", code=r"abs\(.*/.*\+.*/|exp\(\s*-\s*3")

plot("XY", "a) Карта скоплений в плоскости Галактики", "a) Map of the clusters in the Galactic plane", ["points"],
     x=("X", "X, кпк|X, kpc", ["x"]), y=("Y", "Y, кпк|Y, kpc", ["y"]), required=True)
plot("ZR", "b) Высота Z от расстояния R", "b) Height Z against distance R", ["points"],
     x=("R", "R, кпк|R, kpc", ["r", "расстоян", "distance", "радиус", "radius", "ρ"]),
     y=("Z", "Z, кпк|Z, kpc", ["z", "высот", "отклонен", "height"]), required=True)
# longitude may run from 0 to 360 or from -180 to 180
plot("vl", "d) Лучевая скорость от галактической долготы", "d) Radial velocity against galactic longitude", ["points"],
     x=(None, "долгота l, °|longitude l, °", ["l", "sin l", "долгот", "longitude", "gal_l", "lon"]),
     y=(None, "лучевая скорость, км/с|radial velocity, km/s",
        ["v", "vr", "V_r", "rv", "лучев", "скорост", "radial", "velocity", "км/с", "km/s"]))
