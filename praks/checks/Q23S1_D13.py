answer("R", "Радиус исследуемой области", "Radius of the region", "Мпк|Mpc", "R", astropy="Mpc",
       mistakes=[("(10 ** (0.2 * df['mu'] + 1)).max() / 1e6",
                  "Не учтено поглощение: истинный модуль расстояния равен μ − A.",
                  "Extinction is not included: the true distance modulus is μ − A.")])
answer("V", "Объём исследуемой области", "Volume of the region", "Мпк³|Mpc³", "4 / 3 * np.pi * R**3", rel=0.08,
       astropy="Mpc3", formula=("4 / 3 * pi * R ** 3", {"R": "R"}),
       mistakes=[("4 / 3 * np.pi * (10 ** (0.2 * df['mu'] + 1)).max() ** 3 / 1e18",
                  "Не учтено поглощение: истинный модуль расстояния равен μ − A.",
                  "Extinction is not included: the true distance modulus is μ − A.")])
# np.cos of degrees gives a Hubble constant that looks right
turns = ["np.cos(df['l'] - 93) * np.cos(df['b'] + 4)",
         "np.cos(180 - abs(180 - abs(df['l'] - 93))) * np.cos(df['b'] + 4)"]
slip = [(f"((df['Vh'] {sign} 316 * {turn}) * {D}).sum() / ({D} ** 2).sum()", 0.2)
        for turn in turns for sign in "+-" for D in ("D", "(10 ** (0.2 * df['mu'] + 1) / 1e6)")]
answer("H", "Постоянная Хаббла", "Hubble constant", "км/с/Мпк|km/s/Mpc", "H", tol=9, astropy="km / (s Mpc)",
       mistakes=[*((value, "Похоже, что косинус взят от градусов: np.cos нужны радианы.",
                    "It looks like the cosine is taken of degrees: np.cos needs radians.") for value in slip),
                 (90.7, "Похоже, что в расстояниях не учтено поглощение: истинный модуль равен μ − A.",
                  "It looks like extinction is not included in the distances: the true modulus is μ − A.")])
answer("dH", "Ошибка постоянной Хаббла", "Error of the Hubble constant", "км/с/Мпк|km/s/Mpc", "dH", tol=1.3,
       astropy="km / (s Mpc)", weight=0.5)

step("D", "Расстояния до групп с учётом поглощения", "Distances to the groups corrected for extinction", ["R", "V", "H"],
     array="D")
step("far", "Самая далёкая группа", "The farthest group", ["R"], values=["D.max()"], rel=0.02, code=r"max\(|sort")
step("cube", "Объём шара", "Volume of a sphere", ["V"], value="4 / 3 * np.pi * R**3", rel=0.02,
     code=r"4\s*/\s*3\s*\*\s*(np\.|math\.)?pi|(np\.|math\.)?pi\s*\*\s*4\s*/\s*3")
step("VLG", "Скорости относительно Местной группы", "Velocities relative to the Local Group", ["H", "dH"], array="V")
step("hubble", "График скорость — расстояние", "Velocity–distance plot", ["H", "dH"], plot="hubble")
step("fit", "Подгонка прямой V = HD", "Fit of the line V = HD", ["H", "dH"], value="H", rel=0.015,
     code=r"curve_fit|polyfit|linregress|lstsq|leastsq|least_squares")

plot("hubble", "Скорость групп от расстояния", "Velocity of the groups against distance", ["points"],
     x=("D", "расстояние D, Мпк|distance D, Mpc", ["d", "r", "расст", "dist"]),
     y=("V", "скорость V, км/с|velocity V, km/s", ["v", "скорост", "veloc", "vlg"]))
