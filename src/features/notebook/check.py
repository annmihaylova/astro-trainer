# Проверка прака. Работает в том же Python, что и код ученика,
# поэтому видит его переменные и графики.
#
# Порядок такой: сначала итоговые ответы и графики. Если ответ неверный
# или его нет, ищем в работе промежуточные величины решения и смотрим,
# согласован ли ответ с другими ответами: тогда формула верна, а ошибка
# раньше. Что с чем сравнивать, лежит в check.json задачи, его собирает
# praks/tools/build_checks.py.
#
# Наружу уходят коды, а не фразы: слова на двух языках — в checkText.ts.
import json
import math
import re
import sys

# Постоянные у всех свои, поэтому по умолчанию хватает 5 %.
REL = 0.05
# Промежуточную величину ищем среди всех чисел, тут допуск строже.
STEP_REL = 0.02
# Сколько стоит неверный ответ при полностью верном ходе решения.
STEPS_SHARE = 0.6
FORMULA_SHARE = 0.7

FACTORS = [
    (2, "2"), (3, "3"), (4, "4"), (math.pi, "π"), (2 * math.pi, "2π"),
    (4 * math.pi, "4π"), (math.log(10), "ln 10"), (math.sqrt(2), "√2"),
    (180 / math.pi, "deg"), (15, "15"), (24, "24"), (60, "60"),
    (365.25, "365.25"), (3600, "3600"), (86400, "86400"),
    (206265, "206265"), (3.0857e13, "pc"), (1.496e8, "au"),
]

THOUSANDS = [("тыс|thousand", 1e3), ("млн|миллион|million", 1e6),
             ("млрд|миллиард|billion", 1e9)]

# В каких единицах ещё мог быть построен график или посчитан столбец.
SCALES = [
    1, -1, 180 / math.pi, math.pi / 180, 15, 1 / 15, 1e3, 1e-3, 1e6, 1e-6,
    60, 1 / 60, 3600, 1 / 3600, 24, 1 / 24, 86400, 1 / 86400,
    365.25, 1 / 365.25, 100, 0.01, 1.496e11, 1 / 1.496e11,
    3.0857e16, 1 / 3.0857e16, 3.0857e19, 1 / 3.0857e19,
]
UNITS = [scale for scale in SCALES if scale > 0]


# --- числа ---------------------------------------------------------------

def to_float(value, unit=None):
    """Число из int, float, numpy и astropy; иначе None."""
    if value is None or isinstance(value, (bool, str, bytes, complex)):
        return None
    if unit and hasattr(value, "to") and hasattr(value, "unit"):
        try:
            value = value.to(unit)
        except Exception:
            pass
    if hasattr(value, "unit") and hasattr(value, "value"):
        value = value.value
    try:
        if getattr(value, "size", 1) != 1:
            return None
        number = float(value.item() if hasattr(value, "item") else value)
    except Exception:
        return None
    return number if math.isfinite(number) else None


def to_array(value):
    """Одномерный массив чисел из списка, numpy, pandas и astropy; иначе None."""
    np = sys.modules.get("numpy")
    if np is None or isinstance(value, (str, bytes, dict, set)):
        return None
    if hasattr(value, "unit") and hasattr(value, "value"):
        value = value.value
    try:
        if hasattr(value, "filled"):
            value = value.filled(np.nan)
        array = np.asarray(value)
        if array.dtype.kind not in "iuf" or array.ndim != 1:
            return None
        return array.astype(float)
    except Exception:
        return None


def is_close(value, target, rel=REL, tol=0.0):
    return abs(value - target) <= max(tol, rel * abs(target)) + 1e-12


SUPERSCRIPTS = str.maketrans("⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺", "0123456789-+")


def clean_text(text):
    text = text.strip().replace("−", "-").replace("–", "-").replace("\u00a0", " ")
    text = re.sub(r"[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+",
                  lambda found: "**" + found[0].translate(SUPERSCRIPTS), text)
    text = text.replace("·", "*").replace("×", "*").replace("^", "**")
    text = re.sub(r"^\s*[~≈=]\s*", "", text)
    # погрешность ответа не проверяем
    return re.split(r"±|\+/-|\+-(?=\s*\d)", text)[0].strip()


def join_digits(text):
    return re.sub(r"(?<![\d.,])\d{1,3}(?: \d{3})+(?!\d)",
                  lambda found: found[0].replace(" ", ""), text)


