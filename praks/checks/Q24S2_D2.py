numbers("m", "2. Звёздная величина цели на снимках 1–5 по порядку", "2. Target magnitude on images 1–5 in order",
        "зв. вел.|mag", "m", tol=0.25, rel=0, weight=2)
answer("mean", "3. Средняя видимая звёздная величина цели", "3. Mean apparent magnitude of the target",
       "зв. вел.|mag", "m.mean()", tol=0.15, accept=["-2.5 * np.log10(np.mean(10 ** (-0.4 * m)))"])
answer("d", "3. Расстояние до NGC 3201", "3. Distance to NGC 3201", "кпк|kpc", "d / 1000", rel=0.1, astropy="kpc",
       formula=("10 ** (0.2 * (mean - 0.58 - 0.25) + 1) / 1000", {"mean": "m.mean()"}),
       mistakes=[(("10 ** (0.2 * (m.mean() - M + A) + 1) / 1000", 0.1),
                  "Похоже, что поглощение учтено с обратным знаком.",
                  "It looks like the extinction has the opposite sign.")])
choice("nobg", "4. Оценка расстояния, если не вычитать фон", "4. Distance estimate without background subtraction",
       options=[("more", "увеличится", "increases"), ("less", "уменьшится", "decreases"),
                ("same", "не изменится совсем", "does not change at all")], right="less")

step("bg", "Фон вокруг звёзд", "Background around the stars", ["m", "nobg"],
     values=["np.median(img[1][668:868, 860:1060])", "np.median(img[3][190:420, 205:435])",
             "np.median(img[5][709:909, 641:841])"], rel=0.02,
     code=r"sigma_clip|median|Background|annulus|sep\.")
step("pogson", "Формула Погсона относительно калибровочной звезды", "Pogson's formula relative to the reference star",
     ["m", "nobg"], code=r"2\.5\s*\*\s*(np\.|math\.)?(log10|lg)")
step("cut", "Вырезаны указанные фрагменты", "The given fragments are cut out", ["m"], array="cut.mean(axis=0)",
     code=r"\[[^\],]*:[^\],]*,[^\],]*:[^\],]*\]|Cutout2D")
step("one", "Величина цели хотя бы на одном снимке", "Target magnitude on at least one image", ["m", "mean"],
     values=["m[0]", "m[1]", "m[2]", "m[3]", "m[4]"], tol=0.1)
step("modulus", "Расстояние из модуля расстояния с поглощением", "Distance from the modulus with extinction", ["d"],
     code=r"10\s*\*\*.*(0?\.2|/\s*5)|10\s*\*\*.*\+\s*1\)")
step("avg", "Среднее по пяти снимкам", "Mean over the five images", ["mean", "d"],
     values=["m.mean()", "-2.5 * np.log10(np.mean(10 ** (-0.4 * m)))"], tol=0.05)
