def comet(name, row):
    return [f"{name} #{row}", name, f"{row}"]


answer("tmax", "Наибольший T_J", "Largest T_J", "", "el.TJ.max()", rel=0.01)
answer("tmin", "Наименьший T_J", "Smallest T_J", "", "el.TJ.min()", rel=0.01)
numbers("classes", "Число комет в классах JFC; HTC; LPC; гиперболические", "Number of comets in the classes JFC; HTC; LPC; hyperbolic",
        "", ["(df.cls == 'JFC').sum()", "(df.cls == 'HTC').sum()", "(df.cls == 'LPC').sum()", "(df.e > 1).sum()"], tol=2)
numbers("jfc5", "Пять наименьших T_J среди JFC", "Five smallest T_J among JFC", "", "jfc5.TJ.values", tol=0.006, any_order=True)
answer("moid", "Медиана MOID по всем кометам с e < 1", "Median MOID over all comets with e < 1", "а. е.|au", "el.MOID.median()")
names("moid5", "Пять комет с наименьшим MOID, имена из каталога",
      "Five comets with the smallest MOID, names from the catalog",
      [comet("PANSTARRS", 3306), comet("Tombaugh-Tenagra", 268), comet("COIAS", 3352), comet("McNaught", 3089),
       comet("NEOWISE", 3331)], enough=3)
choice("big", "Может ли комета с 2 < T_J < 3 иметь большой MOID", "Can a comet with 2 < T_J < 3 have a large MOID", [
    ("no", "нет, такие орбиты всегда проходят рядом с орбитой Юпитера", "no, such orbits always pass near Jupiter's orbit"),
    ("yes", "да, T_J не зависит от положения узлов орбиты", "yes, T_J does not depend on where the nodes of the orbit are"),
    ("hyper", "да, если комета гиперболическая", "yes, if the comet is hyperbolic")], "yes")
answer("example", "MOID кометы, взятой как пример", "MOID of the comet taken as an example", "а. е.|au", "mid.MOID.max()", rel=0.03,
       accept=[(f"mid.nlargest(20, 'MOID').MOID.iloc[{k}]", 0.02) for k in range(1, 20)], weight=0.5)
choice("corr", "Связь MOID и T_J у комет JFC", "Relation between MOID and T_J for JFC comets", [
    ("strong", "сильная, по T_J можно предсказать MOID", "strong, MOID can be predicted from T_J"),
    ("weak", "практически нет или очень слабая", "practically absent or very weak")], "weak")

step("tj", "Параметр Тиссерана всех комет с e < 1", "Tisserand parameter of all comets with e < 1",
     ["tmax", "tmin", "classes", "jfc5"], array="el.TJ", plot="hist")
step("period", "Периоды обращения комет", "Orbital periods of the comets", ["classes", "jfc5"], array="el.P",
     code=r"\*\*\s*\(?\s*(1\.5|3\s*/\s*2)")
step("jfc", "Отбор комет JFC", "Selection of JFC comets", ["jfc5", "corr"], values=["len(jfc)"], rel=0.003, array="jfc.TJ")
step("xyz", "Координаты точек орбиты в плоскости эклиптики и перпендикулярно ей",
     "Coordinates of orbit points in the ecliptic plane and perpendicular to it", ["moid", "moid5", "example"], plot="low_xy",
     code=r"sin\([^\n]*\)\s*\*[^\n]*cos\([^\n]*\)\s*\*")
step("moid_all", "MOID всех комет с e < 1", "MOID of all comets with e < 1", ["moid", "moid5", "big", "example", "corr"],
     array="el.MOID", plot="scatter")
step("r", "Коэффициент корреляции или график MOID от T_J для JFC", "Correlation coefficient or plot of MOID against T_J for JFC",
     ["corr"], values=["rp", "np.corrcoef(jfc.TJ, np.log10(jfc.MOID))[0, 1]"], rel=0.03, plot="jfc",
     code=r"corrcoef|pearsonr|spearmanr|\.corr\(")

plot("hist", "Гистограмма T_J", "Histogram of T_J", ["hist"],
     x=(None, "параметр Тиссерана T_J|Tisserand parameter T_J", ["t", "tj", "тиссеран", "tisserand", "параметр"]),
     y=(None, "число комет|number of comets", ["n", "число", "количеств", "number", "count", "комет", "comets", "частота"]),
     hist="el.TJ", required=True)
# Seven points of each orbit near the Sun: comparing whole curves would take minutes.
CURVE = ("np.concatenate([(lambda o: np.where(np.sqrt((o ** 2).sum(0)) < {rmax}, o[{axis}], np.nan))"
         "(xyz(r.a, r.e, r.i, r.om, r.w, np.linspace(-2.2, 2.2, 7))) for r in {rows}.itertuples()])")
for key, rows, rmax, ru, en in (("low", "low5", 12, "с наименьшим T_J", "with the smallest T_J"),
                                ("jfc", "jfc5", 10, "JFC с наименьшим T_J", "JFC with the smallest T_J"),
                                ("moid", "moid5", 10, "с наименьшим MOID", "with the smallest MOID")):
    for side, axis, other in (("xy", 1, "Y"), ("xz", 2, "Z")):
        if other == "Z" and key != "low":
            continue  # any perpendicular plane will do here, the statement names XZ only for the first five
        plot(f"{key}_{side}", f"Орбиты пяти комет {ru}, плоскость X{other}", f"Orbits of five comets {en}, X{other} plane",
             ["line", "points"], x=(CURVE.format(rows=rows, rmax=rmax, axis=0), "X, а. е.|X, au", ["x"]),
             y=(CURVE.format(rows=rows, rmax=rmax, axis=axis), f"{other}, а. е.|{other}, au", [other.lower()]),
             required=True)
MOID = ["moid", "расстоян", "distance"]
TJ = ["t", "tj", "тиссеран", "tisserand"]
plot("scatter", "T_J и MOID всех комет", "T_J and MOID of all comets", ["points"],
     x=("el.MOID.values[::60]", "MOID, а. е.|MOID, au", MOID), y=("el.TJ.values[::60]", "T_J", TJ), required=True, tol=0.05)
plot("jfc", "T_J и MOID комет JFC", "T_J and MOID of JFC comets", ["points"],
     x=("jfc.TJ", "T_J", TJ), y=("jfc.MOID", "MOID, а. е.|MOID, au", MOID))
