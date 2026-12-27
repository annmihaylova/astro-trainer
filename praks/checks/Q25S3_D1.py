choice("A", "Матрица поворота из O′ в O (столбцы координат, r = A·r′)", "Rotation matrix from O′ to O (column vectors, r = A·r′)",
       [("1", "Rz(ω)·Rx(i)·Rz(Ω)", "Rz(ω)·Rx(i)·Rz(Ω)"), ("2", "Rz(−ω)·Rx(−i)·Rz(−Ω)", "Rz(−ω)·Rx(−i)·Rz(−Ω)"),
        ("3", "Rz(Ω)·Rx(i)·Rz(ω)", "Rz(Ω)·Rx(i)·Rz(ω)"), ("4", "Rx(i)·Rz(Ω + ω)", "Rx(i)·Rz(Ω + ω)")], "3")
answer("n", "Число астероидов, чья орбита зацеплена с земной", "Number of asteroids whose orbits are linked with the Earth's orbit", "",
       "linked.sum()", tol=5,
       mistakes=[("(in1 | in2).sum()", "Сюда попали орбиты, у которых внутри земной орбиты оба узла. Они не зацеплены.",
                  "This includes orbits with both nodes inside the Earth's orbit. They are not linked."),
                 ("((a * (1 - e) < 1) & (a * (1 + e) > 1)).sum()",
                  "Похоже на условие q < 1 < Q. Важны расстояния в узлах, а перигелий и афелий лежат вне плоскости эклиптики.",
                  "This looks like the condition q < 1 < Q. The distances at the nodes matter, and the perihelion and aphelion are off the ecliptic.")])

step("nodes", "Расстояния до Солнца в восходящих узлах", "Distances from the Sun at the ascending nodes", ["n"], array="r1")
step("nodes2", "Расстояния до Солнца в нисходящих узлах", "Distances from the Sun at the descending nodes", ["n"], array="r2")
step("inside", "Сравнение узлов с земной орбитой", "Nodes compared with the Earth's orbit", ["n"],
     code=r"<=?\s*1\b|>=?\s*1\b|-\s*1\)\s*\*", values=["(in1 & in2).sum()", "in1.sum()", "in2.sum()"], rel=0.001)
step("xy", "Координаты узлов в плоскости эклиптики", "Node coordinates in the ecliptic plane", ["A", "n"], array="x", plot="nodes")

plot("nodes", "Точки пересечения плоскости эклиптики внутри земной орбиты", "Crossings of the ecliptic plane inside the Earth's orbit",
     ["points", "hist", "image"], x=("x", "x, а. е.|x, au", ["x"]), y=("y", "y, а. е.|y, au", ["y"]), required=True)
