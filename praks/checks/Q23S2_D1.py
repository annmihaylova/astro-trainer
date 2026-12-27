numbers("T", "Наименьшая и наибольшая температура на диаграмме", "Lowest and highest temperature on the diagram", "К|K",
        ["T.min()", "T.max()"], rel=0.03, any_order=True)
answer("N", "Число звёзд со светимостью не выше 10 L⊙", "Number of stars with a luminosity of at most 10 L⊙", "", "sel.sum()", rel=0.03)
numbers("M", "Наименьшая и наибольшая масса звёзд с L ≤ 10 L⊙", "Lowest and highest mass of the stars with L ≤ 10 L⊙", "M⊙",
        ["M.min()", "M.max()"], rel=0.04, any_order=True)
low = "((10 ** (0.4 * (4.74 - (V - 5 * np.log10(d / 10) + BC)))))"   # without extinction
answer("median", "Медиана масс этих звёзд", "Median mass of these stars", "M⊙", "np.median(M)", rel=0.05,
       mistakes=[(f"np.median({low}[{low} <= 10] ** 0.25)",
                  "Похоже, что не учтено поглощение: A_V ≈ 3.1 · E(B−V).",
                  "It looks like extinction is not included: A_V ≈ 3.1 · E(B−V).")])

step("BV0", "Цвет, исправленный за покраснение", "Colors corrected for reddening", ["T"], array="BV0")
step("teff", "Температуры по формуле из условия", "Temperatures from the formula in the statement", ["T", "N"], array="T")
step("MV", "Абсолютные величины с учётом расстояния и поглощения", "Absolute magnitudes with the distance and extinction",
     ["N", "M", "median"], array="MV")
step("BC", "Болометрические поправки по трём классам", "Bolometric corrections for the three classes", ["N", "M", "median"],
     array="BC")
step("L", "Полные светимости", "Bolometric luminosities", ["N", "M", "median"], array="L")
step("mass", "Массы по зависимости масса — светимость", "Masses from the mass–luminosity relation", ["M", "median"],
     array="M", code=r"\*\*\s*\(?\s*(0?\.25|1\s*/\s*4)|sqrt\((np\.)?sqrt")

plot("hr", "Диаграмма Герцшпрунга — Рассела", "Hertzsprung–Russell diagram", ["points"],
     x=("T", "температура T, К|temperature T, K", ["t", "teff", "t eff", "температур", "temperature"]),
     y=("LV", "светимость L_V, L⊙|luminosity L_V, L⊙", ["l", "lv", "светим", "lumin"]),
     required=True, log=(True, True), any_order=False)
plot("mass", "Гистограмма масс", "Histogram of masses", ["hist", "line"],
     x=(None, "масса, M⊙|mass, M⊙", ["m", "масс", "mass", "msun"]),
     y=(None, "число звёзд|number of stars", ["n", "числ", "кол", "number", "count", "част", "плотн", "density", "freq"]),
     hist="M", required=True)
