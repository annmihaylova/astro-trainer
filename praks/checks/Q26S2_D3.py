N = ["n", "число", "количеств", "кол-во", "number", "count", "вспыш", "flares", "частота"]
DUR = ["длительн", "duration", "t", "Δt", "τ", "время", "time", "мин", "минуты", "min", "minutes"]
CLASSES = [(c, c, c) for c in "BCMX"]

choice("most", "Самый частый класс вспышек", "Most frequent flare class", CLASSES, "C", weight=0.5)
choice("least", "Самый редкий класс вспышек", "Rarest flare class", CLASSES, "X", weight=0.5)
answer("med", "Медианная длительность вспышки", "Median flare duration", "мин|min", "med", tol=1, astropy="min",
       mistakes=[("df['dur'].mean()", "Похоже на среднее: у распределения длинный хвост, поэтому медиана меньше.",
                  "This looks like the mean: the distribution has a long tail, so the median is smaller."),
                 ("((df['peak_time'] - df['start_time']).dt.total_seconds() / 60).median()",
                  "Похоже на время от начала до максимума: длительность считается до окончания вспышки.",
                  "This looks like the time from start to peak: the duration runs to the end of the flare.")])
choice("corr", "Связь мощности вспышки с длительностью", "Relation between flare power and duration", [
    ("strong", "сильная: по длительности можно предсказать поток", "strong: the flux can be predicted from the duration"),
    ("weak", "слабая положительная, разброс велик", "weak positive, with a large scatter"),
    ("negative", "отрицательная: мощные вспышки короче", "negative: powerful flares are shorter"),
    ("none", "связи нет", "no relation")], "weak")
names("regions", "Пять областей с наибольшим числом вспышек", "Five regions with the most flares",
      [[str(n), str(10000 + n), f"AR{n}", f"AR{10000 + n}", f"{n}.0"] for n in (4274, 4246, 4294, 4168, 4100)])
numbers("strong", "Число вспышек M и X вместе в каждой из этих областей", "Number of M and X flares together in each of these regions",
        "", "table['M'].values + table['X'].values", rel=0, tol=0.01, any_order=True)
answer("share", "Доля вспышек классов M и X", "Share of M and X flares", "%", "100 * f", tol=0.5, accept=[("f", 0.005)])

step("counts", "Число вспышек в каждом классе", "Number of flares in each class", ["most", "least", "share"],
     values=["counts['C']", "counts['M']", "counts['B']"], rel=0)
step("dur", "Длительности вспышек", "Flare durations", ["med", "corr"], array="df['dur']", plot="dur")
step("scatter", "График потока от длительности или коэффициент корреляции",
     "Plot of flux against duration or a correlation coefficient", ["corr"], plot="flux", code=r"spearmanr|pearsonr|corrcoef|\.corr\(")
step("per_region", "Подсчёт вспышек по областям", "Counting flares by region", ["regions", "strong"],
     values=["table['всего'].iloc[0]", "table['всего'].iloc[1]"], rel=0,
     code=r"""region["']?\]?\)?[^\n]*value_counts|groupby\([^\n]*region|Counter|return_counts""")
step("mx", "Отбор вспышек классов M и X", "Selecting M and X flares", ["strong", "share"], values=["Ns"], rel=0,
     code=r"""isin\(\[["']M["']|==\s*["']M["']|["']MX["']""")

# Without data: the order of the classes on the axis is free.
plot("classes", "Число вспышек по классам", "Number of flares by class", ["hist"],
     x=(None, "класс вспышки|flare class", ["класс", "class", "letter"]), y=(None, "число вспышек|number of flares", N),
     required=True)
plot("dur", "Гистограмма длительностей", "Histogram of durations", ["hist"],
     x=(None, "длительность, мин|duration, min", DUR), y=(None, "число вспышек|number of flares", N),
     hist="df['dur']", required=True)
plot("flux", "Максимальный поток от длительности", "Peak flux against duration", ["points"],
     x=("df['dur']", "длительность, мин|duration, min", DUR),
     y=("df['flux']", "поток F, Вт/м²|flux F, W/m²", ["f", "поток", "flux", "интенсивн", "мощност"]),
     log=(True, True), required=True)
