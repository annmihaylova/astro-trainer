answer("acc", "Центростремительное ускорение a", "Centripetal acceleration a", "м/с²|m/s²", "acc.value", astropy="m/s2",
       accept=["acc.value * 100"], mistakes=[("acc.value * 1000", "Проверьте перевод км/с и кпк.", "Check the conversion of km/s and kpc.")])
answer("M", "Масса Галактики внутри орбиты Солнца", "Mass of the Galaxy inside the Sun's orbit", "M☉",
       "(M / M_sun).decompose().value", astropy="solMass", accept=["M.value", "M.value * 1000"],
       formula=("a * (8 * 3.0857e19) ** 2 / 6.674e-11 / 1.989e30", {"a": "acc.value"}))
answer("dt", "Теоретическая амплитуда дрейфа", "Theoretical drift amplitude", "мкс дуги/год|μas/yr", "d_theory.value",
       astropy="uas/yr", accept=["d_theory.value / 1000"],
       formula=("a / 2.998e8 * 206265e6 * 3.156e7", {"a": "acc.value"}))
answer("d1", "Коэффициент d₁", "Coefficient d₁", "мкс дуги/год|μas/yr", "d1", tol=0.25,
       accept=[(-1.16, 0.2), ("d1 / 1000", 0.00025)])
answer("d2", "Коэффициент d₂", "Coefficient d₂", "мкс дуги/год|μas/yr", "d2", tol=0.3, accept=[("d2 / 1000", 0.0003)])
answer("d3", "Коэффициент d₃", "Coefficient d₃", "мкс дуги/год|μas/yr", "d3", tol=0.3,
       accept=[(-3.16, 0.15), ("d3 / 1000", 0.0003)],
       mistakes=[("-d3", "Проверьте знак в уравнении для склонения.", "Check the sign in the equation for declination.")])
answer("d", "Амплитуда дрейфа по данным", "Drift amplitude from the data", "мкс дуги/год|μas/yr", "D", rel=0.05,
       accept=[(6.27, 0.25), ("D / 1000", 0.0003)],
       formula=("sqrt(d1 ** 2 + d2 ** 2 + d3 ** 2)", {"d1": "d1", "d2": "d2", "d3": "d3"}))
answer("ra", "Центр Галактики, α₀", "Galactic center, α₀", "°", "a0", tol=4, astropy="deg",
       accept=[(257.6, 4), ("a0 - 360", 4), ("a0 / 15", 0.27)],
       formula=("degrees(atan2(d2, d1)) % 360", {"d1": "d1", "d2": "d2"}),
       mistakes=[("a0 - 180", "Ошибка в четверти угла: арктангенс d₂/d₁ не различает направления, нужен arctan2.",
                  "Wrong quadrant: the arctangent of d₂/d₁ does not tell the directions apart, use arctan2.")])
answer("dec", "Центр Галактики, δ₀", "Galactic center, δ₀", "°", "d0", tol=4, astropy="deg",
       formula=("degrees(asin(d3 / d))", {"d3": "d3", "d": "D"}))
numbers("err", "Погрешности α₀; δ₀", "Errors of α₀; δ₀", "°", ["ea0", "ed0"], tol=1.8, accept=[["ea0 / chi2 ** 0.5", "ed0 / chi2 ** 0.5"], [12.6, 10.5]],
        weight=0.5)
choice("compare", "Согласуется ли амплитуда с теоретической", "Does the amplitude agree with the theoretical one", [
    ("yes", "да, расхождение меньше 2σ", "yes, the difference is below 2σ"),
    ("more", "нет, амплитуда по данным больше на много σ", "no, the amplitude from the data is larger by many σ"),
    ("less", "нет, амплитуда по данным меньше на много σ", "no, the amplitude from the data is smaller by many σ")], "yes")

step("units", "Скорость и радиус в единицах СИ или в astropy", "Velocity and radius in SI units or in astropy", ["acc", "M"],
     values=["8 * 3.0857e19", "8 * 3.0857e17", "8 * 3.0857e21"], rel=0.005, code=r"units|constants")
step("formula", "Формула a = V²/R", "Formula a = V²/R", ["acc", "M"], values=["acc.value", "acc.value * 100"], rel=0.05,
     code=r"\*\*\s*2\s*/\s*[Rr]")
step("theory", "Отношение a/c", "Ratio a/c", ["dt", "compare"], values=["acc.value / 2.998e8", "d_theory.value", "d_theory.value / 1000"],
     rel=0.05)
step("matrix", "Коэффициенты уравнений при d₁, d₂, d₃", "Coefficients of the equations for d₁, d₂, d₃", ["d1", "d2", "d3"],
     array="A[len(df):, 0]", code=r"-\s*(np\.)?cos\(\w+\)\s*\*\s*(np\.)?sin\(")
step("weights", "Взвешенный МНК или отбор источников с малыми ошибками", "Weighted least squares or selection of sources with small errors",
     ["d1", "d2", "d3", "d", "ra", "dec"], values=[456, 228], rel=0,
     code=r"sigma\s*=|weights|/\s*s\b|/\s*(df\.|df\[.)?(dmu|err|sig|σ)|\*\*\s*-2|WLS")
step("d", "Коэффициенты разложения", "Expansion coefficients", ["d", "ra", "dec", "err", "compare"],
     values=["d2", "d2 / 1000", "D", "D / 1000"], rel=0.05)
step("cov", "Погрешности коэффициентов", "Errors of the coefficients", ["err", "compare"], values=["ed[0]", "ed[1]", "ed[2]", "eD"],
     rel=0.03, code=r"\bdiag\(|bse|bootstrap|diagonal\(")

plot("field", "Поле собственных движений и центр Галактики", "Proper motion field and the Galactic center", ["points", "line", "image"],
     x=(None, "прямое восхождение α, °|right ascension α, °", ["α", "ra", "прямое восх", "right asc"]),
     y=(None, "склонение δ, °|declination δ, °", ["δ", "dec", "de", "склонен", "declination"]), required=True, any_order=False)
