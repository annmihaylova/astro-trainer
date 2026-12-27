answer("k", "Наклон прямой lg D_HI = k · lg M_HI + b", "Slope of the line lg D_HI = k · lg M_HI + b", "", "k", tol=0.015,
       mistakes=[("1 / k", "Похоже, что оси перепутаны: это наклон зависимости массы от диаметра.",
                  "The axes seem to be swapped: this is the slope of mass against diameter.")])
answer("b", "Свободный член b этой прямой", "Intercept b of this line", "", "b", tol=0.15)
bad = "raw.dropna(subset=['MB', 'D25'])"
answer("r_size", "Коэффициент корреляции между M_B и lg(D₂₅/кпк)", "Correlation coefficient of M_B and lg(D₂₅/kpc)", "",
       "np.corrcoef(df.dropna(subset=['MB', 'D25'])['MB'], np.log10(df.dropna(subset=['MB', 'D25'])['D25']))[0, 1]", tol=0.02,
       mistakes=[(f"np.corrcoef({bad}['MB'], np.log10({bad}['D25']))[0, 1]",
                  "В таблице остались ошибочные значения M_B ≈ −127, их нужно убрать.",
                  "Wrong values M_B ≈ −127 are still in the table, remove them."),
                 ("np.corrcoef(df.dropna(subset=['MB', 'D25'])['MB'], df.dropna(subset=['MB', 'D25'])['D25'])[0, 1]",
                  "Корреляция посчитана с самим диаметром, а нужна с его логарифмом.",
                  "The correlation is computed with the diameter itself, but its logarithm is needed.")])
answer("r_dist", "Коэффициент корреляции между расстоянием и M_B", "Correlation coefficient of distance and M_B", "", "r", tol=0.03,
       accept=[("np.corrcoef(np.log10(d), M)[0, 1]", 0.03), ("g['d'].corr(g['MB'], method='spearman')", 0.02)],
       mistakes=[("np.corrcoef(raw.dropna(subset=['MB'])['d'], raw.dropna(subset=['MB'])['MB'])[0, 1]",
                  "В таблице остались ошибочные значения M_B ≈ −127, их нужно убрать.",
                  "Wrong values M_B ≈ −127 are still in the table, remove them.")])
choice("cause", "Чем объясняется связь расстояния и M_B", "What explains the relation between distance and M_B", [
    ("evolution", "далёкие галактики моложе и поэтому ярче", "distant galaxies are younger and therefore brighter"),
    ("absorption", "поглощением света по пути", "absorption of light on the way"),
    ("selection", "отбором: издалека видны только яркие галактики", "selection: only bright galaxies are seen from far away"),
    ("none", "связи нет", "there is no relation")], "selection")
choice("feature", "Особенность графика M_B от расстояния", "Feature of the plot of M_B against distance", [
    ("bright", "среди далёких галактик нет ярких", "there are no bright galaxies among the distant ones"),
    ("columns", "вертикальные столбики галактик на одном расстоянии и нет слабых далёких галактик",
     "vertical columns of galaxies at the same distance and no faint distant galaxies"),
    ("rows", "горизонтальные ряды галактик с одинаковой M_B", "horizontal rows of galaxies with the same M_B"),
    ("line", "все точки лежат вдоль одной узкой прямой", "all points lie along one narrow line")], "columns")

step("lg", "Логарифмы диаметров дисков HI", "Logarithms of the HI disk diameters", ["k", "b"], array="np.log10(df['DHI'])",
     code=r"log10")
step("fit", "График lg D_HI от lg M_HI", "Plot of lg D_HI against lg M_HI", ["k", "b"], plot="mass")
step("clean", "Значения M_B ≈ −127 убраны из таблицы", "Values M_B ≈ −127 removed from the table",
     ["r_size", "r_dist"], array="M", code=r"MB?\w*['\"]?\]?\s*(>=?|<=?)\s*-\s*\d\d")
step("formula", "Коэффициент корреляции посчитан", "Correlation coefficient computed", ["r_size", "r_dist"],
     values=["np.corrcoef(df['lgM'], np.log10(df['DHI']))[0, 1]", "np.corrcoef(np.log10(d), M)[0, 1]"], rel=0.005,
     code=r"corrcoef|pearsonr|\.corr\(|linregress|spearmanr")
step("dist", "График M_B от расстояния", "Plot of M_B against distance", ["r_dist", "cause", "feature"], plot="dist")
step("columns", "Расстояния, на которых собраны десятки галактик", "Distances shared by dozens of galaxies", ["feature"],
     code=r"value_counts|return_counts|Counter|hist\(")

plot("mass", "Диаметр диска HI от массы HI", "HI disk diameter against HI mass", ["points"],
     x=("x", "lg(M_HI/M⊙)", ["m", "mhi", "m hi", "lgm", "lg m", "log m", "log10 m", "масс", "mass"]),
     y=("y", "lg(D_HI/кпк)|lg(D_HI/kpc)", ["d", "dhi", "d hi", "lgd", "lg d", "log d", "log10 d", "диам", "diam", "размер", "size"]),
     required=True)
plot("dist", "M_B от расстояния", "M_B against distance", ["points"],
     x=("d", "расстояние d, Мпк|distance d, Mpc", ["d", "r", "lgd", "lg d", "log d", "расст", "dist"]),
     y=("M", "абсолютная величина M_B|absolute magnitude M_B", ["m", "mb", "m b", "абсол", "звездн", "величин", "mag", "abs"]),
     required=True, log=(True, False))
