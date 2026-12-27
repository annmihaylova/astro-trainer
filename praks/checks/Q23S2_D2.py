answer("lon", "Долгота места съёмки (восточная положительна)", "Longitude of the site (east is positive)", "°", "lon", tol=2,
       astropy="deg",
       mistakes=[("np.degrees(s0)", "Это местное звёздное время в градусах. Из него нужно вычесть гринвичское.",
                  "This is the local sidereal time in degrees. Subtract the Greenwich sidereal time from it.")])
choice("lat", "Широта места съёмки", "Latitude of the site", [
    ("n38", "около 38° с. ш.", "about 38° N"),
    ("n56", "около 56° с. ш.", "about 56° N"),
    ("north", "по снимку найти нельзя, ясно только, что полушарие северное",
     "cannot be found from the photo, only that it is the northern hemisphere"),
    ("s35", "около 35° ю. ш.", "about 35° S"),
    ("no", "по снимку найти нельзя, даже полушарие", "cannot be found from the photo, not even the hemisphere")], "north")
answer("dt", "Время выдержки", "Exposure time", "мин|min", "dt", tol=3, astropy="min",
       formula=("angle / 15.041 * 60", {"angle": "np.degrees(delta)"}))

step("turn", "Угол поворота неба за выдержку", "Rotation angle of the sky during the exposure", ["dt"],
     values=["np.degrees(delta)", "np.degrees(delta) / 15.041"], rel=0.04)
step("rate", "Небо поворачивается на 15° в час", "The sky turns by 15° per hour", ["dt"],
     values=[15.041, 0.25068, 360.98565], rel=0.0002, code=r"/\s*15(\.\d+)?\b|\*\s*4\b|23\.93|1436|86164")
step("s0", "Местное звёздное время начала выдержки", "Local sidereal time at the start", ["lon"],
     values=["np.degrees(s0)", "np.degrees(s0) / 15", "s0"], rel=0.015)
step("gmst", "Гринвичское звёздное время в 20:20 UT", "Greenwich sidereal time at 20:20 UT", ["lon"],
     values=["gmst", "gmst / 15", "np.radians(gmst)"], rel=0.006)
step("d0", "Геометрия снимка: масштаб или склонение центра кадра", "Geometry of the photo: scale or declination of the frame center",
     ["lat", "lon"], values=["f", "f * np.pi / 180", "np.degrees(1 / f)", "d0"], rel=0.03)