def parse_number(text, scope, unit=None):
    """Число, выражение или имя переменной из ноутбука. None — не прочиталось."""
    text = clean_text(text)
    if not text:
        return None
    if "(" not in text and "[" not in text:
        # 383 000 и 1,000,000 — разряды, а 3,83 — десятичная запятая
        text = join_digits(text)
        text = re.sub(r"(?<![\d.,])\d{1,3}(?:,\d{3}){2,}(?!\d)",
                      lambda found: found[0].replace(",", ""), text)
        text = re.sub(r"(?<=\d),(?=\d)", ".", text)
    # 05 и 007 питон не читает
    source = re.sub(r"(?<![\w.])0+(?=\d)", "", text)
    try:
        return to_float(eval(source, dict(scope)), unit)
    except BaseException:
        pass
    # 8h08m, 8:08:30, 37°48'
    parts = re.fullmatch(
        r"([-+]?)(\d+)\s*[hч:°d]\s*(?:(\d+(?:\.\d+)?)\s*[mм:'′]?\s*)?"
        r"(?:(\d+(?:\.\d+)?)\s*[sс\"″]?)?", text)
    if parts and parts[3]:
        number = (float(parts[2]) + float(parts[3]) / 60
                  + float(parts[4] or 0) / 3600)
        return -number if parts[1] == "-" else number
    # 27.3 сут
    found = re.match(
        r"[-+]?\d+(?:\.\d+)?(?:e[-+]?\d+)?(?:\s*\*\s*10\*\*\(?-?\d+\)?)?"
        r"(?=\s*[^\W\d_]|\s*[°%'\"′″])", text, re.I)
    if found:
        try:
            return to_float(eval(found[0]))
        except BaseException:
            return None
    return None


def parse_numbers(text, scope):
    """Список чисел через запятую, точку с запятой или пробел, либо массив."""
    try:
        value = eval(clean_text(text), dict(scope))
        # 1,5 — десятичная запятая, а x, y — две переменные
        if not isinstance(value, tuple) or "." in text \
                or re.search(r"(?<![\d.\w])[^\W\d]", text):
            array = value if isinstance(value, (list, tuple)) else to_array(value)
            if array is not None:
                numbers = [to_float(item) for item in array]
                if len(numbers) > 1 and None not in numbers:
                    return numbers
    except BaseException:
        pass
    text = text.replace("−", "-")
    # 14,67; 15,19 — десятичные запятые; 14.67, 15.19 — запятая делит
    if ";" in text:
        text = join_digits(text)
    if ";" in text or re.search(r"\d,\d+\s+[-\d]", text):
        text = re.sub(r"(?<=\d),(?=\d)", ".", text)
    text = re.sub(r"(?<=\d)\s*[–—]\s*(?=\d)|(?<=\d)(?:-|\s+-\s+)(?=\d)", " ", text)
    return [float(item) for item in
            re.findall(r"-?\d+(?:\.\d+)?(?:e[-+]?\d+)?", text, re.I)]


def find_factor(value, target):
    """Чем ответ отличается от верного: знаком, степенью десяти, множителем."""
    if value == 0 or target == 0:
        return None
    ratio = value / target
    if is_close(ratio, -1, 0.02):
        return {"code": "sign"}
    ratio = abs(ratio)
    power = round(math.log10(ratio))
    if power and is_close(ratio, 10.0 ** power, 0.02):
        return {"code": "power", "power": abs(power)}
    for factor, name in FACTORS:
        if is_close(ratio, factor, 0.01) or is_close(ratio, 1 / factor, 0.01):
            return {"code": "factor", "factor": name}
    return None


# --- что есть в работе ученика -------------------------------------------

