TIME = ["t", "время", "time", "год", "года", "годы", "year", "mjd", "jd", "дата", "date", "эпоха", "epoch", "сут", "дни"]
COORD = ["коорд", "coord", "положение", "position"]

answer("plx", "Параллакс", "Parallax", "мс дуги|mas", "plx", tol=1.2, astropy="mas",
       formula=("1000 / d", {"d": "d"}))
answer("mua", "Собственное движение μ_α·cos δ", "Proper motion μ_α·cos δ", "мс дуги/год|mas/yr", "mua", tol=1,
       accept=[(-11.27, 0.7)],
       mistakes=[("mua / np.cos(delta)", "Похоже на μ_α без множителя cos δ.", "This looks like μ_α without the factor cos δ."),
                 ("mua / 15", "Похоже, секунды времени не переведены в секунды дуги.",
                  "It seems seconds of time were not converted to arcseconds.")])
answer("mud", "Собственное движение μ_δ", "Proper motion μ_δ", "мс дуги/год|mas/yr", "mud", rel=0.05)
answer("d", "Расстояние", "Distance", "пк|pc", "d", tol=15, astropy="pc", formula=("1000 / plx", {"plx": "plx"}))
answer("ed", "Погрешность расстояния", "Distance error", "пк|pc", "ed", tol=4, accept=[("ed * 0.32 / 0.75", 1.5)],
       formula=("abs(d * eplx / plx)", {"d": "d", "plx": "plx", "eplx": "eplx"}))

step("units", "Поправки Δα·cos δ в угловых единицах", "Corrections Δα·cos δ in angular units", ["mua", "plx"], array="da")
step("dec", "График поправок Δδ", "Plot of the corrections Δδ", ["mud"], plot="dec")
step("earth", "Координаты Земли на моменты наблюдений", "Earth's coordinates at the observation times",
     ["plx", "mua", "mud", "d"], array="X", code=r"np\.interp|interp1d")
step("factor", "Параллактический множитель X·sin α − Y·cos α", "Parallax factor X·sin α − Y·cos α",
     ["plx", "mua", "d"], array="Pa")
step("factor_d", "Параллактический множитель для склонения", "Parallax factor for declination", ["plx", "mud", "d"], array="Pd")
step("err", "Погрешность параллакса", "Parallax error", ["ed"], values=["eplx", 0.32, 0.96, 0.85], rel=0.06,
     code=r"sqrt\(\s*(np\.)?diag|diagonal\(")

plot("ra", "Поправка Δα·cos δ от времени", "Correction Δα·cos δ against time", ["points", "line"],
     x=("t", "время t, год|time t, yr", TIME),
     y=("da", "Δα·cos δ, мс дуги|Δα·cos δ, mas", ["α", "ra", "прямое восх", "right asc"]), required=True, any_order=False)
plot("dec", "Поправка Δδ от времени", "Correction Δδ against time", ["points", "line"],
     x=("t", "время t, год|time t, yr", TIME),
     y=("dd", "Δδ, мс дуги|Δδ, mas", ["δ", "dec", "склонен", "declination"]), required=True, any_order=False)
# the ephemeris time is in MJD, the star's in years
for name in "XYZ":
    plot(name.lower(), f"Координата Земли {name} от времени", f"Earth's coordinate {name} against time", ["line", "points"],
         x=("te", "время t|time t", TIME), y=(f"eph[eph.columns[{1 + 'XYZ'.index(name)}]]", f"{name}, а. е.|{name}, au", [name, *COORD]),
         required=True, free=("shift", None))
