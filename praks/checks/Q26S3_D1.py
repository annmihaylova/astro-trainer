LX, LY, LZ = ["x", "x,", "центр", "center"], ["y", "вращен", "rotation"], ["z"]
S = "(X >= -4) & (X < -2)"

answer("n", "Число цефеид после отбора", "Number of Cepheids after the selection", "", "ok.sum()", rel=0.002,
       mistakes=[("len(ok)", "Это весь каталог без отбора.", "This is the whole catalog without the selection.")])
answer("cell_max", "Наибольшее число цефеид в одной клетке", "Largest number of Cepheids in one cell", "", "cnt.max()", tol=1, weight=0.5)
answer("cell_z", "Медиана Z в клетке −4 ≤ X < −2, −11 ≤ Y < −9", "Median Z in the cell −4 ≤ X < −2, −11 ≤ Y < −9", "кпк|kpc",
       "zmed[4, 2]", tol=0.04, weight=0.5, astropy="kpc",
       mistakes=[("Z[(X >= -4) & (X < -2) & (Y >= -11) & (Y < -9)].mean()", "Похоже на среднее, нужна медиана.",
                  "This looks like the mean, the median is needed.")])
numbers("b", "Наклоны b во всех подходящих полосах, по возрастанию X", "Slopes b in all suitable strips, in order of increasing X",
        "", "b", tol=0.006, accept=["b * 1000"])
numbers("z0", "Свободные члены Z₀ в тех же полосах", "Intercepts Z₀ in the same strips", "кпк|kpc", "z0", tol=0.05)
choice("warp", "Как изогнут диск", "How the disk is warped", [
    ("flat", "диск плоский, наклон Z(Y) всюду близок к нулю", "the disk is flat, the slope of Z(Y) is near zero everywhere"),
    ("anti", "наклон Z(Y) растёт в сторону антицентра Галактики", "the slope of Z(Y) grows toward the Galactic anticenter"),
    ("center", "наклон Z(Y) растёт в сторону центра Галактики", "the slope of Z(Y) grows toward the Galactic center")], "anti")

step("select", "Отобранные координаты", "Selected coordinates", ["n", "cell_max", "cell_z"], array="Y", plot="map")
step("count", "Число цефеид в клетках", "Number of Cepheids in the cells", ["cell_max"], array="cnt[6]",
     code=r"binned_statistic_2d|histogram2d|hist2d|pivot_table|groupby")
step("median", "Медиана Z в клетках", "Median Z in the cells", ["cell_z", "warp"],
     values=["zmed[6, 7]", "zmed[4, 2]", "zmed[5, 4]"], rel=0.001, code=r"""median\(|["']median["']""")
step("strips", "Число цефеид в полосах", "Number of Cepheids in the strips", ["b", "z0"],
     values=[285, 305, 428, 209], rel=0, code=r">=?\s*20\b|<\s*20\b")
step("line", "Прямая Z(Y) в отдельной полосе", "Line Z(Y) in a single strip", ["b", "z0", "warp"],
     values=["b[2]", "b[3]", "z0[2]", "z0[3]"], rel=0.05, plot="strip_line")
step("b_x", "График наклона от X", "Plot of the slope against X", ["warp"], plot="b_x")

plot("map", "Карта цефеид на плоскости (X, Y)", "Map of the Cepheids on the (X, Y) plane", ["points"],
     x=("X", "X, кпк|X, kpc", LX), y=("Y", "Y, кпк|Y, kpc", LY), required=True)
# Images cannot be compared: only the type and the labels. The numbers are in cell_max and cell_z.
plot("cells", "Карты по клеткам: число цефеид и медиана Z", "Cell maps: number of Cepheids and median Z", ["image"],
     x=(None, "X, кпк|X, kpc", LX), y=(None, "Y, кпк|Y, kpc", LY), required=True)
XS = ["x", "полос", "strip"]
plot("z0_x", "Z₀ от X полосы", "Z₀ against the strip X", ["points", "line"],
     x=("xm", "X полосы, кпк|strip X, kpc", XS), y=("z0", "Z₀, кпк|Z₀, kpc", ["z", "z0", "свободн", "intercept"]), required=True, tol=0.05)
plot("b_x", "Наклон b от X полосы", "Slope b against the strip X", ["points", "line"],
     x=("xm", "X полосы, кпк|strip X, kpc", XS), y=("b", "наклон b|slope b", ["b", "k", "наклон", "slope", "коэфф", "coeff"]),
     required=True, tol=0.05)
plot("strip", "Z(Y) в полосе −4 ≤ X < −2: цефеиды", "Z(Y) in the strip −4 ≤ X < −2: Cepheids", ["points"],
     x=(f"Y[{S}]", "Y, кпк|Y, kpc", LY), y=(f"Z[{S}]", "Z, кпк|Z, kpc", LZ), required=True)
plot("strip_line", "Z(Y) в полосе −4 ≤ X < −2: прямая", "Z(Y) in the strip −4 ≤ X < −2: line", ["line"],
     x=(f"np.linspace(-11, 13, 60)", "Y, кпк|Y, kpc", LY), y=("z0[3] + b[3] * np.linspace(-11, 13, 60)", "Z, кпк|Z, kpc", LZ),
     required=True, tol=0.02)
