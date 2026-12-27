answer("H", "Высота труб ТЭЦ", "Height of the power plant chimneys", "м|m", "H", tol=9, astropy="m",
       mistakes=[("H - h0", "Похоже, что не прибавлена высота места съёмки, 40 м.",
                  "It looks like the height of the observing site, 40 m, is not added.")])
answer("phase", "Фазовый угол Луны", "Phase angle of the Moon", "°", "180 - psi", tol=2, astropy="deg",
       mistakes=[("psi", "Это угловое расстояние между Луной и Солнцем на небе. Фазовый угол Луны почти равен 180° минус это расстояние.",
                  "This is the angular distance between the Moon and the Sun in the sky. The phase angle is almost 180° minus this distance.")])
answer("p", "Доля «горящих» окон (от 0 до 1)", "Fraction of glowing windows (from 0 to 1)", "", "p", tol=0.1)
answer("sigma", "Среднеквадратичная угловая ошибка установки окон", "RMS angular error of the window installation", "°", "sigma",
       tol=0.08, formula=("0.267 / sqrt(2 * pi) / p", {"p": "p"}), astropy="deg",
       mistakes=[("2 * sigma", "Лишний множитель 2: при повороте окна на ε луч поворачивается на 2ε.",
                  "An extra factor of 2: when a window turns by ε, the ray turns by 2ε.")])

step("scale", "Масштаб снимка", "Scale of the photo", ["H", "phase"],
     values=["f", "f * np.pi / 180", "np.degrees(1 / f)", "3600 * np.degrees(1 / f)", "1 / f"], rel=0.02)
step("dist", "Расстояние до ТЭЦ", "Distance to the power plant", ["H"], values=["d_tec", "d_tec / 1e3"], rel=0.015)
step("alpha", "Угловая высота труб", "Angular height of the chimneys", ["H"],
     values=["np.degrees((tree2 - chim_top) / f)", "alpha", "(tree2 - chim_top) / f", "np.radians(alpha)"], rel=0.05)
step("az", "Азимуты Солнца и Луны или их разность", "Azimuths of the Sun and the Moon or their difference", ["phase"],
     values=["A_sun", "A_moon", "A_moon - A_sun"], rel=0.008)
step("psi", "Угловое расстояние между Солнцем и Луной", "Angular distance between the Sun and the Moon", ["phase"],
     values=["psi", "np.radians(psi)"], rel=0.012, code=r"arccos|acos|\.separation\(")
step("count", "Подсчёт горящих окон и всех окон", "Counts of glowing windows and all windows", ["p", "sigma"],
     values=["n_all", "n_glow"], rel=0.05)
step("rho", "Солнце видно в окне, если отклонение не больше половины его углового радиуса",
     "The Sun is seen in a window if the deviation is at most half of its angular radius", ["sigma"],
     values=["rho", "rho / 2", "np.radians(rho)", "np.radians(rho / 2)"], rel=0.015)
step("gauss", "Доля окон как интеграл нормального распределения", "The fraction as an integral of the normal distribution",
     ["sigma"], code=r"2\s*\*\s*(np\.|math\.)?pi|norm\.|\berf|\bquad\(")
