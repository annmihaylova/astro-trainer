N = ["n", "число", "количеств", "кол-во", "number", "count", "галактик", "galaxies", "объект", "частота"]
Z = ["z", "красн", "redshift"]

answer("spirals", "Число спиральных галактик в каталоге", "Number of spiral galaxies in the catalog", "",
       "((T >= 1) & (T <= 9)).sum()", rel=0.015, weight=3,
       mistakes=[("cat['type'].str.strip().str[0].isin(list('123456789')).sum()",
                  "Похоже, взят только первый символ кода: в счёт попали типы 10, 15, 20, 98.",
                  "It seems only the first character of the code was used: types 10, 15, 20 and 98 were counted."),
                 ("cat['type'].str.strip().isin(list('123456789')).sum()",
                  "Похоже, учтены только коды из одной цифры, а такие коды, как 3A2s, пропущены.",
                  "It seems only one-digit codes were counted, and codes such as 3A2s were missed.")])

step("types", "Числовой код типа, отделённый от букв", "Numeric type code separated from the letters", ["spirals"],
     array="T", code=r"extract\(|re\.(match|search|findall|compile)")
step("subtypes", "Число галактик хотя бы одного спирального подкласса", "Number of galaxies of at least one spiral subtype",
     ["spirals"], values=[f"(T == {k}).sum()" for k in range(1, 10)], rel=0,
     code=r"[<>]=?\s*(1|9|0|10)\b|between|isin|range\(1,\s*10\)")

for key, cut, ru, en in (("z_all", "np.isfinite(Kt)", "все объекты", "all objects"),
                         ("z_11", "Kt < 11", "Ktmag < 11.00", "Ktmag < 11.00"),
                         ("z_9", "Kt < 9", "Ktmag < 9.00", "Ktmag < 9.00")):
    plot(key, "Гистограмма красных смещений: " + ru, "Redshift histogram: " + en, ["hist"],
         x=(None, "красное смещение z|redshift z", Z), y=(None, "число галактик|number of galaxies", N),
         hist=f"z[{cut}]", required=True)
plot("puck", "«Хоккейная шайба»", "Hockey puck plot", ["points"],
     x=("X[puck]", "X = cz·cos b·cos l, км/с|X = cz·cos b·cos l, km/s", ["x", "cz", "центр", "center"]),
     y=("Y[puck]", "Y = cz·cos b·sin l, км/с|Y = cz·cos b·sin l, km/s", ["y", "cz", "вращен", "rotation"]), required=True)
# As a distribution over |b|: the points may stand at the middle or at the edge of a band.
# All four magnitude limits have nearly the same shape, the density scale is not compared.
plot("dens", "Плотность галактик от |b| для четырёх ограничений Ktmag", "Galaxy density against |b| for the four Ktmag limits",
     ["points", "line", "hist"],
     x=(None, "галактическая широта |b|, °|galactic latitude |b|, °", ["b", "широт", "latitude"]),
     y=(None, "галактик на кв. градус|galaxies per sq. degree",
        ["галактик", "плотност", "galaxies", "density", "σ", "Σ", "n", "ρ", "число", "number", "объект"]),
     hist="np.concatenate([np.linspace(b1, b1 + 5, int(1000 * n)) for b1, n in "
          "zip(edges[:-1], np.histogram(absb[Kt < 12], bins=edges)[0] / S)])",
     required=True, any_order=False)
