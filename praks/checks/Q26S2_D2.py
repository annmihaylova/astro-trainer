answer("size", "Диаметр области, занимаемой скоплениями", "Diameter of the region with the clusters", "пк|pc",
       "dist.max()", rel=0.07, astropy="pc",
       mistakes=[("D.max()", "Похоже на радиус области: нужен диаметр.",
                  "This looks like the radius of the region: the diameter is needed.")])
choice("corr", "Связь числа звёзд с возрастом", "Relation between the number of stars and age", [
    ("up", "старые скопления заметно богаче", "older clusters are clearly richer"),
    ("down", "старые скопления заметно беднее", "older clusters are clearly poorer"),
    ("none", "заметной корреляции нет", "there is no noticeable correlation")], "none")
answer("pairs", "Число пар потенциально связанных скоплений", "Number of pairs of potentially bound clusters", "",
       "link.sum() // 2", weight=1.5,
       mistakes=[("((np.hypot(X[:, None] - X, Y[:, None] - Y) < lim) & off).sum() // 2",
                  "Похоже, расстояния взяты в проекции на плоскость (X, Y): нужна и координата Z.",
                  "It seems the distances were taken in projection on the (X, Y) plane: Z is needed too."),
                 ("((dist < 3 * np.maximum.outer(rt, rt)) & off).sum() // 2",
                  "Похоже, расстояние сравнивалось с большим из двух радиусов, а условие относится к каждому.",
                  "It seems the distance was compared with the larger radius, but the condition applies to each one.")])
answer("members", "Сколько скоплений входят хотя бы в одну пару", "Number of clusters in at least one pair", "",
       "link.any(axis=1).sum()", weight=0.5)
names("top", "Самое массивное скопление", "The most massive cluster", [["UPK 147", "147"]], weight=0.5)
answer("bound", "Число скоплений, связанных с самым массивным", "Number of clusters bound to the most massive one", "",
       "link[k0].sum()", weight=0.5)

step("xyz", "Декартовы координаты X, Y", "Cartesian coordinates X, Y", ["size", "pairs", "members", "bound"], array="X", plot="map")
step("z", "Координата Z", "Coordinate Z", ["pairs", "members", "bound"], array="Z")
step("dist", "Попарные расстояния между скоплениями", "Distances between clusters in pairs", ["size", "pairs", "members", "bound"],
     code=r"cdist|pdist|linalg\.norm|KDTree|\[:,\s*None|newaxis|for \w+ in range\([^\n]*\n(?:[^\n]*\n)?[^\n]*for \w+ in range")
step("rt", "Приливные радиусы", "Tidal radii", ["pairs", "members", "bound"], array="rt", plot="rt")
step("age", "Коэффициент корреляции или график N от возраста", "Correlation coefficient or plot of N against age", ["corr"],
     plot="age", code=r"spearmanr|pearsonr|corrcoef|kendalltau|\.corr\(")
step("argmax", "Наибольшая масса скопления", "Largest cluster mass", ["top", "bound"], values=["M.max()", "rt.max()", "3 * rt.max()"],
     rel=0.005, code=r"argmax|idxmax|nlargest|sort")
step("circles", "Окружности радиусом 3r_t на карте соседей", "Circles of radius 3r_t on the map of neighbors", ["bound"],
     code=r"Circle\(|Ellipse\(|EllipseCollection|cos\([^)]*\)\s*\*\s*3|3\s*\*\s*\w+[^\n]*\*\s*(np\.)?cos\(")

plot("map", "Карта скоплений на плоскости (X, Y)", "Map of the clusters on the (X, Y) plane", ["points"],
     x=("X", "X, пк|X, pc", ["x"]), y=("Y", "Y, пк|Y, pc", ["y"]), required=True)
plot("age", "Число звёзд от логарифма возраста", "Number of stars against log age", ["points"],
     x=("df['logAge']", "lg возраста|log age", ["возраст", "age", "logage", "lg t", "log t", "t", "τ"]),
     y=("df['Nc']", "число звёзд N|number of stars N", ["n", "nc", "число", "количеств", "number", "звезд", "stars"]),
     log=(False, True), required=True)
plot("rt", "Гистограмма приливных радиусов", "Histogram of tidal radii", ["hist"],
     x=(None, "приливной радиус r_t, пк|tidal radius r_t, pc", ["r", "rt", "приливн", "радиус", "tidal", "radius"]),
     y=(None, "число скоплений|number of clusters", ["n", "число", "количеств", "number", "count", "скоплен", "clusters", "частота"]),
     hist="rt", required=True)
