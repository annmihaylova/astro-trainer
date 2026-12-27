answer("E", "b) Полная энергия системы", "b) Total energy of the system", "Дж|J", "E[0]", astropy="J",
       mistakes=[("(kin[0] + 2 * pot[0]) * E_unit",
                  "Похоже, что потенциальная энергия каждой пары учтена дважды.",
                  "It looks like the potential energy of each pair is counted twice.")])
answer("L", "b) Полный момент импульса системы", "b) Total angular momentum of the system", "кг·м²/с|kg·m²/s", 0,
       tol="0.02 * np.max(np.abs(Li))", astropy="kg m2 / s",
       mistakes=[(f"{sign} * Li[0, 0]", "Похоже на момент импульса одного тела: нужна сумма по трём телам.",
                  "This looks like the angular momentum of one body: the sum over three bodies is needed.")
                 for sign in ("1", "-1")])
choice("keep", "b) Поведение энергии и момента импульса за 10 лет",
       "b) Behavior of energy and angular momentum over 10 years", options=[
           ("both", "обе величины постоянны в пределах ошибки счёта", "both are constant within the numerical error"),
           ("energy", "энергия постоянна, момент импульса растёт",
            "energy is constant, angular momentum grows"),
           ("wave", "обе величины заметно колеблются с периодом обращения",
            "both change noticeably with the orbital period"),
           ("loss", "энергия постепенно убывает, момент импульса постоянен",
            "energy slowly decreases, angular momentum is constant"),
       ], right="both", weight=0.5)
# what counts as an essential change is up to the student
answer("eps", "c) Наименьшее изменение |Δv_y/v_y|, при котором характер движения меняется",
       "c) Smallest change |Δv_y/v_y| that changes the character of the motion", "%",
       "broken[broken > 0].min() * 100", tol=1.5,
       accept=[("-broken[broken < 0].max() * 100", 1.5), ("-broken[broken > 0].min() * 100", 1.5),
               ("broken[broken < 0].max() * 100", 1.5)])

step("units", "Орбитальная скорость Земли в СИ", "Earth's orbital speed in SI units", ["E", "L"],
     values=["vE.value", "vE.value / 1e3"], rel=0.01)
step("path", "Траектории трёх тел на 10 лет", "Paths of the three bodies over 10 years", ["E", "L", "keep", "eps"],
     plot="path", array="r[0, 0]", any_length=True)
step("parts", "Кинетическая и потенциальная энергия", "Kinetic and potential energy", ["E", "keep"],
     values=["kin[0]", "kin[0] * E_unit", "pot[0]", "pot[0] * E_unit", "E[0] / E_unit", "E[0]"], rel=0.01,
     array="kin", any_length=True)
step("Et", "График энергии от времени", "Plot of energy against time", ["keep"], plot="E")
step("one", "Момент импульса отдельных тел", "Angular momentum of single bodies", ["L", "keep"],
     values=["Li[0, 0]", "Li[0, 0] / L_unit"], rel=0.01,
     array="Li[0]", any_length=True, code=r"cross\(")
step("scan", "Расчёт для ряда значений v_y", "Runs for a set of v_y values", ["eps"], plot="scan",
     code=r"(?i)for .*(eps|vy|v_y|delta|dv|factor|percent|pct|scale)|1 \+ (eps|d|k|p)")

plot("path", "a) Траектории тел", "a) Paths of the bodies", ["line", "points"],
     x=("r[0, 0]", "x, а. е.|x, au", ["x"]), y=("r[0, 1]", "y, а. е.|y, au", ["y"]), required=True)
# only numerical noise is seen on these two, so they are recognised by their axes
plot("E", "b) Энергия от времени", "b) Energy against time", ["line", "points"],
     x=(None, "время, годы|time, yr", ["t", "время", "time", "год", "лет", "year", "yr"]),
     y=(None, "энергия, Дж|energy, J", ["e", "энерг", "energy", "W", "E_tot", "дж"]), required=True)
plot("L", "b) Момент импульса от времени", "b) Angular momentum against time", ["line", "points"],
     x=(None, "время, годы|time, yr", ["t", "время", "time", "год", "лет", "year", "yr"]),
     y=(None, "момент импульса, кг·м²/с|angular momentum, kg·m²/s",
        ["l", "момент", "angular", "momentum", "L_z", "M", "кг"]), required=True)
plot("scan", "c) Время до тесного сближения от Δv_y/v_y", "c) Time to a close approach against Δv_y/v_y",
     ["points", "line"],
     x=("eps_grid * 100", "Δv_y/v_y, %", ["ε", "Δv", "v_y", "v", "изменен", "change", "%"]),
     y=("t_close", "время до сближения, годы|time to the approach, yr", ["t", "время", "time", "год", "year"]), tol=0.05)