def harvest(scope, printed):
    """
    Все числа и столбцы: из переменных, таблиц и напечатанного.
    Третьим в числе идёт источник: в больших таблицах случайные совпадения
    чаще, чем среди отдельных переменных.
    """
    scalars, arrays = [], []

    def take(name, value, depth=0):
        number = to_float(value)
        if number is not None:
            scalars.append((name, number, "table" if depth else "name"))
            return
        if isinstance(value, dict):
            items = list(value.items())
        elif hasattr(value, "colnames") or hasattr(value, "columns"):
            names = getattr(value, "colnames", None) or list(value.columns)
            items = [(key, value[key]) for key in names]
        elif getattr(getattr(value, "dtype", None), "names", None):
            items = [(key, value[key]) for key in value.dtype.names]
        elif getattr(value, "ndim", 1) == 2 and hasattr(value, "shape"):
            table = value if value.shape[1] <= 12 else value.T
            if table.shape[1] > 12:
                return
            items = [(i, table[:, i]) for i in range(table.shape[1])]
        else:
            items = None
        if items is not None:
            if depth < 2 and len(items) <= 60:
                for key, item in items:
                    take(f"{name}[{key!r}]", item, depth + 1)
            return
        array = to_array(value)
        if array is not None:
            if len(array) >= 5:
                arrays.append((name, array))
            if len(array) <= 40:
                scalars.extend((name, float(item), "table") for item in array
                               if math.isfinite(item))
        elif isinstance(value, (list, tuple)) and depth < 2 and len(value) <= 40:
            for item in value:
                take(name, item, depth + 1)

    for name, value in list(scope.items()):
        if name.startswith("_") or name == "display" or callable(value):
            continue
        if type(value).__name__ == "module":
            continue
        try:
            take(name, value)
        except Exception:
            # чужой тип данных не должен мешать проверке
            continue

    # в напечатанном числе важны хотя бы две значащие цифры
    for item in re.findall(r"-?\d+(?:\.\d+)?(?:e[-+]?\d+)?", printed, re.I):
        if len(re.sub(r"e.*|\D", "", item).strip("0")) >= 2:
            scalars.append(("", float(item), "print"))
    return scalars, arrays


QUANTILES = (0.1, 0.25, 0.5, 0.75, 0.9)


def array_signature(value):
    np = sys.modules["numpy"]
    array = to_array(value)
    array = array[np.isfinite(array)]
    return {"n": len(array),
            "q": [float(item) for item in np.quantile(array, QUANTILES)]}


def is_same_array(array, signature, free_length):
    np = sys.modules["numpy"]
    array = array[np.isfinite(array)]
    if len(array) < 5:
        return False
    if not free_length and abs(len(array) - signature["n"]) > 0.02 * signature["n"]:
        return False
    target = np.array(signature["q"])
    spread = target[-1] - target[0]
    if spread <= 0:
        return False
    found = np.quantile(array, QUANTILES)
    for scale in SCALES:
        # отрицательный множитель переворачивает порядок
        scaled = np.sort(found * scale)
        if np.all(np.abs(scaled - target) <= 0.03 * spread):
            return True
    return False


def is_among(scalars, target, window):
    """Есть ли такое число, если не считать случайных совпадений."""
    for source, luck in (("name", 0.5), ("print", 0.2), ("table", 0.1)):
        numbers = {number for _, number, kind in scalars if kind == source}
        size = abs(target) or 1
        near = sum(abs(number - target) < size / 2 for number in numbers)
        # сколько чужих чисел попало бы в допуск при такой густоте
        chance = near * 2 * window / size
        limit = window * min(1, luck / chance) if chance else window
        if any(abs(number - target) <= max(limit, 5e-4 * size)
               for number in numbers):
            return True
    return False


def find_step(step, scalars, arrays, code, plots):
    """Есть ли промежуточный результат в переменных, на графике или в коде."""
    for target in step.get("values", []):
        window = max(step.get("rel", STEP_REL) * abs(target), step.get("tol", 0))
        if is_among(scalars, target, window):
            return True
    if "array" in step:
        for name, array in arrays:
            if is_same_array(array, step["array"], step.get("anyLength")):
                return True
    if step.get("plot") and plots.get(step["plot"], {}).get("data", 0) >= 0.8:
        return True
    return bool(step.get("code") and re.search(step["code"], code))


# --- графики -------------------------------------------------------------

