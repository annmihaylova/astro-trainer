from itertools import combinations

names("name", "Астероид с наименьшим MOID", "Asteroid with the smallest MOID", [["2014 AA", "asteroid 2014 AA", "астероид 2014 AA"]])
answer("moid", "Наименьший MOID", "The smallest MOID", "км|km", "df['moid'].min() * 149.6e6", tol=3, astropy="km")
choice("why", "Чем объясняется такое малое значение MOID", "What explains such a small MOID", [
    ("twin", "орбита астероида почти совпадает с земной", "the orbit of the asteroid almost coincides with that of the Earth"),
    ("moon", "астероид был временным спутником Земли", "the asteroid was a temporary satellite of the Earth"),
    ("hit", "орбита проходит через Землю, астероид столкнулся с ней",
     "the orbit passes through the Earth, the asteroid collided with it"),
    ("bad", "орбита измерена слишком грубо", "the orbit is measured too roughly")], "hit", weight=0.5)
# the upper limit of a is free, and one asteroid is below 0.5 au
answer("out", "Сколько объектов не попало на график (a, e)", "How many objects are outside the (a, e) plot", "",
       "(df['a'] >= 5).sum()", tol=1.2, weight=0.5,
       accept=[(f"(df['a'] > {top}).sum()", 1.2) for top in (3.5, 4, 4.5, 6, 8, 10, 15, 20, 30, 50)])
answer("alpha", "Коэффициент α нижней границы a(1 + αe) = β", "Coefficient α of the lower edge a(1 + αe) = β", "",
       "alpha", tol=0.12, accept=[(1, 0.1)],
       mistakes=[(-1, "Знак обратный: α = −1 соответствует перигелию, а нижняя граница задаётся афелием.",
                  "The sign is opposite: α = −1 means perihelion, but the lower edge is set by the aphelion.")])
answer("beta", "Коэффициент β нижней границы a(1 + αe) = β", "Coefficient β of the lower edge a(1 + αe) = β", "а. е.|au",
       "beta", tol=0.05, astropy="au")
choice("dense", "Соотношение для области повышенной плотности (a в а. е.)", "Relation for the region of higher density (a in au)", [
    ("Q", "a(1 + e) ≈ 1", "a(1 + e) ≈ 1"),
    ("q", "a(1 − e) ≈ 1", "a(1 − e) ≈ 1"),
    ("p", "a(1 − e²) ≈ 1", "a(1 − e²) ≈ 1"),
    ("q13", "a(1 − e) ≈ 1.3", "a(1 − e) ≈ 1.3")], "q")
more = [1.0, 1.41, 2.5, 2.82, 3.28]
sets = [[1.59, 2.08, *extra] for n in range(6) for extra in combinations(more, n)]
numbers("gaps", "Большие полуоси самых явных провалов гистограммы",
        "Semi-major axes of the clearest gaps in the histogram", "а. е.|au",
        [1.0, 1.59, 2.08], tol=0.035, any_order=True, accept=[s for s in sets if s != [1.59, 2.08, 1.0]])
choice("planet", "С какой планетой связаны самые глубокие узкие провалы", "Which planet causes the deepest narrow gaps", [
    ("jupiter", "с Юпитером", "Jupiter"), ("mars", "с Марсом", "Mars"),
    ("earth", "с Землёй", "the Earth"), ("venus", "с Венерой", "Venus")], "earth")
choice("shape", "Распределение по звёздной величине", "Distribution of the magnitudes", [
    ("gauss", "чисто гауссово", "purely Gaussian"),
    ("two", "бимодальное", "bimodal"),
    ("flat", "почти равномерное", "almost uniform")], "two")
numbers("modes", "Мода или моды распределения H", "Mode or modes of the H distribution",
        "зв. вел.|mag", ["p2[1]", "p2[4]"], tol=0.8, any_order=True)
