# X0 is given to 0.1 kpc, so 0.05 kpc is the real accuracy
answer("sgr", "Расстояние от Солнца до рукава Стрельца", "Distance from the Sun to the Sagittarius arm", "кпк|kpc",
       "np.hypot(*arm_xy(*arms['Стрельца'])[:2]).min()", tol=0.05, astropy="kpc",
       mistakes=[(6.7, "Это расстояние от рукава до центра Галактики.", "This is the distance from the arm to the Galactic center.")])
answer("per", "Расстояние от Солнца до рукава Персея", "Distance from the Sun to the Perseus arm", "кпк|kpc",
       "np.hypot(*arm_xy(*arms['Персея'])[:2]).min()", tol=0.05, astropy="kpc",
       mistakes=[(9.7, "Это расстояние от рукава до центра Галактики.", "This is the distance from the arm to the Galactic center.")])

step("spiral", "Радиусы рукавов по формуле спирали", "Arm radii from the spiral formula", ["sgr", "per"],
     code=r"exp\(.*tan|\*\*\s*\(.*tan|tan.*\n.*exp\(")
step("xy", "Переход к гелиоцентрическим X и Y", "Conversion to heliocentric X and Y", ["sgr", "per"], plot="scheme")
step("min", "Наименьшее расстояние до точек рукава", "Smallest distance to the points of the arm", ["sgr", "per"],
     code=r"min\(|minimize|argmin")

# only the part of the arms near the Sun: the range of λ is free
NEAR = "abs(lam) < np.radians(40)"
plot("scheme", "Схема рукавов в плоскости Галактики", "Arms in the Galactic plane", ["line", "points"],
     x=(f"np.concatenate([arm_xy(*arms[k])[0][{NEAR}] for k in arms])", "X, кпк|X, kpc", ["x"]),
     y=(f"np.concatenate([arm_xy(*arms[k])[1][{NEAR}] for k in arms])", "Y, кпк|Y, kpc", ["y"]), required=True)
# l from 0 to 180° looks the same for the 0...360° and -180...180° conventions
HALF = "(lam > np.radians(1)) & (lam < np.radians(50))"
L = f"np.concatenate([np.arctan2(arm_xy(*arms[k])[1], arm_xy(*arms[k])[0])[{HALF}] for k in arms])"
RR = f"np.concatenate([arm_xy(*arms[k])[2][{HALF}] for k in arms])"
plot("vr", "Лучевая скорость объектов рукавов от долготы l", "Radial velocity of arm objects against longitude l", ["line", "points"],
     x=(f"np.degrees({L})", "галактическая долгота l, °|Galactic longitude l, °", ["l", "ℓ", "долгот", "longitude", "λ"]),
     y=(f"(np.interp({RR}, rc.R, rc.V) * R0 / {RR} - Theta0) * np.sin({L})", "лучевая скорость, км/с|radial velocity, km/s",
        ["v", "vr", "v_r", "v_los", "лучев", "скорост", "radial", "velocity", "rv"]), required=True, tol=0.04, any_order=False)