def describe_figure(fig):
    """Что нарисовано: подписи осей и данные, без самой картинки."""
    np = sys.modules["numpy"]
    result = []

    def flat(value):
        try:
            return np.ma.filled(np.ma.asarray(value, dtype=float), np.nan).ravel()
        except Exception:
            return np.array([])

    for ax in fig.axes:
        if ax.get_label() == "<colorbar>":
            continue
        series, caps = [], set()
        is_3d = hasattr(ax, "get_zlabel")

        def add(kind, x, y):
            x, y = flat(x), flat(y)
            if len(x) and len(x) == len(y):
                series.append({"kind": kind, "x": x, "y": y})

        for box in ax.containers:
            if type(box).__name__ == "ErrorbarContainer":
                caps.update(id(line) for line in box.lines[1])
            elif type(box).__name__ == "BarContainer" and len(box.patches):
                flat_bars = getattr(box, "orientation", "vertical") == "horizontal"
                edges = [(p.get_y(), p.get_y() + p.get_height(), p.get_width())
                         if flat_bars else
                         (p.get_x(), p.get_x() + p.get_width(), p.get_height())
                         for p in box.patches]
                series.append({"kind": "hist", "bars": sorted(edges),
                               "flat": flat_bars})
        for patch in ax.patches:
            name = type(patch).__name__
            if name == "StepPatch":
                heights, edges, _ = patch.get_data()
                series.append({"kind": "hist", "flat": False, "bars": [
                    (a, b, h) for a, b, h in zip(edges[:-1], edges[1:], heights)]})
            elif name == "Polygon" and len(patch.get_xy()) > 6:
                # plt.hist(..., histtype="step")
                xy = patch.get_xy()
                bars = [(a[0], b[0], a[1]) for a, b in zip(xy[:-1], xy[1:])
                        if b[0] > a[0] and a[1] == b[1]]
                if len(bars) > 2:
                    series.append({"kind": "hist", "flat": False, "bars": bars})
        for line in ax.lines:
            if id(line) in caps:
                continue
            if not is_3d and line.get_transform() != ax.transData:
                # axhline и axvline — вспомогательные
                continue
            x, y = line.get_data_3d()[:2] if is_3d else line.get_data(orig=False)
            has_marker = line.get_marker() not in (None, "", " ", "None")
            has_line = line.get_linestyle() not in (None, "", " ", "None")
            if has_line:
                add("line", x, y)
                series and series[-1].update(marked=has_marker)
            elif has_marker:
                add("points", x, y)
        for item in ax.collections:
            name = type(item).__name__
            if name == "Path3DCollection":
                add("points", *item._offsets3d[:2])
            elif name == "PathCollection":
                offsets = np.ma.filled(np.ma.asarray(item.get_offsets(), float), np.nan)
                add("points", offsets[:, 0], offsets[:, 1])
            elif name in ("QuadMesh", "PolyQuadMesh", "PolyCollection") \
                    or "ContourSet" in name:
                series.append({"kind": "image"})
        if ax.images:
            series.append({"kind": "image"})
        if not series:
            continue

        def label(axis):
            own = getattr(ax, f"get_{axis}label")()
            if own.strip():
                return own
            # общая подпись у ряда графиков
            shared = getattr(ax, f"get_shared_{axis}_axes")().get_siblings(ax)
            others = [getattr(item, f"get_{axis}label")() for item in shared]
            common = getattr(fig, f"_sup{axis}label", None)
            return next((item for item in others if item.strip()),
                        common.get_text() if common else "")

        result.append({
            "x": label("x"), "y": label("y"),
            # на картах всего неба подписи осей не нужны
            "isMap": ax.name not in ("rectilinear", "3d"),
            "series": series,
        })
    return result


GREEK = {
    "α": "alpha", "β": "beta", "γ": "gamma", "δ": "delta", "ε": "epsilon",
    "η": "eta", "θ": "theta", "λ": "lambda", "μ": "mu", "ν": "nu", "ξ": "xi",
    "π": "pi", "ϖ": "varpi", "ρ": "rho", "σ": "sigma", "τ": "tau", "φ": "phi",
    "ϕ": "phi", "χ": "chi", "ψ": "psi", "ω": "omega", "Ω": "omega", "Δ": "delta",
}


def label_words(label):
    for letter, name in GREEK.items():
        label = label.replace(letter, f" {name} ")
    label = re.sub(r"\\(?:mathrm|mathfrak|rm|text|it|left|right|frac|mathcal|,|;)",
                   " ", label)
    label = label.lower().replace("ё", "е").replace("var", "")
    return re.findall(r"[^\W_]+", re.sub(r"[\\${}^]", " ", label))


def is_label_right(label, expected):
    """Короткое обозначение ищем целым словом, длинное — по началу слова."""
    words = label_words(label)
    joined = " ".join(words)
    for item in expected:
        parts = label_words(item)
        wanted = " ".join(parts)
        if not wanted:
            continue
        if len(wanted) <= 3:
            if re.search(rf"(?<!\w){re.escape(wanted)}(?!\w)", joined) \
                    or wanted in joined.replace(" ", "|").split("|") \
                    or "".join(parts) in words:
                return True
        elif re.search(rf"(?<!\w){re.escape(wanted)}", joined):
            return True
    return False


