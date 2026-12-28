# degrees with three decimals or hours; 214 is the same value rounded to three digits
answer("ra", "Прямое восхождение барицентра", "Right ascension of the barycenter", "°", "ra_c", tol=0.006,
       accept=[("ra_c / 15", 0.0005), (214, 0.001)], astropy="deg")
answer("dec", "Склонение барицентра", "Declination of the barycenter", "°", "dec_c", tol=0.006, astropy="deg",
       mistakes=[("dec.mean()", "Похоже на среднее без весов по массе.", "This looks like a mean without mass weights.")])
# H0 from 67 to 74 or a cosmological model
answer("Zc", "Расстояние Z_c до барицентра", "Distance Z_c to the barycenter", "Мпк|Mpc", "Zc", accept=["Zc * 68 / 73"], astropy="Mpc")
answer("s_vr", "Среднеквадратичное отклонение лучевых скоростей", "Standard deviation of radial velocities", "км/с|km/s", "s_vr",
       accept=["s_vr / (1 + z.mean())"], astropy="km/s",
       mistakes=[("Z.std() * 100", "Похоже на H₀ = 100 км/с/Мпк.", "This looks like H₀ = 100 km/s/Mpc.")])
# one axis, the sky plane or three axes
answer("r", "Среднеквадратичный радиус скопления", "Root-mean-square radius of the cluster", "Мпк|Mpc", "r", rel=0.08,
       accept=["r * 2 ** 0.5", "r * 3 ** 0.5"], astropy="Mpc")
answer("v_g", "Среднеквадратичная скорость v_g", "Root-mean-square velocity v_g", "км/с|km/s", "v_g", rel=0.1,
       accept=["v_g / (1 + z.mean())"], astropy="km/s",
       mistakes=[("v_g / 3 ** 0.5", "Это скорость вдоль одной оси. Для трёх осей нужен множитель √3.",
                  "This is the velocity along one axis. Three axes need the factor √3."),
                 ("s_vr", "Это разброс лучевых скоростей. В нём есть вклад расширения, и это только одна ось из трёх.",
                  "This is the spread of radial velocities. It includes the expansion and covers one axis of three.")])
answer("Re", "Характерный радиус скопления R_e", "Characteristic radius R_e of the cluster", "Мпк|Mpc", "Re", rel=0.2, astropy="Mpc")
choice("dn", "Что показывают распределения Dn4000", "What the Dn4000 distributions show",
       [("young", "чем массивнее галактика, тем моложе её звёзды", "more massive galaxies have younger stars"),
        ("none", "возраст звёзд не связан с массой галактики", "the age of the stars is not related to the galaxy mass"),
        ("old", "чем массивнее галактика, тем старше её звёзды", "more massive galaxies have older stars")], "old")

step("mass", "Массы галактик из logMgal", "Galaxy masses from logMgal", ["ra", "dec", "Re"], array="M")
step("mean", "Среднее с весами по массе", "Mean weighted by mass", ["ra", "dec", "Zc"], code=r"average\(|weights|sum\(.*\*|\*.*sum\(|dot\(|@")
step("hubble", "Расстояния по красным смещениям", "Distances from redshifts", ["Zc", "v_g"], array="Z",
     code=r"(?i)/\s*\(?h_?0?\b|/\s*\(?hubble|cosmology|comoving")
step("std", "Разброс красных смещений или лучевых скоростей", "Spread of redshifts or radial velocities", ["s_vr", "v_g"],
     values=["z.std()", "s_vr"], code=r"std\(|var\(")
step("xy", "Координаты X и Y относительно барицентра", "X and Y coordinates relative to the barycenter", ["r", "v_g", "Re"], array="X")
step("sxy", "Разброс X и Y", "Spread of X and Y", ["r", "v_g"], values=["r", "X.std()", "Y.std()", "X.var()", "Y.var()"], rel=0.04)
step("sigma", "Локальная плотность logΣ галактик", "Local density logΣ of the galaxies", ["Re"], array="logS", plot="profile")
step("groups", "Dn4000 массивных галактик отдельно", "Dn4000 of massive galaxies separately", ["dn"], array="dn[has & (lm > 10.5)]")
step("kde", "Кривые плотности Dn4000", "Density curves of Dn4000", ["dn"], plot="kde")

plot("sky", "Галактики на небе", "Galaxies in the sky", ["points"],
     x=("ra", "прямое восхождение α, °|right ascension α, °", ["α", "ra", "raj2000", "прямое восх", "right asc"]),
     y=("dec", "склонение δ, °|declination δ, °", ["δ", "dec", "dej2000", "de", "склонен"]), required=True)
# Z depends on H0 much more than the cluster size does, so only the labels are compared
plot("xz", "Галактики в плоскости (X, Z)", "Galaxies in the (X, Z) plane", ["points"],
     x=(None, "X, Мпк|X, Mpc", ["x"]), y=(None, "Z, Мпк|Z, Mpc", ["z"]), required=True)
plot("yz", "Галактики в плоскости (Y, Z)", "Galaxies in the (Y, Z) plane", ["points"],
     x=(None, "Y, Мпк|Y, Mpc", ["y"]), y=(None, "Z, Мпк|Z, Mpc", ["z"]), required=True)
# H0 moves both axes, and the cloud is dense: numbers are compared in the step "sigma"
plot("profile", "Плотность logΣ от расстояния до барицентра", "Density logΣ against the distance to the barycenter", ["points", "line"],
     x=(None, "R, Мпк|R, Mpc", ["r", "расстоян", "distance", "радиус", "radius"]),
     y=(None, "logΣ", ["σ", "Σ", "\\Sigma", "log", "lg", "плотн", "density"]), required=True)
# each curve may be normalized to one or to its share of galaxies
plot("kde", "Распределения Dn4000 для трёх диапазонов масс", "Dn4000 distributions for three mass ranges", ["line", "hist"],
     x=(None, "Dn4000", ["dn4000", "dn", "d_n", "d", "d4000", "4000"]),
     y=(None, "плотность распределения|probability density", ["плотн", "density", "kde", "pdf", "p", "f", "n", "вероятн", "доля", "probability"]),
     required=True)
