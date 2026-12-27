choice("age", "Возраст скопления", "Age of the cluster",
       [("young", "молодое, десятки млн лет", "young, tens of Myr"),
        ("middle", "около 300 млн лет", "about 300 Myr"),
        ("old", "старое, несколько млрд лет или больше", "old, several Gyr or more")], "old")
# a black body is a rough model, small color excesses of either sign are fine
answer("E1", "Покраснение E(G_BP − G)", "Color excess E(G_BP − G)", "зв. вел.|mag", 0, tol=0.15)
answer("E2", "Покраснение E(G − G_RP)", "Color excess E(G − G_RP)", "зв. вел.|mag", 0, tol=0.15)
choice("ism", "Межзвёздная среда в направлении скопления", "Interstellar medium toward the cluster",
       [("dense", "плотная, поглощение в несколько величин", "dense, extinction of several magnitudes"),
        ("clear", "разреженная, поглощение мало", "thin, extinction is low"),
        ("blue", "среда делает звёзды голубее", "the medium makes the stars bluer")], "clear")

step("cmd", "Диаграмма цвет — величина", "Color-magnitude diagram", ["age"], plot="cmd")
step("sun", "Цвет чёрного тела с температурой Солнца", "Color of a black body with the solar temperature", ["age"],
     value="color('BP', 'G', 5800)[0]", tol=0.06)
step("bb", "Цвет чёрного тела G_BP − G от температуры", "Black-body color G_BP − G against temperature", ["E1", "ism"],
     plot="color", code=r"(?s)(exp|BlackBody|planck).*(BP|bp)")
step("stars", "Показатели цвета G − G_RP звёзд", "Color indices G − G_RP of the stars", ["E1", "E2", "ism"], array="GR")
step("cc", "Звёзды и чёрное тело на диаграмме двух цветов", "Stars and a black body on a color-color diagram", ["E1", "E2", "ism"],
     plot="cc")

TEFF = ["t", "температур", "temperature", "teff"]
# the zero point and energy or photon counting move the curve by up to 0.07
plot("color", "Цвет G_BP − G чёрного тела от температуры", "Black-body color G_BP − G against temperature", ["line", "points"],
     x=("np.geomspace(4000, 10000, 60)", "температура T, К|temperature T, K", TEFF),
     y=("color('BP', 'G', np.geomspace(4000, 10000, 60))", "G_BP − G", ["bp", "цвет", "color", "зв", "mag", "m", "величин"]),
     required=True, log=(True, False), tol=0.12, any_order=False)
# the curve depends on how the bolometric magnitude is defined: energy or photons
plot("bc", "Болометрическая поправка BC_G от температуры", "Bolometric correction BC_G against temperature", ["line", "points"],
     x=(None, "температура T, К|temperature T, K", TEFF),
     y=(None, "BC_G", ["bc", "поправк", "correction", "зв", "mag", "m", "величин"]), required=True)
plot("cmd", "Диаграмма цвет — величина скопления", "Color-magnitude diagram of the cluster", ["points"],
     x=("BG", "G_BP − G", ["bp", "цвет", "color"]),
     y=("cl['Gmag']", "видимая величина G|apparent magnitude G", ["g", "gmag", "величин", "зв", "блеск", "mag", "m"]),
     required=True, any_order=False)
plot("cc", "Диаграмма двух цветов", "Color-color diagram", ["points"],
     x=("BG", "G_BP − G", ["bp", "цвет", "color"]), y=("GR", "G − G_RP", ["rp", "цвет", "color"]))
