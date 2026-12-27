answer("r_all", "Коэффициент корреляции для всей выборки", "Correlation coefficient of the whole sample", "",
       "np.corrcoef(x, y)[0, 1]", tol=0.015)
choice("cold", "Корреляция в диапазоне до 6000 K", "Correlation in the range below 6000 K", [
    ("strong", "сильная и значимая", "strong and significant"),
    ("weak", "слабая и незначимая", "weak and not significant"),
    ("none", "посчитать нельзя, в диапазоне нет звёзд", "cannot be computed, there are no stars in the range"),
    ("negative", "отрицательная", "negative")], "none")
answer("r_mid", "Коэффициент корреляции в диапазоне 6000–9000 K", "Correlation coefficient in the range 6000–9000 K", "",
       "np.corrcoef(x[mid], y[mid])[0, 1]", tol=0.02,
       mistakes=[("np.corrcoef(x, y)[0, 1]",
                  "Это значение для всей выборки. В диапазон должны попадать обе температуры, TESS и GAIA.",
                  "This is the value for the whole sample. Both temperatures, TESS and GAIA, must be in the range.")])
choice("signif", "Какие из посчитанных корреляций значимы на уровне 99.9 %",
       "Which of the computed correlations are significant at the 99.9 % level", [
    ("all", "только для всей выборки", "only the whole sample"),
    ("mid", "только для диапазона 6000–9000 K", "only the range 6000–9000 K"),
    ("both", "обе", "both"),
    ("no", "ни одна", "neither")], "both")
answer("k", "Угловой коэффициент k прямой TeffGAIA = k · TeffTESS", "Slope k of the line TeffGAIA = k · TeffTESS", "",
       "k", tol=0.01,
       mistakes=[("np.sum(x * y) / np.sum(x**2)",
                  "Прямая проведена по всей выборке. Нужны звёзды, у которых обе температуры от 6000 до 9000 K.",
                  "The line is fitted to the whole sample. Use stars with both temperatures between 6000 and 9000 K."),
                 ("np.polyfit(x[mid], y[mid], 1)[0]",
                  "Похоже на наклон прямой со свободным членом. По условию прямая проходит через начало координат.",
                  "This looks like the slope of a line with an intercept. The line must pass through the origin.")])

step("data", "Температуры TESS и GAIA прочитаны из файла", "TESS and GAIA temperatures read from the file",
     ["r_all", "cold"], array="y")
step("mid", "Отбор звёзд с обеими температурами 6000–9000 K", "Stars with both temperatures between 6000 and 9000 K",
     ["r_mid", "k"], value="mid.sum()", rel=0.001, array="y[mid]")
step("r", "Коэффициент корреляции посчитан", "Correlation coefficient computed", ["r_all", "r_mid", "signif"],
     values=["np.corrcoef(x, y)[0, 1]", "np.corrcoef(x[mid], y[mid])[0, 1]"], rel=0.01)
step("t", "Величина t или вероятность P случайной корреляции", "The value t or the probability P of a chance correlation",
     ["signif"], values=["t", "6.4666", "P", "1.16e-9"], rel=0.012)
step("cut", "Проверка, есть ли звёзды холоднее 6000 K", "Check for stars cooler than 6000 K", ["cold"],
     values=["x.min()", "y.min()"], rel=0.0002, code=r"<=?\s*(6000|6e3|6_000)")
step("scatter", "Диаграмма рассеяния температур", "Scatter plot of the temperatures", ["k"], plot="scatter")

plot("scatter", "Диаграмма рассеяния (TeffTESS, TeffGAIA)", "Scatter plot (TeffTESS, TeffGAIA)", ["points"],
     x=("x[mid]", "TeffTESS, K", ["tess", "tefftess", "ttess"]),
     y=("y[mid]", "TeffGAIA, K", ["gaia", "teffgaia", "tgaia"]), required=True)
