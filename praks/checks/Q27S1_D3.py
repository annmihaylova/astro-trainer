T = ["t", "время", "time", "сут", "дни", "days", "day", "mjd", "jd", "фаза", "phase", "дата", "date", "epoch"]
LUM = ["l", "светимост", "luminosity", "эрг", "erg"]

answer("tm", "Момент максимума в полосе r, от взрыва", "Time of the r-band maximum since the explosion", "сут|d", "tm", tol=0.7,
       accept=[("60565.58 + tm", 0.7)])
answer("Mr", "Абсолютная величина в максимуме", "Absolute magnitude at maximum", "зв. вел.|mag", "Mr", tol=0.08,
       mistakes=[("Mr + 0.675", "Похоже, не учтено поглощение.", "It seems the extinction was not taken into account."),
                 ("Mr + 2 * 0.675", "Проверьте знак поглощения: звезда без него ярче.",
                  "Check the sign of the extinction: without it the star is brighter.")])
answer("dm", "Угасание Δm₁₅(r)", "Decline Δm₁₅(r)", "зв. вел.|mag", "dm15", tol=0.09)
answer("k1", "Наклон Δm₁₅ от M_r, группа M_r ≤ −15", "Slope of Δm₁₅ against M_r, group M_r ≤ −15", "",
       "linregress(bright.M_r, bright.dm15_r).slope", rel=0.05, accept=["linregress(bright.dm15_r, bright.M_r).slope"], weight=0.5)
answer("r1", "Коэффициент Пирсона, M_r ≤ −15", "Pearson coefficient, M_r ≤ −15", "",
       "linregress(bright.M_r, bright.dm15_r).rvalue", rel=0.03, weight=0.5)
answer("k2", "Наклон Δm₁₅ от M_r, группа M_r > −15", "Slope of Δm₁₅ against M_r, group M_r > −15", "",
       "linregress(faint.M_r, faint.dm15_r).slope", rel=0.05, weight=0.5,
       accept=["linregress(faint.dm15_r, faint.M_r).slope",
               "linregress(np.r_[faint.M_r, Mr], np.r_[faint.dm15_r, dm15]).slope"])
answer("r2", "Коэффициент Пирсона, M_r > −15", "Pearson coefficient, M_r > −15", "",
       "linregress(faint.M_r, faint.dm15_r).rvalue", rel=0.03, weight=0.5,
       accept=["linregress(np.r_[faint.M_r, Mr], np.r_[faint.dm15_r, dm15]).rvalue"])
choice("phillips", "Зависимость Филлипса у сверхновых Iax", "Phillips relation for Iax supernovae", [
    ("both", "уверенно выполняется в обеих группах", "definitely holds in both groups"),
    ("bright", "у ярких есть похожая тенденция, но объектов мало для вывода",
     "the bright ones show a similar trend, but there are too few objects to conclude"),
    ("faint", "у тусклых есть похожая тенденция, у ярких обратная",
     "the faint ones show a similar trend, the bright ones the opposite")], "bright")
answer("tb", "Время болометрического максимума", "Time of the bolometric maximum", "сут|d", "tpk", tol=1)
answer("Lm", "Максимальная светимость", "Maximum luminosity", "эрг/с|erg/s", "Lpk", accept=["Lpk / 1e7", "Lpk / 1e40"], astropy="erg/s")
answer("E", "Энергия, излучённая за 57 сут", "Energy radiated in 57 d", "эрг|erg", "E57", accept=["E57 / 1e7"], astropy="erg",
       mistakes=[("E57 / 86400", "Похоже, сутки не переведены в секунды.", "It seems days were not converted to seconds."),
                 ("E57 / 86400 / 1e40", "Похоже, сутки не переведены в секунды.", "It seems days were not converted to seconds.")])