def distances(points, series, reach):
    """От каждой точки эталона до ближайшей точки или отрезка на графике."""
    np = sys.modules["numpy"]
    best = np.full(len(points), np.inf)
    for x, y, is_line in series:
        if is_line and len(x) > 1:
            ax, ay = x[:-1], y[:-1]
            dx, dy = x[1:] - ax, y[1:] - ay
            length = dx * dx + dy * dy
            length[length == 0] = 1
            px, py = points[:, :1] - ax, points[:, 1:] - ay
            t = np.clip((px * dx + py * dy) / length, 0, 1)
            gap = np.hypot(px - t * dx, py - t * dy)
            if gap.size:
                best = np.fmin(best, np.min(np.where(np.isnan(gap), np.inf, gap), axis=1))
            continue
        # точек бывает сто тысяч: смотрим только на соседей по x
        starts = np.searchsorted(x, points[:, 0] - reach)
        ends = np.searchsorted(x, points[:, 0] + reach)
        for n, (start, end) in enumerate(zip(starts, ends)):
            if end > start:
                gap = np.hypot(x[start:end] - points[n, 0], y[start:end] - points[n, 1])
                gap = gap[~np.isnan(gap)]
                if gap.size:
                    best[n] = min(best[n], gap.min())
    return best


def thin_out(x, y, is_line, limit=2000):
    """Длинную кривую прореживаем, оставляя в каждом куске низ и верх."""
    np = sys.modules["numpy"]
    if len(x) <= 2 * limit:
        return x, y
    if not is_line:
        # точки сверяются поштучно, прореживать их нельзя
        return x, y
    size = -(-len(x) // limit)
    blocks = np.nan_to_num(y[:len(y) // size * size]).reshape(-1, size)
    starts = np.arange(len(blocks)) * size
    keep = np.unique(np.concatenate([
        starts + blocks.argmin(axis=1), starts + blocks.argmax(axis=1),
        [0, len(x) - 1]]))
    return x[keep], y[keep]


def match_points(plot, axes):
    """Доля точек эталона, которые есть на графике, и не перепутаны ли оси."""
    np = sys.modules["numpy"]
    target = np.array(plot["points"], dtype=float)
    logs = plot.get("log", [False, False])
    raw = [(*thin_out(item["x"], item["y"], item["kind"] == "line"),
            item["kind"] == "line")
           for item in axes["series"] if "x" in item]
    # профиль, нарисованный столбиками: берём их середины и высоты
    for item in axes["series"]:
        if item["kind"] == "hist" and len(item["bars"]) > 2:
            bars = np.array(item["bars"], dtype=float)
            sides = (bars[:, 0] + bars[:, 1]) / 2, bars[:, 2]
            raw.append((*(sides[::-1] if item.get("flat") else sides), True))
    if not raw:
        return 0.0, False

    low, high = np.quantile(target, 0.02, axis=0), np.quantile(target, 0.98, axis=0)
    size = np.where(high > low, high - low, np.maximum(np.abs(high), 1))
    goal = (target - low) / size
    mixed = np.column_stack([goal[:, 0], np.roll(goal[:, 1], len(goal) // 2)])

    free = plot.get("free", [None, None])

    def candidates(values, axis):
        """Единицы, в которых данные ученика ложатся на эталон."""
        fits = []
        if free[axis]:
            # дату считают от разного нуля, поток — в разных единицах:
            # совмещаем середины данных
            how, middle = free[axis]
            groups = [np.concatenate(values)] if len(values) > 1 else []
            groups += sorted(values, key=len, reverse=True)[:4]
            for group in groups:
                group = group[np.isfinite(group)]
                if len(group) < 5:
                    continue
                if how == "scale":
                    if np.median(group) * middle > 0:
                        fits.append(("same", middle / np.median(group)))
                    continue
                width = np.quantile(group, 0.95) - np.quantile(group, 0.05)
                for scale in UNITS:
                    if 0.5 < width * scale / size[axis] < 2:
                        fits.append(("same", scale, middle - np.median(group) * scale))
            return fits
        everything = np.concatenate(values)
        everything = everything[np.isfinite(everything)]
        if not len(everything):
            return fits
        for change in ("same", "log", "power"):
            # зеркальный график — другой график
            for scale in UNITS if change == "same" else (1,):
                if change == "log":
                    changed = np.log10(np.where(everything > 0, everything, np.nan))
                elif change == "power":
                    changed = 10.0 ** np.clip(everything, -300, 300)
                else:
                    changed = everything * scale
                if logs[axis]:
                    changed = np.log10(np.where(changed > 0, changed, np.nan))
                changed = (changed - low[axis]) / size[axis]
                changed = changed[np.isfinite(changed)]
                if not len(changed):
                    continue
                inside = min(changed.max(), 1) - max(changed.min(), 0)
                # данные занимают на эталоне заметную часть оси
                if inside > 0.3 and np.mean((changed > -1) & (changed < 2)) > 0.3:
                    fits.append((change, scale))
        return fits

    def convert(values, axis, how):
        change, scale, *shift = how
        if change == "log":
            values = np.log10(np.where(values > 0, values, np.nan))
        elif change == "power":
            values = 10.0 ** np.clip(values, -300, 300)
        else:
            values = values * scale + (shift[0] if shift else 0)
        if logs[axis]:
            values = np.log10(np.where(values > 0, values, np.nan))
        return (values - low[axis]) / size[axis]

    best = (0.0, False)
    with np.errstate(all="ignore"):
        for swapped in (False, True):
            first, second = [], []
            for x, y, is_line in raw:
                if swapped:
                    x, y = y, x
                if not is_line:
                    order = np.argsort(x)
                    x, y = x[order], y[order]
                first.append(x)
                second.append(y)
            for how_x in candidates(first, 0):
                for how_y in candidates(second, 1):
                    series = [(convert(x, 0, how_x), convert(y, 1, how_y), item[2])
                              for x, y, item in zip(first, second, raw)]
                    tol = plot.get("tol", 0.03)
                    # большинство вариантов отпадает по нескольким точкам
                    if len(goal) > 24 and np.mean(
                            distances(goal[::5], series, tol) < tol) < 0.2:
                        continue
                    gap = distances(goal, series, tol)
                    if np.mean(gap < tol) <= best[0]:
                        continue
                    chance = distances(mixed, series, tol)
                    # в густом облаке сосед найдётся и у чужой точки:
                    # сужаем допуск, пока случайные точки не отсеются
                    while np.mean(chance < tol) > 0.4 and tol > 0.0015:
                        tol /= 2
                    share = float(np.mean(gap < tol))
                    if share > best[0] + (0.05 if swapped else 0):
                        best = (share, swapped)
                        if share > 0.97:
                            return best
    return best


def match_hist(plot, axes):
    """Совпадает ли распределение с эталонным при любом числе столбиков."""
    np = sys.modules["numpy"]
    target = np.array(plot["hist"], dtype=float)
    levels = np.linspace(0, 1, len(target))
    best = (0.0, False)
    for item in axes["series"]:
        if item["kind"] == "hist":
            bars = np.array(item["bars"], dtype=float)
        elif 5 <= len(item.get("x", [])) <= 5000:
            # числа в бинах, нарисованные линией или точками
            x, y = item["x"], item["y"]
            step = np.diff(x)
            if not (np.all(step > 0) and step.max() < 1.01 * step.min()
                    and np.nanmin(y) >= 0):
                continue
            bars = np.column_stack([x - step[0] / 2, x + step[0] / 2, y])
        else:
            continue
        heights = np.nan_to_num(bars[:, 2])
        if heights.sum() <= 0:
            continue
        # density=True при разной ширине столбиков
        for weight in (heights, heights * (bars[:, 1] - bars[:, 0])):
            share = np.cumsum(weight) / weight.sum()
            for scale in UNITS:
                for edges in (bars[:, :2] * scale,
                              np.log10(np.abs(bars[:, :2]) + 1e-300),
                              10.0 ** np.clip(bars[:, :2], -300, 300)):
                    left, right = edges.min(), edges.max()
                    inside = np.interp(right, target, levels, 0, 1) \
                        - np.interp(left, target, levels, 0, 1)
                    if inside < 0.5:
                        continue
                    expected = np.interp(edges[:, 1], target, levels, 0, 1)
                    expected = (expected - np.interp(left, target, levels, 0, 1)) / inside
                    gap = float(np.max(np.abs(expected - share)))
                    # до 5 % расхождения дают края столбиков
                    fit = min(1.0, max(0.0, 1.25 - 5 * gap)) * min(1.0, inside / 0.9)
                    if fit > best[0]:
                        best = (fit, bool(item.get("flat")))
    return best


def is_known(plot):
    """Есть ли у графика эталонные данные или только подписи."""
    return "points" in plot or "hist" in plot


def check_plot(plot, figures):
    """Находит на страницах ученика лучший график для пункта plot."""
    best = None
    for cell, axes in figures:
        kinds = {item["kind"] for item in axes["series"]}
        # точки, соединённые линией, — это и точки, и линия
        if any(item.get("marked") for item in axes["series"]):
            kinds.add("points")
        x_right = is_label_right(axes["x"], plot["x"])
        y_right = is_label_right(axes["y"], plot["y"])
        if "points" in plot:
            data, swapped = match_points(plot, axes)
        elif "hist" in plot:
            data, swapped = match_hist(plot, axes)
        else:
            # сверить нечего, узнаём график по подписям
            data, swapped = (1.0 if x_right and y_right else 0.0), False
        known = is_known(plot)
        # слабое совпадение ничего не говорит о том, где какая ось
        swapped = swapped and data >= 0.5
        if swapped or not (x_right or y_right):
            crossed = (is_label_right(axes["y"], plot["x"]),
                       is_label_right(axes["x"], plot["y"]))
            # данные на месте, а подписи наоборот — это ошибка в подписях
            if swapped or all(crossed) and not (known and data >= 0.5):
                x_right, y_right = crossed
                swapped = True
                data = data if known else 1.0
        named = (x_right and y_right) and bool(set(plot["kinds"]) & kinds)
        if data < 0.5 and not named:
            continue
        rank = data + 0.2 * x_right + 0.2 * y_right \
            + 0.2 * bool(set(plot["kinds"]) & kinds)
        if best and rank <= best["rank"]:
            continue
        # подписи тех осей, где на самом деле лежат plot x и plot y
        sides = ("y", "x") if swapped else ("x", "y")
        labels = {"x": axes[sides[0]], "y": axes[sides[1]]}
        best = {
            "rank": rank, "cell": cell, "axes": axes, "data": round(data, 3),
            "kind": bool(set(plot["kinds"]) & kinds),
            "turned": swapped,
            "swapped": swapped and not plot.get("anyOrder", True),
            "x": "ok" if x_right or axes["isMap"] else
                 "wrong" if labels["x"].strip() else "missing",
            "y": "ok" if y_right or axes["isMap"] else
                 "wrong" if labels["y"].strip() else "missing",
        }
    return best


def plot_score(found):
    if not found:
        return 0.0
    data = 1.0 if found["data"] >= 0.8 else found["data"] * 0.5
    # без верных данных тип и подписи почти ничего не стоят
    rest = 0.2 * found["kind"] + 0.15 * (found["x"] == "ok") \
        + 0.15 * (found["y"] == "ok")
    return 0.5 * data * (0.5 if found["swapped"] else 1) + rest * max(data, 0.3)


# --- ответы --------------------------------------------------------------

def normal_name(text):
    return re.sub(r"[\W_]+", "", text.lower().replace("ё", "е"))


def check_answer(item, text, scope):
    """status: ok, wrong, empty или unread."""
    kind = item["kind"]
    if not text.strip():
        return {"status": "empty"}

    if kind == "choice":
        return {"status": "ok" if text in item["right"] else "wrong"}

    if kind == "names":
        given = [name for name in map(normal_name, re.split(r"[,;\n]", text)) if name]
        found = set()
        extra = 0
        for name in given:
            index = next((i for i, names in enumerate(item["names"])
                          if name in map(normal_name, names)), None)
            if index is None:
                extra += 1
            else:
                found.add(index)
        total = item.get("enough", len(item["names"]))
        result = {"status": "ok" if len(found) >= total and not extra else "wrong"}
        if result["status"] == "wrong":
            result.update(code="names", found=len(found), total=total, extra=extra)
        return result

    if kind == "numbers":
        numbers = parse_numbers(text, scope)
        if not numbers:
            return {"status": "unread"}
        best = 0
        for option in item["accept"]:
            target, tols = option["values"], option["tols"]
            pairs = list(zip(numbers, target, tols))
            if item.get("anyOrder"):
                left = list(numbers)
                hits = 0
                for goal, tol in zip(target, tols):
                    hit = next((n for n in left if abs(n - goal) <= tol), None)
                    if hit is not None:
                        left.remove(hit)
                        hits += 1
            else:
                hits = sum(abs(n - goal) <= tol for n, goal, tol in pairs)
            if hits == len(target) == len(numbers):
                return {"status": "ok"}
            best = max(best, hits)
        return {"status": "wrong", "code": "numbers", "found": best,
                "total": len(item["accept"][0]["values"])}

    value = parse_number(text, scope, item.get("astropyUnit"))
    if value is None:
        return {"status": "unread"}
    # 383 тыс, если тысяч нет в самой единице
    units = " ".join(item.get("unit", {}).values())
    for words, scale in THOUSANDS:
        if re.search(rf"\d\s*({words})", text, re.I) and not re.search(words, units, re.I):
            value *= scale
    for option in item["accept"]:
        if abs(value - option["value"]) <= option["tol"]:
            return {"status": "ok", "value": value}
    for mistake in item.get("mistakes", []):
        if abs(value - mistake["value"]) <= mistake["tol"]:
            return {"status": "wrong", "value": value, "code": "mistake",
                    "text": mistake["text"]}
    result = {"status": "wrong", "value": value}
    target = item["accept"][0]["value"]
    # порядок величины понятен и без подсказки про множитель
    result.update(find_factor(value, target) or {})
    if "code" not in result and target and abs(value / target - 1) < 0.15:
        result["code"] = "near"
    return result


def check_formula(item, result, values, scalars):
    """Верна ли формула, если подставить в неё числа самого ученика."""
    formula = item.get("formula")
    if not formula or result.get("value") is None:
        return False
    names = {name: getattr(math, name) for name in
             ("pi", "sqrt", "sin", "cos", "tan", "asin", "acos", "atan", "atan2",
              "log", "log10", "exp", "radians", "degrees")}
    needs = formula["needs"]

    def fits(inputs, rel):
        try:
            made = float(eval(formula["expr"], {"__builtins__": {"abs": abs}},
                              {**names, **inputs}))
        except Exception:
            return False
        return is_close(result["value"], made, rel)

    known = {need["id"]: values.get(need["id"]) for need in needs}
    if None not in known.values():
        return fits(known, 0.02)
    # неизвестное число ищем среди переменных, если оно одно
    missing = [need for need in needs if known[need["id"]] is None]
    if len(missing) != 1:
        return False
    need = missing[0]
    return any(
        need["value"] and 0.1 < number / need["value"] < 10
        and fits({**known, need["id"]: number}, 0.002)
        for name, number, _ in scalars if name)


# --- всё вместе ----------------------------------------------------------

def check_work(spec, answers, scope, figures, printed="", code=""):
    """
    spec     — check.json задачи;
    answers  — что вписано в поля, по id;
    figures  — [(ячейка, описание осей), ...] со всех запущенных ячеек.
    """
    scalars, arrays = harvest(scope, printed)

    # Импорт — ещё не шаг решения. А в комментарии бывает вывод формулы.
    code = re.sub(r"^\s*(?:from\s.+?\simport\s*\([^)]*\)|(?:from|import)\s.*)$",
                  "", code, flags=re.M)

    plots, used, seen = {}, [], set()
    # график, узнанный по данным, засчитываем ещё раз по одним подписям,
    # только если на нём есть и другая кривая
    for plot in sorted(spec["plots"], key=lambda item: not is_known(item)):
        left = figures if is_known(plot) else [
            item for item in figures if used.count(id(item[1])) < len(item[1]["series"])]
        found = check_plot(plot, left) if left else None
        plots[plot["id"]] = found or {}
        if found:
            if is_known(plot):
                used.append(id(found["axes"]))
            seen.add(id(found["axes"]))

    checked = {item["id"]: check_answer(item, answers.get(item["id"], ""), scope)
               for item in spec["answers"]}
    values = {key: result.get("value") for key, result in checked.items()}
    steps = {step["id"]: find_step(step, scalars, arrays, code, plots)
             for step in spec["steps"]}

    points = total = 0.0
    results = []
    for item in spec["answers"]:
        result = checked[item["id"]]
        weight = item.get("weight", 1)
        if result["status"] == "ok":
            share = 1.0
        else:
            own = [step for step in spec["steps"] if item["id"] in step["for"]]
            done = [step["id"] for step in own if steps[step["id"]]]
            result["done"] = done
            result["left"] = [step["id"] for step in own if step["id"] not in done]
            share = STEPS_SHARE * len(done) / len(own) if own else 0.0
            if result["status"] == "wrong" \
                    and check_formula(item, result, values, scalars):
                result["formula"] = True
                share = max(share, FORMULA_SHARE)
        total += weight
        points += weight * share
        results.append({"id": item["id"], **result})

    drawn = []
    for plot in spec["plots"]:
        found = plots[plot["id"]]
        if plot["required"]:
            total += 1
            points += plot_score(found)
        drawn.append({"id": plot["id"], **{
            key: value for key, value in found.items()
            if key not in ("rank", "axes")}})

    # Графики, которых нет в решении: проверяем хотя бы оси.
    others = [{"cell": cell, "x": bool(axes["x"].strip()), "y": bool(axes["y"].strip())}
              for cell, axes in figures
              if id(axes) not in seen and not axes["isMap"]]

    return {"score": round(100 * points / total) if total else 0,
            "answers": results, "plots": drawn, "others": others}


def check_json(spec, answers, scope, figures, printed, code):
    result = check_work(json.loads(spec), json.loads(answers), scope, figures,
                        printed, code)
    return json.dumps(result, ensure_ascii=False)
