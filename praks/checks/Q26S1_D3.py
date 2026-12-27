numbers("peaks", "Длины волн двух максимумов, λ₁; λ₂", "Wavelengths of the two maxima, λ₁; λ₂", "Å", ["l1", "l2"],
        tol=0.7, any_order=True)
answer("fwzi", "Ширина на уровне континуума Δλ_FWZI", "Full width at zero intensity Δλ_FWZI", "Å", "fwzi", tol=4.5,
       mistakes=[("fwzi / 2", "Похоже на половину ширины: нужна полная ширина от края до края.",
                  "This looks like half the width: the full width from edge to edge is needed.")])
answer("vr", "Лучевая скорость объекта", "Radial velocity of the object", "км/с|km/s", "((l1 + l2) / 2 - lam0) / lam0 * c", tol=20)
choice("shape", "Откуда в профиле два максимума и широкие края", "Where the two maxima and the wide edges come from", [
    ("in", "максимумы дают внутренние кольца диска, края дают внешние",
     "the maxima come from the inner rings of the disk, the edges from the outer ones"),
    ("out", "максимумы дают внешние кольца диска, края дают внутренние",
     "the maxima come from the outer rings of the disk, the edges from the inner ones"),
    ("stars", "максимумы дают две звезды двойной системы", "the maxima come from the two stars of the binary"),
    ("wind", "максимумы дают расширяющаяся оболочка, края дают тепловое движение",
     "the maxima come from an expanding shell, the edges from thermal motion")], "out")
answer("ratio", "Отношение радиусов R_out/R_in", "Ratio of radii R_out/R_in", "", "(fwzi / (l2 - l1)) ** 2", rel=0.15,
       formula=("(fwzi / dl) ** 2", {"fwzi": "fwzi", "dl": "l2 - l1"}),
       mistakes=[("fwzi / (l2 - l1)", "Похоже на отношение скоростей: радиус зависит от скорости как v⁻².",
                  "This looks like the ratio of velocities: the radius goes as v⁻².")])
answer("M", "Масса центрального объекта", "Mass of the central object", "M☉", "(M / M_sun).decompose().value", rel=0.15,
       accept=["M.value"], astropy="solMass",
       formula=("(fwzi / 2 / 6562.8 * 2.998e10 / sin(radians(75))) ** 2 * 4.5e9 / 6.674e-8 / 1.989e33", {"fwzi": "fwzi"}),
       mistakes=[("(M / M_sun).decompose().value * (v_out / v_in) ** 2",
                  "Похоже, взята скорость по максимумам, а она относится к внешнему краю диска.",
                  "It seems the velocity from the maxima was used, but it belongs to the outer edge of the disk."),
                 ("(M / M_sun).decompose().value * 4",
                  "Похоже, взята полная ширина линии: скорости соответствует половина ширины.",
                  "It seems the full line width was used: the velocity corresponds to half of it.")])
choice("wd", "Может ли объект быть белым карликом", "Can the object be a white dwarf", [
    ("yes", "да, масса обычная для белого карлика", "yes, the mass is usual for a white dwarf"),
    ("heavy", "нет, масса больше предела Чандрасекара", "no, the mass is above the Chandrasekhar limit"),
    ("light", "нет, масса слишком мала", "no, the mass is too small")], "yes")

step("profile", "График профиля линии", "Plot of the line profile", ["peaks", "fwzi"], plot="profile")
step("maxima", "Поиск максимумов по данным", "Search for the maxima in the data", ["peaks", "vr"],
     values=["l1", "l2"], rel=0, tol=0.8, code=r"argmax|idxmax|find_peaks|curve_fit|polyfit")
step("edges", "Края линии", "Edges of the line", ["fwzi"], values=["lb", "lr"], tol=2.5)
step("center", "Длина волны центра линии", "Wavelength of the line center", ["vr"],
     values=["(l1 + l2) / 2", "(lb + lr) / 2", "(l1 + l2) / 2 - lam0"], rel=0, tol=0.06)
step("v_out", "Скорость внешнего края по максимумам", "Outer edge velocity from the maxima", ["shape", "ratio"],
     values=["v_out", "2 * v_out", "(l2 - l1) / 2", "l2 - l1"], rel=0.04)
step("v_in", "Скорость внутреннего края по ширине линии", "Inner edge velocity from the line width",
     ["shape", "ratio", "M", "wd"], values=["v_in", "2 * v_in", "v_in / np.sin(np.radians(75))", "fwzi / 2"], rel=0.07)
step("incl", "Учёт наклона диска: деление на sin 75°", "Disk inclination: division by sin 75°", ["M", "wd"],
     values=["v_in / np.sin(np.radians(75))", "v_in / np.sin(np.radians(75)) * 1e3", "v_in / np.sin(np.radians(75)) * 1e5"],
     rel=0.03, code=r"/\s*\(?\s*(np\.|math\.)?sin\(|sin\(\s*(np\.|math\.)?(radians|deg2rad)\(\s*75|sin\(\s*75\s*\*")

plot("profile", "Профиль линии", "Line profile", ["points", "line"],
     x=("lam", "длина волны λ, Å|wavelength λ, Å", ["λ", "lambda", "длина волны", "wavelength", "lam"]),
     y=("f", "поток относительно континуума|flux relative to the continuum",
        ["поток", "flux", "f", "интенсивност", "intensity", "i"]), required=True, any_order=False)