answer("t0", "t₀ из соотношения (★)", "t₀ from relation (★)", "сут|d", "t0_1", tol=5)
answer("ni", "Масса никеля из соотношения (★)", "Nickel mass from relation (★)", "M☉", "mni_1", rel=0.04)
answer("t0q", "t₀ из подгонки L = Q", "t₀ from the fit L = Q", "сут|d", "t0_2", tol=4)
answer("niq", "Масса никеля из подгонки L = Q", "Nickel mass from the fit L = Q", "M☉", "mni_2", rel=0.04)
answer("fg", "Доля поглощённого γ-излучения на 57-е сутки, SN 2024vjm", "Share of absorbed γ-rays on day 57, SN 2024vjm", "",
       "1 - np.exp(-(t0_1 / 57) ** 2)", tol=0.025, accept=[("1 - np.exp(-(t0_2 / 57) ** 2)", 0.025), ("100 - 100 * np.exp(-(t0_1 / 57) ** 2)", 2.5),
       ("100 - 100 * np.exp(-(t0_2 / 57) ** 2)", 2.5)], formula=("1 - exp(-(t0 / 57) ** 2)", {"t0": "t0_1"}),
       mistakes=[("np.exp(-(t0_1 / 57) ** 2)", "Это доля вышедшего излучения, нужна доля поглощённого.",
                  "This is the share that escaped, the absorbed share is needed."),
                 ("1 - np.exp(-(40 / 57) ** 2)", "Это доля для типичной Ia.", "This is the share for a typical Ia.")])
numbers("v", "Скорости поглощающего слоя для четырёх эпох", "Velocities of the absorbing layer for the four epochs", "км/с|km/s", "vel",
        tol=60, accept=["-vel"])
answer("Mej", "Масса выброшенного вещества", "Ejecta mass", "M☉", "(Mej / M_sun).decompose().value", rel=0.12, astropy="solMass",
       accept=["(Mej / M_sun).decompose().value * (t0_2 / t0_1) ** 2"],
       formula=("4 * pi * (v * 1e5) ** 2 * (t0 * 86400) ** 2 / 0.025 / 1.989e33", {"v": "v_med.value", "t0": "t0_1"}))
answer("Ek", "Кинетическая энергия оболочки", "Kinetic energy of the shell", "эрг|erg", "Ek.value", rel=0.15, astropy="erg",
       accept=["Ek.value * (t0_2 / t0_1) ** 2", "Ek.value / 1e7"],
       formula=("Mej * 1.989e33 * (v * 1e5) ** 2 / 2", {"Mej": "(Mej / M_sun).decompose().value", "v": "v_med.value"}))
answer("ratio", "Отношение 𝔐_Ni/𝔐_ej", "Ratio 𝔐_Ni/𝔐_ej", "", "(mni_1 * M_sun / Mej).decompose().value", rel=0.1,
       accept=[("(mni_2 * M_sun / Mej).decompose().value * (t0_1 / t0_2) ** 2", 0.0009)],
       formula=("ni / Mej", {"ni": "mni_1", "Mej": "(Mej / M_sun).decompose().value"}))
choice("fate", "Что стало с белым карликом", "What happened to the white dwarf", [
    ("destroyed", "скорее всего, разрушен полностью, как в обычной Ia", "most likely destroyed completely, as in a normal Ia"),
    ("remnant", "скорее всего, остался связанный остаток", "most likely a bound remnant survived"),
    ("collapse", "скорее всего, сжался в чёрную дыру", "most likely collapsed into a black hole")], "remnant")

step("model", "Гладкая модель кривой блеска", "Smooth model of the light curve", ["tm", "Mr", "dm"],
     values=["mm"], rel=0, tol=0.03, code=r"polyfit|Polynomial|UnivariateSpline|savgol|bazin|gaussian_process")
step("m15", "Звёздная величина через 15 сут после максимума", "Magnitude 15 d after the maximum", ["dm"], values=["mm + dm15"], rel=0, tol=0.08,
     code=r"\+\s*15\b")
step("mu", "Модуль расстояния и поглощение", "Distance modulus and extinction", ["Mr"], values=["29.86 + 0.675"], rel=0.0001,
     code=r"-\s*(29\.86|mu|DM|dm|μ|0\.675|A_?r)\b")
step("groups", "Каталог, разделённый на две группы", "Catalog split into two groups", ["k1", "r1", "k2", "r2", "phillips"],
     array="bright.dm15_r", code=r"<=?\s*-\s*15\b|>=?\s*-\s*15\b")
step("bol", "Болометрическая кривая блеска", "Bolometric light curve", ["tb", "Lm", "E"], plot="bol", array="L")
step("integral", "Интеграл светимости по времени", "Integral of the luminosity over time", ["E"],
     values=["E57 / 86400", "E57 / 86400 / 1e40", "E57 / 1e40"], rel=0.02, code=r"trapezoid|trapz|simpson|cumtrapz|quad\(")
