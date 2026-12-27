# The server with the setup is down: the numbers are those of the simulation in the solution.
answer("L", "Оптическое расстояние от источника до экрана", "Optical distance from the source to the screen", "мм|mm", "L",
       astropy="mm", accept=[760],
       mistakes=[("L - d3", "Похоже на расстояние от источника до линзы. Нужно прибавить 130 мм от линзы до экрана.",
                  "This looks like the distance from the source to the lens. Add 130 mm from the lens to the screen."),
                 ("L - d3 - d2", "Похоже на расстояние от источника до призмы.",
                  "This looks like the distance from the source to the prism.")])
answer("d2", "Расстояние между призмой и линзой", "Distance between the prism and the lens", "мм|mm", "d2", astropy="mm", accept=[180])
answer("h", "Размер призмы", "Size of the prism", "мм|mm", "h", astropy="mm", accept=[15])

step("delta", "Отклонение луча тонкой призмой (n − 1)φ", "Deviation by the thin prism (n − 1)φ", ["d2"],
     values=["delta", "np.degrees(delta)"], rel=0.005)
step("noise", "Шум ответа по повторным запросам", "Noise of the response from repeated queries", ["L", "d2", "h"],
     code=r"\bstd\(|\bvar\(")
step("k", "Коэффициент при y: 1 − d₃/F", "Coefficient of y: 1 − d₃/F", ["L", "d2"], value="k", rel=0.02,
     code=r"1\s*-\s*\w+\s*/\s*[fF]\b")
step("B", "Зависимость y′ от угла θ", "Dependence of y′ on the angle θ", ["L"], values=["B", "np.radians(B)"], rel=0.03,
     plot="angle")
step("C", "Сдвиг лучей, прошедших через призму", "Shift of the rays that passed through the prism", ["d2"],
     values=["C", "-C"], rel=0.02)
step("edges", "Высоты краёв призмы", "Heights of the prism edges", ["h"], value="edges[0]", rel=0.02,
     code=r"while\b[^\n]*:[\s\S]{0,300}/\s*2")

plot("angle", "Положение луча на экране от угла", "Position of the ray on the screen against the angle", ["points", "line"],
     x=(None, "угол θ|angle θ", ["θ", "угол", "angle"]),
     y=(None, "высота на экране y′, мм|height on the screen y′, mm", ["y", "высот", "height", "полож", "position"]))
