choice("K", "Связь K с массой M и радиусом R", "Relation of K to the mass M and radius R",
       [("1", "K ~ G·M^((n+1)/n)·R^((3−n)/n)", "K ~ G·M^((n+1)/n)·R^((3−n)/n)"),
        ("2", "K ~ G·M^((n−1)/n)·R^((n−3)/n)", "K ~ G·M^((n−1)/n)·R^((n−3)/n)"),
        ("3", "K ~ G·M^((1−n)/n)·R^((3−n)/n)", "K ~ G·M^((1−n)/n)·R^((3−n)/n)"),
        ("4", "K ~ G·M^((n−1)/n)·R^((3−n)/n)", "K ~ G·M^((n−1)/n)·R^((3−n)/n)")], "4")
answer("n_M", "n, при котором для данного K возможна лишь одна масса", "n for which a given K allows a single mass", "", 3,
       mistakes=[(1, "При таком n от массы не зависит радиус.", "With this n the radius does not depend on the mass.")])
answer("n_R", "n, при котором радиус не зависит от массы", "n for which the radius does not depend on the mass", "", 1,
       mistakes=[(3, "При таком n масса не зависит от радиуса.", "With this n the mass does not depend on the radius.")])
choice("eq", "Явное уравнение для θ″", "Explicit equation for θ″",
       [("1", "θ″ = −θⁿ + 2θ′/ξ", "θ″ = −θⁿ + 2θ′/ξ"), ("2", "θ″ = −θⁿ − 2θ′/ξ", "θ″ = −θⁿ − 2θ′/ξ"),
        ("3", "θ″ = −ξ²θⁿ − 2θ′/ξ", "θ″ = −ξ²θⁿ − 2θ′/ξ"), ("4", "θ″ = −θⁿ − θ′/ξ²", "θ″ = −θⁿ − θ′/ξ²")], "2")
answer("n_max", "n, начиная с которого модель теряет физический смысл", "n from which the model loses its physical meaning", "", 5, tol=0.1)

step("dim", "Показатели степени из размерностей", "Exponents from dimensional analysis", ["K", "n_M", "n_R"],
     code=r"n\s*-\s*1\b|3\s*-\s*n\b|1\s*/\s*n\b|sympy|linalg\.solve")
step("system", "Уравнение Лейна — Эмдена как система в коде", "Lane-Emden equation as a system in code", ["eq", "n_max"],
     code=r"-\s*2(\.0?)?\s*(\*|/)|2(\.0?)?\s*\*[^\n]{1,20}/|2(\.0?)?\s*/\s*\w+\s*\*")
step("solver", "Численное интегрирование", "Numerical integration", ["n_max"], code=r"(?i)k4|solve_ivp|odeint|rk4|runge")
# first zeros for the usual indices except √6 and π, which are easy to type
step("surface", "Радиус поверхности ξ₁ для одного из n", "Surface radius ξ₁ for one of the n values", ["eq", "n_max"], plot="theta",
     values=[2.7527, 3.6538, 4.3529, 5.3553, 6.8968, 9.5358, 14.9716, 31.8365], rel=0.003)

XI = ["ξ", "\\xi", "xi", "x", "r", "радиус", "radius", "расстоян", "distance"]
# the set of n is free: with the tolerance the curves for n = 1 and 2 pass near n = 1.5
IN = "sol[1.5][0] < 3"
plot("theta", "Функция θ(ξ) для разных n", "Function θ(ξ) for different n", ["line", "points"],
     x=(f"sol[1.5][0][{IN}]", "ξ", XI), y=(f"sol[1.5][1][{IN}]", "θ", ["θ", "потенциал", "potential"]), required=True, tol=0.09, any_order=False)
plot("rho", "Профиль плотности ρ(ξ) для разных n", "Density profile ρ(ξ) for different n", ["line", "points"],
     x=(f"sol[1.5][0][{IN}]", "ξ", XI), y=(f"abs(sol[1.5][1][{IN}]) ** 1.5", "ρ/ρc", ["ρ", "плотн", "density", "θ"]),
     required=True, tol=0.09, any_order=False)
