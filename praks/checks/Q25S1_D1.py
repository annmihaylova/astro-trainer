choice("L", "Сохраняющийся компонент момента импульса", "Conserved component of the angular momentum",
       [("Lx", "Lx", "Lx"), ("Ly", "Ly", "Ly"), ("Lz", "Lz", "Lz")], "Lz")
answer("dL", "Относительный разброс δL этого компонента", "Relative spread δL of this component", "", "dLz", rel=0.3)
choice("digits", "δL и точность записи чисел в файле", "δL and the precision of the numbers in the file",
       [("same", "δL совпадает с точностью записи", "δL equals the precision of the numbers"),
        ("less", "δL меньше точности записи", "δL is below the precision of the numbers"),
        ("more", "δL на несколько порядков больше, накопились ошибки счёта",
         "δL is a few orders of magnitude larger because of accumulated integration errors")], "more")
# r and R differ by 2 % at the pericenter, the data are exact
numbers("r", "Галактоцентрические расстояния: перицентр и апоцентр", "Galactocentric distances: pericenter and apocenter",
        "кпк|kpc", ["r.min()", "r.max()"], rel=0.005, any_order=True)
numbers("R", "Галактоосевые расстояния: перицентр и апоцентр", "Distances from the Galactic axis: pericenter and apocenter",
        "кпк|kpc", ["R.min()", "R.max()"], rel=0.005, any_order=True)
answer("e_r", "Эксцентриситет по r", "Eccentricity from r", "", "e_r", tol=0.004)
answer("e_R", "Эксцентриситет по R", "Eccentricity from R", "", "e_R", tol=0.004)
answer("P_r", "Средний период по r", "Mean period in r", "млн лет|Myr", "P_r.mean()", rel=0.015,
       mistakes=[("P_r.mean() / 2", "Это половина периода: от перицентра до апоцентра.",
                  "This is half the period, from pericenter to apocenter."),
                 ("P_lam.mean()", "Это период по долготе λ.", "This is the period in longitude λ.")])
answer("P_lam", "Средний период по λ", "Mean period in λ", "млн лет|Myr", "P_lam.mean()", rel=0.015,
       mistakes=[("P_r.mean()", "Это период по расстоянию r.", "This is the period in distance r.")])
numbers("range", "Наименьший и наибольший период по λ", "Smallest and largest period in λ", "млн лет|Myr",
        ["P_lam.min()", "P_lam.max()"], tol=3, any_order=True)

step("vector", "Компоненты момента импульса", "Components of the angular momentum", ["L", "dL"], array="Lx")
step("Lz", "Значение Lz", "Value of Lz", ["L", "dL", "digits"], array="Lz", values=["Lz.max()", "-Lz.max()"], rel=0.001)
step("r", "Расстояние r = √(X² + Y² + Z²)", "Distance r = √(X² + Y² + Z²)", ["r", "e_r", "P_r"], array="r")
step("R", "Расстояние R = √(X² + Y²)", "Distance R = √(X² + Y²)", ["R", "e_R"], array="R")
step("lam", "Долгота λ в каждый момент", "Longitude λ at every moment", ["P_lam", "range"], array="lam")
step("series", "Периоды отдельных витков", "Periods of separate turns", ["P_r", "P_lam", "range"], array="P_lam", any_length=True)

# the orbit fills a ring in (X; Y): 30 points near the X axis, then 30 near the Y axis
# (the engine mixes the halves to see if random points would fit as well)
RING = ("np.concatenate([np.flatnonzero(abs(Y[:3000]) < 0.4 * R[:3000])[::40][:30],"
        " np.flatnonzero(abs(X[:3000]) < 0.4 * R[:3000])[::40][:30]])")
# in (R; Z) it fills everything, so the turning points of the first 5 Gyr are compared;
# every third row only, because the engine thins out long scatter plots that way
def turns(q, value):
    return f"{value}[1:5000][(np.diff(np.sign(np.diff({q}[:5001]))) != 0) & (np.arange(1, 5000) % 3 == 0)]"

plot("XY", "Орбита в плоскости (X; Y)", "Orbit in the (X; Y) plane", ["line", "points"],
     x=(f"X[{RING}]", "X, кпк|X, kpc", ["x"]), y=(f"Y[{RING}]", "Y, кпк|Y, kpc", ["y"]), required=True)
plot("RZ", "Орбита в плоскости (R; Z)", "Orbit in the (R; Z) plane", ["line", "points"],
     x=(turns("Z", "R"), "R, кпк|R, kpc", ["r", "расстоян", "distance"]), y=(turns("Z", "Z"), "Z, кпк|Z, kpc", ["z"]), required=True)
plot("rt", "Расстояние r от времени", "Distance r against time", ["line", "points"],
     x=("t[m]", "время t, млн лет|time t, Myr", ["t", "время", "time"]),
     y=("r[m]", "r, кпк|r, kpc", ["r", "расстоян", "distance"]), required=True)
# from 0 to 180° the longitude is the same for the 0...360° and -180...180° conventions
plot("lt", "Долгота λ от времени", "Longitude λ against time", ["line", "points"],
     x=("t[m & (lam > 2) & (lam < 178)]", "время t, млн лет|time t, Myr", ["t", "время", "time"]),
     y=("lam[m & (lam > 2) & (lam < 178)]", "долгота λ, °|longitude λ, °", ["λ", "l", "долгот", "longitude"]), required=True)
# single periods depend on the longitude the turns are counted from
plot("PN", "Период по λ от номера витка", "Period in λ against the turn number", ["points", "line"],
     x=(None, "номер витка N|turn number N", ["n", "i", "k", "номер", "вит", "оборот", "turn", "number", "orbit", "cycle", "revolution"]),
     y=(None, "период, млн лет|period, Myr", ["t", "p", "период", "period"]), required=True)
