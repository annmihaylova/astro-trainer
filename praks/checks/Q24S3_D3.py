answer("phi", "Широта", "Latitude", "°", "np.degrees(phi)", tol=3, accept=["-np.degrees(phi)"], astropy="deg",
       mistakes=[((48.2, 1), "Похоже на локальный минимум подгонки: стоит запустить её из других начальных значений.",
                  "This looks like a local minimum of the fit: try other starting values.")])
choice("date", "Возможная дата, с точностью до нескольких дней", "Possible date, within several days", options=[
    ("eq", "21 марта или 23 сентября", "March 21 or September 23"),
    ("apr", "15 апреля или 28 августа", "April 15 or August 28"),
    ("may", "26 мая или 13 июля", "May 26 or July 13"),
    ("jun", "только 21 июня", "June 21 only"),
    ("oct", "25 октября или 17 февраля", "October 25 or February 17"),
    ("nov", "25 ноября или 12 января", "November 25 or January 12"),
    ("dec", "только 21 декабря", "December 21 only")], right=["may", "nov"])
answer("L", "Длина палки", "Length of the stick", "м|m", "L", rel=0.1, astropy="m")
answer("D", "Толщина (диаметр) палки", "Width (diameter) of the stick", "см|cm", "D * 100", rel=0.12, astropy="cm",
       mistakes=[("D * 50", "Похоже, что взят угловой радиус Солнца: нужен его угловой диаметр.",
                  "It looks like the angular radius of the Sun was used: its angular diameter is needed.")])

step("S", "Длина тени для каждой точки", "Shadow length at each point", ["phi", "L", "D"], array="S")
step("Smax", "Предельная длина полной тени", "Largest length of the full shadow", ["D"], value="S_max", rel=0.02)
step("sun", "Угловой размер Солнца", "Angular size of the Sun", ["D"],
     values=["rho", "2 * rho", 32 / 60, 16 / 60], rel=0.04)
step("alt", "Высота Солнца через широту, склонение и часовой угол",
     "Altitude of the Sun from latitude, declination and hour angle", ["phi", "L", "date"],
     code=r"(?s)sin\(.{0,40}sin\(.{0,80}cos\(.{0,40}cos\(.{0,40}cos\(")
step("shadow", "Длина тени через высоту Солнца", "Shadow length from the altitude of the Sun", ["phi", "L"],
     code=r"/\s*(np\.|math\.)?tan\(|(np\.|math\.)?(arctan2?|atan2?)\(")
step("decl", "Склонение Солнца", "Declination of the Sun", ["phi", "date"],
     values=["np.degrees(dec)", "-np.degrees(dec)", "dec", "-dec"], rel=0.05)
step("days", "Число дней от равноденствия или номер дня года", "Days from the equinox or the day of the year", ["date"],
     values=["dN", "79 + dN", "79 + 182.6 - dN", "79 + 182.6 + dN", "79 + 365.25 - dN"], rel=0.02)

plot("trace", "Положения конца тени", "Positions of the shadow tip", ["points", "line"],
     x=("x", "X, м|X, m", ["x"]), y=("y", "Y, м|Y, m", ["y"]))