size = "1329e3 / np.sqrt(0.1) * 10 ** (-{} / 5)"
numbers("size", "Диаметры «модных» астероидов при альбедо 0.1",
        "Diameters of the typical asteroids for an albedo of 0.1", "м|m",
        [size.format("p2[1]"), size.format("p2[4]")], rel=0.2, any_order=True,
        accept=[[size.format(a), size.format(b)] for a, b in ((20.9, 24.4), ("p2[1]", 24.4), (20.9, "p2[4]"))])

step("min", "Наименьшее значение MOID в таблице", "The smallest MOID in the table", ["name", "moid", "why"],
     values=["df['moid'].min()", "df['moid'].min() * 149.6e6"], rel=0.01, code=r"idxmin|argmin|sort_values")
step("ae", "Диаграмма a(e)", "The a(e) diagram", ["out", "alpha", "beta", "dense"], plot="ae")
step("edge", "Подгонка нижней границы или афелийные расстояния a(1 + e)", "Fit of the lower edge or aphelion distances a(1 + e)",
     ["alpha", "beta"], array="df['a'] * (1 + df['e'])", code=r"1\s*\+\s*[\w.*\[\]'\"\s]*\be\b")
step("q", "Перигелийные расстояния a(1 − e)", "Perihelion distances a(1 − e)", ["dense"], array="q",
     code=r"1\s*-\s*(\w+\[['\"]e['\"]\]|\w+\.e\b|e\w*)")
step("hist", "Гистограмма больших полуосей с шагом 0.01 а. е.", "Histogram of semi-major axes with a 0.01 au step",
     ["gaps", "planet"], plot="axes")
step("res", "Большие полуоси резонансов по третьему закону Кеплера", "Semi-major axes of the resonances from Kepler's third law",
     ["gaps", "planet"], values=[2 ** (2 / 3), 3 ** (2 / 3), "5.203 / 3 ** (2 / 3)", "5.203 * 0.4 ** (2 / 3)"], rel=0.004,
     code=r"\*\*\s*\(\s*[-\w.]+\s*/\s*3")
step("histH", "Гистограмма звёздных величин", "Histogram of the magnitudes", ["shape", "modes"], plot="mags")
step("two", "Подгонка суммы двух гауссиан", "Fit of a sum of two Gaussians", ["shape", "modes", "size"],
     value="p2[1]", rel=0.01, code=r"GaussianMixture")
step("formula", "Диаметр по звёздной величине и альбедо", "Diameter from the magnitude and the albedo", ["size"],
     values=["1329 / np.sqrt(0.1)", "1329e3 / np.sqrt(0.1)"], rel=0.005, code=r"13[234]\d(\.\d+)?|sqrt\(\s*0?\.1\s*\)")

plot("ae", "Большая полуось от эксцентриситета", "Semi-major axis against eccentricity", ["points", "image"],
     x=("df['e'][df['a'] < 3.5]", "эксцентриситет e|eccentricity e", ["e", "ecc", "эксц"]),
     y=("df['a'][df['a'] < 3.5]", "большая полуось a, а. е.|semi-major axis a, au",
        ["a", "полуось", "больш", "semi", "sma"]), required=True)
plot("axes", "Гистограмма больших полуосей", "Histogram of semi-major axes", ["hist", "line"],
     x=(None, "большая полуось a, а. е.|semi-major axis a, au", ["a", "полуось", "больш", "semi", "sma"]),
     y=(None, "число астероидов|number of asteroids", ["n", "числ", "кол", "number", "count", "част", "плотн", "density", "freq"]),
     hist="df['a'][(df['a'] >= 0.5) & (df['a'] <= 4)]", required=True)
plot("mags", "Распределение по абсолютной звёздной величине", "Distribution of the absolute magnitudes", ["hist", "line"],
     x=(None, "абсолютная звёздная величина H|absolute magnitude H", ["h", "m", "звездн", "абсол", "зв вел", "величин", "abs", "mag"]),
     y=(None, "число астероидов|number of asteroids", ["n", "числ", "кол", "number", "count", "част", "плотн", "density", "freq"]),
     hist="H", required=True)
