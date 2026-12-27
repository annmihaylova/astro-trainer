answer("m", "Параметр m в точке с наименьшей S² на сетке", "Parameter m at the grid point with the smallest S²", "",
       "m_best", tol=0.002)
answer("Om", "Параметр Ωm в точке с наименьшей S² на сетке", "Parameter Ωm at the grid point with the smallest S²", "",
       "Om_best", tol=0.005, accept=[(0.40, 0.002)])   # 0.40: without the weights
choice("global", "Можно ли считать найденную точку глобальным минимумом S²",
       "Is this point the global minimum of S²", [
    ("yes", "да, на карте один чёткий минимум внутри области", "yes, the map has one clear minimum inside the region"),
    ("edge", "нет, точка лежит на краю области, а S² за краем ещё меньше",
     "no, the point is at the edge of the region, and S² is even smaller beyond it"),
    ("two", "нет, на карте два одинаковых отдельных минимума", "no, the map has two equal separate minima")], "edge")
answer("simple", "S² простой зависимости T = T₀(1 + z)", "S² of the simple relation T = T₀(1 + z)", "",
       "S2_simple", tol=0.15, accept=[("np.sum((T - T0 * (1 + z)) ** 2)", 0.15)],
       mistakes=[("S2_simple / len(z)", "Похоже на S², делённую на число точек. Нужна сама сумма.",
                  "This looks like S² divided by the number of points. The sum itself is needed."),
                 ("grid.min()", "Это S² модели Gelo в найденной точке, а нужна простая зависимость.",
                  "This is S² of the Gelo model at the point found, but the simple relation is needed.")])

step("map", "Тепловая карта S² на плоскости (m, Ωm)", "Heat map of S² on the (m, Ωm) plane", ["m", "Om", "global"], plot="map")
step("min", "Наименьшее значение S² на сетке", "The smallest S² on the grid", ["m", "Om", "global"],
     values=["grid.min()", "21.794"], rel=0.001)
step("theory", "Значения T₀(1 + z) для каждой точки", "Values of T₀(1 + z) for each point", ["simple"],
     array="T0 * (1 + z)", code=r"\(\s*(1\s*\+\s*z\w*|z\w*\s*\+\s*1)\s*\)")
step("Tz", "График T(z) с теоретическими кривыми", "Plot of T(z) with the theoretical curves", ["simple"], plot="Tz")

plot("map", "Тепловая карта S²", "Heat map of S²", ["image"],
     x=(None, "m", ["m"]), y=(None, "Ωm", ["Ω", "Om", "omegam"]), required=True)
plot("Tz", "Данные T(z)", "Data T(z)", ["points"],
     x=("z", "красное смещение z|redshift z", ["z", "1 + z", "красн", "redshift"]),
     y=("T", "температура T, K|temperature T, K", ["t", "температур", "temperature"]), required=True)
plot("curves", "Теоретические кривые T(z)", "Theoretical curves T(z)", ["line"],
     x=("zz", "красное смещение z|redshift z", ["z", "1 + z", "красн", "redshift"]),
     y=("T0 * (1 + zz)", "температура T, K|temperature T, K", ["t", "температур", "temperature"]), required=True)