step("star", "Левая часть (★) на 45–57 сут", "Left side of (★) at 45–57 d", ["t0", "ni"], array="lhs",
     values=["IL[-1]", "IL[-1] / 1e40"], rel=0.02)
step("Q", "Функция энерговыделения Q(t)", "Energy release function Q(t)", ["t0", "ni", "t0q", "niq", "fg"],
     code=r"exp\(\s*-\s*\(?\s*\(?\s*\w+\s*/\s*\w+\s*\)?\s*\*\*\s*2")
step("late", "Точки позднего участка 45–57 сут", "Points of the late part, 45–57 d", ["t0q", "niq", "t0", "ni"], array="L[late]",
     code=r">=?\s*45\b")
step("lines", "Профили линий Co II", "Co II line profiles", ["v"], plot="line")
step("doppler", "Скорости по отдельным линиям, формула Доплера", "Velocities from single lines, the Doppler formula", ["v"],
     values=["v[0, 0]", "v[1, 1]", "v[2, 2]", "v[3, 1]"], rel=0.02, code=r"(299792|3e5|2\.99|\bc\b|\bCK\b)[^\n]*(-|1)[^\n]*/")
step("vmed", "Медиана скоростей", "Median of the velocities", ["Mej", "Ek", "ratio"], values=["v_med.value", "v_med.value * 1e5", "v_med.value * 1e3"],
     rel=0.05, code=r"median\(")
step("tau", "Оптическая толщина оболочки: 4πv²t₀²/κ", "Optical depth of the shell: 4πv²t₀²/κ", ["Mej", "ratio", "fate"],
     values=["Mej.value", "Mej.value / 1000"], rel=0.12, code=r"4\s*\*\s*(np\.|math\.)?pi\s*\*[^\n]*/\s*\(?\s*(k|K|κ|0\.025)")
step("energy", "Формула mv²/2", "Formula mv²/2", ["Ek", "fate"], code=r"\*\*\s*2\s*/\s*2|0\.5\s*\*|/\s*2\s*\*[^\n]*\*\*\s*2")

# Without data: MJD and days since the explosion differ by a shift, which the engine does not try.
MAG = ["r", "m", "mag", "зв", "звездн", "величин", "magnitude", "блеск"]
plot("lc", "Кривая блеска в полосе r", "r-band light curve", ["points"],
     x=("ph.t", "время t, сут|time t, d", T), y=("ph.mag", "звёздная величина r|magnitude r", MAG), required=True,
     free=("shift", None), tol=0.05)
plot("dm_Mr", "Диаграмма Δm₁₅ и M_r", "Diagram of Δm₁₅ and M_r", ["points"],
     x=("np.r_[iax.M_r, Mr]", "M_r", ["m", "абсолютн", "absolute"]),
     y=("np.r_[iax.dm15_r, dm15]", "Δm₁₅(r)", ["Δm", "dm", "dm15", "m15", "угасан", "decline"]), required=True, tol=0.05)
# the luminosity can be in the units of the file or in erg/s
plot("bol", "Болометрическая кривая блеска", "Bolometric light curve", ["points", "line"],
     x=("tb", "время от взрыва t, сут|time since explosion t, d", T), y=("L", "светимость L, 10⁴⁰ эрг/с|luminosity L, 10⁴⁰ erg/s", LUM),
     required=True, any_order=False, free=("shift", "scale"), tol=0.05)
plot("line", "Профили линий Co II", "Co II line profiles", ["points", "line"],
     x=("co.lambda_rest_A[(co.epoch == 4) & (co.line_A == 15759)]", "длина волны λ, Å|wavelength λ, Å",
        ["λ", "lambda", "длина волны", "wavelength", "å"]),
     y=("co.flux_rel[(co.epoch == 4) & (co.line_A == 15759)]", "относительный поток|relative flux", ["поток", "flux", "f"]),
     required=True, any_order=False)
plot("vt", "Скорость поглощающего слоя от времени", "Velocity of the absorbing layer against time", ["points", "line"],
     x=("epochs.values", "время после максимума в полосе B, сут|time after the B-band maximum, d", T),
     y=("vel", "скорость v, км/с|velocity v, km/s", ["v", "скорост", "velocity"]), required=True, tol=0.08, any_order=False)
