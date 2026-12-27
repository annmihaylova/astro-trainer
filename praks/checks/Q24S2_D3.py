answer("xE", "1. Расстояние от аппарата до Земли", "1. Distance from the spacecraft to the Earth", "км|km", "x_E",
       rel=0.1, astropy="km")
answer("xM", "1. Расстояние от аппарата до Луны", "1. Distance from the spacecraft to the Moon", "км|km", "x_E / eta",
       rel=0.12, astropy="km", formula=("xE / 25.8", {"xE": "x_E"}),
       mistakes=[("x_E / q", "Похоже, что взято только отношение видимых размеров: Земля в 3.7 раза больше Луны.",
                  "It looks like only the ratio of apparent sizes was used: the Earth is 3.7 times larger than the Moon.")])
answer("dt", "2. Время до ближайшего новолуния", "2. Time to the next new moon", "сут|d", "dt", tol=1.5, astropy="d",
       mistakes=[(("29.5 * gam / 360", 0.5), "Похоже на время, прошедшее после предыдущего новолуния.",
                  "This looks like the time since the previous new moon."),
                 (("29.5 * (180 - gam) / 360", 0.5), "Похоже на время до полнолуния.",
                  "This looks like the time to the full moon.")])

step("sizes", "Отношение видимых диаметров Луны и Земли", "Ratio of the apparent diameters of the Moon and the Earth",
     ["xE", "xM"], values=["q", "1 / q"], rel=0.05)
step("eta", "Отношение расстояний до Земли и до Луны", "Ratio of the distances to the Earth and to the Moon", ["xM"],
     values=["eta", "1 / eta"], rel=0.06)
step("radii", "Настоящие размеры Земли и Луны", "True sizes of the Earth and the Moon", ["xE", "xM"],
     values=["R_E", "R_M", "2 * R_E", "2 * R_M", "R_E * 1e3", "R_M * 1e3", "R_E / R_M"], rel=0.005)
step("phase", "Фаза Земли на снимке", "Phase of the Earth in the image", ["dt"], value="Ds / D", rel=0.04)
step("angle", "Фазовый угол Земли", "Phase angle of the Earth", ["dt"],
     values=["gam", "np.radians(gam)", "180 - gam", "360 - gam"], rel=0.05)
step("month", "Синодический месяц", "Synodic month", ["dt"], value=29.53, rel=0.003, code=r"\b29\.5")
