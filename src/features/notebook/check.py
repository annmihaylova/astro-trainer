# Проверка прака. Работает в том же Python, что и код ученика,
# поэтому видит его переменные и графики.
#
# Порядок такой: сначала итоговые ответы и графики. Ответы вписывать не
# нужно: ищем их среди переменных и в выводе ячеек (search_answer). Если
# ответа нет, ищем в работе промежуточные величины решения и смотрим,
# согласован ли ответ с другими ответами: тогда формула верна, а ошибка
# раньше. Что с чем сравнивать, лежит в check.json задачи, его собирает
# praks/tools/build_checks.py.
#
# Наружу уходят коды, а не фразы: слова на двух языках — в checkText.ts.
import ast
import json
import math
import re
from functools import lru_cache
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

# столько чисел без слов в выводе одной ячейки — уже таблица, а не ответы
DUMP = 30


def is_dump(text):
    """Напечатана ли таблица или длинный массив."""
    count = 0
    for line in text.splitlines():
        if len(re.findall(r"[^\W\d_]{2,}", line)) <= 1:
            count += len(re.findall(r"\d+(?:\.\d*)?", line))
            if count > DUMP:
                return True
    return False


# в записи постоянной бывают только эти имена: 8.1 * u.kpc, np.array([...])
PLAIN_NAMES = {"np", "numpy", "math", "u", "units", "const", "constants"}


def is_plain(node):
    """Числа, вписанные руками, в том числе 11 + 48 / 60 и список чисел."""
    if isinstance(node, ast.Call):
        name = getattr(node.func, "attr", getattr(node.func, "id", ""))
        return name in ("array", "asarray") and all(map(is_plain, node.args))
    if isinstance(node, ast.Attribute):
        return isinstance(node.value, ast.Name) and node.value.id in PLAIN_NAMES
    if isinstance(node, ast.BinOp):
        return is_plain(node.left) and is_plain(node.right)
    if isinstance(node, ast.UnaryOp):
        return is_plain(node.operand)
    if isinstance(node, (ast.List, ast.Tuple)):
        return all(map(is_plain, node.elts))
    return isinstance(node, ast.Constant)


def given_names(code):
    """
    Имена, в которых лежит не результат: данные из условия, вписанные
    в код числом, и счётчики циклов.
    """
    typed, made, counters = set(), set(), set()
    for line in code.splitlines():
        loop = re.match(r"\s*for\s+([\w\s,()]+?)\s+in\b", line)
        if loop:
            counters.update(re.findall(r"\w+", loop[1]))
            continue
        found = re.match(r"\s*([^\W\d]\w*(?:\s*,\s*[^\W\d]\w*)*)\s*([-+*/]?)=(?!=)", line)
        if not found:
            continue
        names = re.findall(r"\w+", found[1])
        try:
            value = ast.parse(line.strip()).body[0].value
        except (SyntaxError, IndexError, AttributeError):
            # выражение на несколько строк
            value = None
        plain = not found[2] and value is not None and is_plain(value)
        (typed if plain else made).update(names)
    return (typed - made) | (counters - made - typed)


def mark_sources(scalars, code):
    """
    Вписанному в условие числу не верим совсем, а одному из ряда
    mc1, mc2, mc3 — не больше, чем числу из таблицы.
    """
    given = given_names(code)
    family = {}
    for name, _, source in scalars:
        stem = re.fullmatch(r"(.*?[^\W\d])_?\d+", name)
        if source == "name" and stem:
            family.setdefault(stem[1], set()).add(name)
    crowd = {name for names in family.values() if len(names) > 2 for name in names}
    return [(name, number,
             "given" if source != "print" and re.split(r"\W", name)[0] in given
             else "table" if name in crowd else source)
            for name, number, source in scalars]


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
    for text in printed:
        source = "table" if is_dump(text) else "print"
        for item in re.findall(r"-?\d+(?:\.\d+)?(?:e[-+]?\d+)?", text, re.I):
            if len(re.sub(r"e.*|\D", "", item).strip("0")) >= 2:
                scalars.append(("", float(item), source))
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


# Доля случайных совпадений, с которой ещё можно мириться у шагов.
STEP_LUCK = {"name": 0.25, "print": 0.1, "table": 0.05}


def is_among(scalars, target, window):
    """Есть ли такое число, если не считать случайных совпадений."""
    for source, luck in STEP_LUCK.items():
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
    # logΣ — это два слова, а не одно
    label = re.sub(r"([A-Za-z])(?=[Α-Ωα-ω])", r"\1 ", label)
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


# столько отрезков кривой сверяется за один раз
BLOCK = 64


def distances(points, series, reach):
    """
    От каждой точки эталона до ближайшей точки или отрезка на графике.
    Дальше reach расстояние не нужно, там может остаться бесконечность.
    """
    np = sys.modules["numpy"]
    best = np.full(len(points), np.inf)
    for x, y, is_line in series:
        if is_line and len(x) > 1:
            # кривую сверяем кусками: каждому нужны только точки рядом с ним
            starts = np.arange(0, len(x) - 1, BLOCK)
            ends = np.minimum(starts + BLOCK, len(x) - 1)
            close = True
            for side, place in ((x, points[:, 0]), (y, points[:, 1])):
                low = np.fmin(np.fmin.reduceat(side, starts), side[ends])
                high = np.fmax(np.fmax.reduceat(side, starts), side[ends])
                close = close & (place >= low[:, None] - reach) & (
                    place <= high[:, None] + reach)
            for block in np.flatnonzero(close.any(axis=1)):
                start = starts[block]
                bx, by = x[start:start + BLOCK + 1], y[start:start + BLOCK + 1]
                near = np.flatnonzero(close[block])
                ax, ay = bx[:-1], by[:-1]
                dx, dy = bx[1:] - ax, by[1:] - ay
                length = dx * dx + dy * dy
                length[length == 0] = 1
                px, py = points[near, :1] - ax, points[near, 1:] - ay
                t = np.clip((px * dx + py * dy) / length, 0, 1)
                gap = np.hypot(px - t * dx, py - t * dy)
                best[near] = np.fmin(best[near], np.fmin.reduce(gap, axis=1))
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
    # логарифм бывает натуральным, а величины рисуют с минусом,
    # чтобы яркие звёзды были сверху
    titles = [plot[key]["ru"].lower() for key in ("xName", "yName")]
    units = [UNITS + [1 / math.log(10)] * bool(re.search(r"\b(lg|log)", title))
             + [-1] * bool(set(plot[axis]) & {"mag", "величин"})
             for axis, title in zip("xy", titles)]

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
            for scale in units[axis] if change == "same" else (1,):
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
            pairs = [(y, x) if swapped else (x, y) for x, y, _ in raw]
            fits_x = candidates([x for x, _ in pairs], 0)
            fits_y = candidates([y for _, y in pairs], 1)
            drawn = [(x, y, True) for (x, y), item in zip(pairs, raw) if item[2]]
            clouds = [pair for pair, item in zip(pairs, raw) if not item[2]]
            if clouds:
                # все точки разом, слева направо
                x, y = (np.concatenate(side) for side in zip(*clouds))
                order = np.argsort(x)
                order = order[np.isfinite(x[order])]
                drawn.append((x[order], y[order], False))
            sides_y = [[convert(y, 1, how) for _, y, _ in drawn] for how in fits_y]
            for how_x in fits_x:
                side_x = [convert(x, 0, how_x) for x, _, _ in drawn]
                for side_y in sides_y:
                    series = [(x, y, item[2])
                              for x, y, item in zip(side_x, side_y, drawn)]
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
    known = find_mistake(item, value)
    if known:
        return known
    for option in item["accept"]:
        if abs(value - option["value"]) <= option["tol"]:
            return {"status": "ok", "value": value}
    result = {"status": "wrong", "value": value}
    target = item["accept"][0]["value"]
    # порядок величины понятен и без подсказки про множитель
    result.update(find_factor(value, target) or {})
    if "code" not in result and target and abs(value / target - 1) < 0.15:
        result["code"] = "near"
    return result


# --- ответы, которые есть в самом коде -----------------------------------

# Во сколько раз единица больше основной в своей группе. Ученик мог
# посчитать расстояние в метрах, а в условии просят километры.
UNIT_GROUPS = [
    {"m": 1, "м": 1, "cm": 0.01, "см": 0.01, "mm": 1e-3, "мм": 1e-3, "km": 1e3, "км": 1e3,
     "au": 1.496e11, "а. е.": 1.496e11, "pc": 3.0857e16, "пк": 3.0857e16,
     "kpc": 3.0857e19, "кпк": 3.0857e19, "Mpc": 3.0857e22, "Мпк": 3.0857e22},
    {"s": 1, "с": 1, "min": 60, "мин": 60, "h": 3600, "ч": 3600, "d": 86400, "сут": 86400,
     "дни": 86400, "год": 3.15576e7, "млн лет": 3.15576e13, "Gyr": 3.15576e16,
     "млрд лет": 3.15576e16},
    {"deg": 1, "°": 1, "rad": 180 / math.pi, "угл. мин": 1 / 60, "arcsec": 1 / 3600,
     # прямое восхождение в часах
     "hourangle": 15,
     "mas": 1 / 3.6e6, "мс дуги": 1 / 3.6e6},
    {"kg": 1, "g": 1e-3, "solMass": 1.989e30, "M☉": 1.989e30, "M⊙": 1.989e30, "M⊕": 5.972e24},
    {"km/s": 1, "км/с": 1, "m/s": 1e-3, "м/с": 1e-3, "cm/s": 1e-5},
    {"J": 1, "Дж": 1, "erg": 1e-7, "эрг": 1e-7},
    {"%": 1, "доля": 100},
]


def unit_scales(item):
    """На что умножить число ученика, чтобы получить единицы ответа."""
    unit = item.get("astropyUnit", "").lower().replace("solmass", "solMass")
    for name in (item.get("astropyUnit"), unit, item.get("unit", {}).get("ru", "")):
        for group in UNIT_GROUPS:
            if name in group:
                return [1.0] + sorted({size / group[name] for size in group.values()} - {1.0})
    return [1.0]


COMMON_WORDS = {"чис", "числ", "для", "при", "как", "все", "что", "все", "num", "numb", "the",
                "for", "and", "with", "from", "знач", "вели"}


@lru_cache(maxsize=20000)
def words_of(text):
    """Основы слов: «в одной паре» и «в одну пару» — об одном."""
    stems = {word[:max(3, min(5, len(word) - 1))]
             for word in re.findall(r"[^\W\d_]{3,}", text.lower())}
    return frozenset(stems - COMMON_WORDS)


def count_common(words, title):
    """Сколько слов подписи есть в названии: «комет» и «кометам» — одно слово."""
    return sum(word in title or len(word) >= 4 and any(
        len(other) >= 4 and (other.startswith(word) or word.startswith(other))
        for other in title) for word in words)


NUMBER = r"(?<![\w.])-?\d+(?:\.\d+)?(?:e[-+]?\d+)?"
# порядок числа пишут отдельно: 2.2 ± 0.2 · 10^4
POWER = re.compile(r"\s*(?:(?:±|\+/-)\s*[\d.]+\s*)?[·×*]\s*10\s*(?:\^|\*\*)\s*\(?(-?\d+)")
# 383 041 и 383,041: разряды отделены
GROUPED = re.compile(r"(?<![\w.,])-?\d{1,3}(?:[ \u00a0\u202f,]\d{3})+(?![\d])(?:\.\d+)?")
ANGLE = re.compile(r"([-+]?)(\d+)([hd])\s?(\d+)m\s?([\d.]+)s")


def read_prints(printed):
    """Числа из вывода ячеек вместе со словами перед ними."""
    found = []
    for cell, text in printed:
        dump = is_dump(text)
        for line in text.splitlines()[:2000]:
            # 13.18 +/- 0.02 — то же, что 13.18 ± 0.02
            line = line.replace("+/-", "±")
            for item in ANGLE.finditer(line):
                value = int(item[2]) + int(item[4]) / 60 + float(item[5]) / 3600
                value *= (15 if item[3] == "h" else 1) * (-1 if item[1] == "-" else 1)
                found.append((line[:item.start()], value, cell, 6))
            for item in GROUPED.finditer(line):
                found.append((line[:item.start()],
                              float(re.sub(r"[^\d.-]", "", item[0])), cell, 6))
            end, last = 0, ""
            for item in re.finditer(NUMBER, line, re.I):
                label = line[end:item.start()]
                if last and not words_of(label) and "=" not in label:
                    # «от 0.6 до 1.75», «443 ± 1»: подпись стоит у первого числа
                    label = last + label
                last = label.replace("±", "")
                end = item.end()
                value = float(item[0])
                power = POWER.match(line, end)
                if power:
                    value *= 10.0 ** int(power[1])
                for word, size in THOUSANDS:
                    if re.match(rf"\s*(?:{word})", line[end:], re.I):
                        value *= size
                digits = re.sub(r"e.*|\D", "", item[0], flags=re.I).strip("0")
                # число из напечатанной таблицы ответом не назовёшь
                size = -1 if dump and not words_of(label) else len(digits)
                found.append((label, value, cell, size))
    return found


def is_about(label, item):
    """Подписано ли число так, что ясно: это тот самый ответ."""
    titles = item["name"]
    own = item["id"].replace("_", "")
    is_error = bool(re.search("погрешн|ошибка", titles["ru"].lower()))
    if "±" in label:
        # после ± стоит погрешность: её подпись — сама величина
        if not is_error:
            return False
        own = own.removeprefix("e").removeprefix("d")
        label = label.replace("±", "")
    names = re.findall(r"[^\W\d]\w*", label)
    names = names[:1] + names[-2:]
    # T_eff и T_planet — тоже T, но t0 — уже другая величина
    names = [name.replace("_", "") for name in names] + [
        name.split("_")[0] for name in names if len(name.split("_")[0]) == 1 == len(own)]
    # одну букву сверяем строго: m и M — разные величины
    if own and (own in names if len(own) == 1 else own.lower() in map(str.lower, names)):
        return True
    words = words_of(label)
    if not words:
        return False
    # moid5['e'] — это столбец e: имени таблицы для узнавания мало
    words |= set(re.findall(r"\['(\w{1,2})'\]", label))
    # одного общего слова хватает, если подпись вся из него и состоит
    return any(count_common(words, words_of(title))
               >= min(2, len(words), len(words_of(title)) or 2)
               for title in titles.values())


def answer_pool(scalars, prints):
    """Всё, что может быть ответом: (число, подпись, откуда, вид)."""
    result = [(number, name, {"name": name}, source)
              for name, number, source in scalars if name]
    # print(mc3) без слов: подпись — имя самой переменной
    owners = {}
    for name, number, source in scalars:
        if name and source != "table" or re.fullmatch(r"\w*\d", name):
            owners.setdefault(number, (name, source))
    for label, number, cell, size in prints:
        # одну цифру в выводе не отличить от номера, если рядом нет слов
        source = "table" if size < 0 else "print" if size > 1 else "digit"
        if source == "print" and not re.search(r"[^\W\d_]", label) and number in owners:
            label, source = owners[number]
            source = "print" if source == "name" else source
        result.append((number, label, {"cell": cell}, source))
    return result


# Насколько такому источнику можно верить: доля случайных совпадений.
LUCK = {"name": 0.2, "print": 0.2, "table": 0.03, "digit": 0, "given": 0}
# Число без подписи должно быть ближе к ответу, чем подписанное.
UNNAMED = 0.5


def find_number(item, target, tol, pool, scales=(1.0,)):
    """Самое убедительное число в пределах допуска; None — такого нет."""
    best = None
    size = abs(target)
    # ученик подписал другой ответ: случайному числу рядом уже не верим
    named = any(source in ("name", "print") and find_kind(number, target)
                and is_about(label, item) for number, label, _, source in pool)
    unnamed = tol * (0.1 if named else UNNAMED)
    # ноль и маленькое целое есть в любом коде: без подписи им не верим
    needs_label = size <= tol or (float(target).is_integer() and size <= 20)
    for scale in scales:
        for kind, luck in LUCK.items():
            numbers = [(number * scale, label, where)
                       for number, label, where, source in pool if source == kind]
            near = {number for number, _, _ in numbers if abs(number - target) < size / 2}
            # чем гуще рядом чужие числа, тем точнее должно быть совпадение
            chance = len(near) * 2 * tol / size if size else 1
            trust = luck if scale == 1 else luck / 10
            dense = tol * trust / chance if chance else tol
            # целое из таблицы совпадёт с целым ответом точно, но случайно
            lucky = luck < 0.1 and float(target).is_integer() and len(near) > trust * size
            for number, label, where in numbers:
                gap = abs(number - target)
                if gap > tol:
                    continue
                limit = min(unnamed, dense)
                # print(k): число вывели отдельно, значит, это ответ
                if not named and scale == 1 and "cell" in where and label.isidentifier():
                    limit = min(tol, dense, max(limit, 0.05 * size))
                about = is_about(label, item)
                if about and scale == 1 or kind != "given" and not (needs_label or lucky) and gap <= limit:
                    rank = (about, scale == 1, kind in ("name", "print"), -gap)
                    if best is None or rank > best[0]:
                        best = (rank, number, where, number / scale)
    return best and {"value": best[1], "from": best[2], "raw": best[3],
                     "rank": (best[0][0], best[0][1], best[0][3] / tol if tol else 0)}


def find_kind(number, target):
    """Похоже ли число на неточный ответ, а не на другую величину."""
    return target and 0.5 < number / target < 2


def find_mistake(item, value, share=1):
    """Известная ошибка, если число ближе к ней, чем к верному ответу."""
    for mistake in item.get("mistakes", []):
        gap = abs(value - mistake["value"])
        if gap <= mistake["tol"] * share and all(
                gap < 0.1 * abs(value - option["value"]) or
                abs(value - option["value"]) > option["tol"] for option in item["accept"]):
            return {"status": "wrong", "value": value, "code": "mistake",
                    "text": mistake["text"]}
    return None


def search_number(item, pool):
    scales = unit_scales(item)
    for option in item["accept"]:
        found = find_number(item, option["value"], option["tol"], pool, scales)
        if found and find_mistake(item, found["value"]):
            return {**find_mistake(item, found["value"]), "from": found["from"], "raw": found["raw"]}
        if found:
            return {"status": "ok", **found}

    # ответа нет, но, может быть, видно, на чём ошиблись
    target = item["accept"][0]["value"]
    for number, label, where, source in pool:
        about = is_about(label, item)
        if source in ("table", "digit", "given") and not about:
            continue
        known = find_mistake(item, number, 1 if about else 0.2)
        if known:
            return {**known, "from": where, "raw": number}
        if about and number:
            hint = find_factor(number, target)
            if not hint and target and abs(number / target - 1) < 0.15:
                hint = {"code": "near"}
            if hint:
                return {"status": "wrong", "value": number, "from": where, "raw": number, **hint}
    return {"status": "missing"}


def small_groups(scope):
    """Короткие ряды значений: списки, массивы, столбцы и указатели таблиц."""
    groups = []

    def take(name, value, depth=0):
        if isinstance(value, (str, bytes)) or callable(value) or depth > 2:
            return
        if isinstance(value, dict):
            groups.append((name, list(value.keys())))
            groups.append((name, list(value.values())))
            items = list(value.items())
        elif hasattr(value, "colnames") or hasattr(value, "columns"):
            names = getattr(value, "colnames", None) or list(value.columns)
            if hasattr(value, "index"):
                groups.append((name, list(value.index)))
            items = [(key, value[key]) for key in names]
        else:
            plain = getattr(value, "value", value)
            try:
                kind = getattr(getattr(plain, "dtype", None), "kind", "O")
                # длинный ряд чисел ответом не бывает, а названия нужны
                if len(plain) > 40 and (kind not in "OUST" or hasattr(value, "ra")):
                    return
                values = list(plain)
            except Exception:
                return
            groups.append((name, values))
            # value_counts() хранит названия в указателе
            if hasattr(value, "index") and hasattr(value, "iloc"):
                groups.append((name, list(value.index)))
            items = list(enumerate(values)) if len(values) <= 12 else []
        for key, item in items[:60]:
            if hasattr(item, "__len__"):
                take(f"{name}[{key!r}]", item, depth + 1)

    for name, value in list(scope.items()):
        if name.startswith("_") or type(value).__name__ == "module":
            continue
        try:
            take(name, value)
        except Exception:
            continue
    return groups


def search_numbers(item, pool, groups):
    best = 0
    for option in item["accept"]:
        target, tols = option["values"], option["tols"]
        for name, values in groups:
            if len(values) != len(target):
                continue
            numbers = [to_float(value) for value in values]
            if None in numbers:
                continue
            for scale in unit_scales(item):
                scaled = [number * scale for number in numbers]
                for order in (scaled, sorted(scaled)):
                    if all(abs(a - b) <= tol for a, b, tol in zip(order, target, tols)):
                        return {"status": "ok", "values": order, "from": {"name": name}}
        # каждое число могло остаться в своей переменной
        found = [find_number(item, goal, tol, pool, unit_scales(item))
                 for goal, tol in zip(target, tols)]
        if all(found):
            return {"status": "ok", "values": [part["value"] for part in found],
                    "from": found[0]["from"]}
        best = max(best, sum(part is not None for part in found))
    total = len(item["accept"][0]["values"])
    result = {"status": "missing"}
    if 2 * best >= total and total > 2:
        result.update(found=best, total=total)
    return result


def search_names(item, scope, groups, printed, code):
    """Названия в коротком списке, в выводе или в комментарии, без лишних."""
    aliases = [set(map(normal_name, names)) for names in item["names"]]
    total = item.get("enough", len(aliases))

    def count(values):
        found = {index for value in values for index, names in enumerate(aliases)
                 if value in names}
        return len(found), sum(not any(value in names for names in aliases)
                               for value in values)

    singles = [(name, [value]) for name, value in scope.items()
               if isinstance(value, str) and not name.startswith("_")]
    columns = {normal_name(str(column)) for value in scope.values()
               for column in getattr(value, "colnames", None) or getattr(value, "columns", [])}
    # всё, что вообще бывает в каталоге: по нему видно лишние названия
    known = set()
    for name, values in singles + groups:
        texts = [normal_name(str(value)) for value in values
                 if type(value).__name__ in ("str", "str_", "bytes_", "int", "int64", "int32")]
        if not texts or len(texts) != len(values):
            continue
        if len(texts) > 2 * len(aliases) + 5:
            known.update(text for text in texts if len(text) > 2)
            continue
        found, extra = count(set(texts))
        if found >= total and not extra:
            return {"status": "ok", "from": {"name": name}}

    own = {name for names in aliases for name in names}
    notes = " ".join(re.findall(r"#.*|\"[^\"\n]*\"|'[^'\n]*'", code))
    # сначала по строкам: в соседних могут быть другие названия
    texts = [({"cell": cell}, line) for cell, text in printed for line in text.splitlines()[:500]]
    texts += [({"cell": cell}, text) for cell, text in printed] + [({}, notes)]
    # в ячейке по названию на строку список один на все строки
    rows = {}
    for cell, text in printed:
        rows[cell] = len({name for name in map(normal_name, text.splitlines()) if name in known | own})
    for where, text in texts:
        if len(aliases) == 1 and "\n" not in text.strip() and (
                len(re.findall(r"\d+\.\d", text)) > 2 or rows.get(where.get("cell"), 0) > 1):
            # строка таблицы — ещё не ответ
            continue
        flat = " " + re.sub(r"[\W_]+", " ", text.lower().replace("ё", "е")) + " "
        # BH229 и BH 229 — одно и то же
        words = flat.split()
        joined = set(words) | {a + b for a, b in zip(words, words[1:])}
        found = sum(any(" " + re.sub(r"[\W_]+", " ", name.lower().replace("ё", "е")).strip() + " "
                        in flat or normal_name(name) in joined
                        for name in names if len(normal_name(name)) > 2)
                    for names in item["names"])
        if found < total:
            continue
        tokens = set(flat.split())
        pairs = flat.split()
        tokens.update(a + b for a, b in zip(pairs, pairs[1:]))
        parts = {word for name in own for word in re.findall(r"[^\W\d]+|\d+", name)}
        # числа в выводе — не номера из каталога
        others = {word for word in tokens & known if not word.isdigit()}
        if not others - own - parts - columns:
            return {"status": "ok", "from": where}
    return {"status": "missing"}


def search_answer(item, work):
    """Ответ, который не вписали: ищем его в самой работе."""
    kind = item["kind"]
    if kind == "choice":
        # вывод словами из кода не прочитать
        return {"status": "open"}
    if kind == "names":
        result = search_names(item, work["scope"], work["groups"], work["printed"], work["code"])
    elif kind == "numbers":
        result = search_numbers(item, work["pool"], work["groups"])
    else:
        result = search_number(item, work["pool"])
    # manual ставит сборщик: такого ответа нет и в коде самого решения
    if item.get("manual") and result["status"] == "missing":
        return {"status": "open"}
    return result


def share_numbers(items, checked, answers, work):
    """
    Одно число — один ответ: период 46 сут не годится ещё и в скорость.
    Остаётся там, где оно подписано или ближе к ответу.
    """
    items = [item for item in items if item["kind"] == "number"
             and not answers.get(item["id"], "").strip()]
    for _ in range(3):
        owners, again = {}, []
        for item in sorted(items, key=lambda one: (
                checked[one["id"]]["status"] == "ok",
                checked[one["id"]].get("rank", (False, False, -1))), reverse=True):
            raw = checked[item["id"]].get("raw")
            if raw is None:
                continue
            goal = item["accept"][0]["value"]
            if raw in owners and not is_close(goal, owners[raw], 1e-3):
                again.append((item, raw))
            else:
                owners.setdefault(raw, goal)
        for item, raw in again:
            pool = [entry for entry in work["pool"] if entry[0] not in owners]
            checked[item["id"]] = search_answer(item, {**work, "pool": pool})
        if not again:
            break
    for result in checked.values():
        result.pop("raw", None)
        result.pop("rank", None)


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
    figures  — [(ячейка, описание осей), ...] со всех запущенных ячеек;
    printed  — [(ячейка, что она напечатала), ...] или просто текст.
    """
    if isinstance(printed, str):
        printed = [("", printed)]
    # импортированный класс (Table, DataFrame) — не данные ученика
    scope = {name: value for name, value in scope.items()
             if not isinstance(value, type)}
    scalars, arrays = harvest(scope, [text for _, text in printed])

    # Импорт — ещё не шаг решения. А в комментарии бывает вывод формулы.
    code = re.sub(r"^\s*(?:from\s.+?\simport\s*\([^)]*\)|(?:from|import)\s.*)$",
                  "", code, flags=re.M)

    # счётчик цикла и число из условия ответом не считаем
    sources = mark_sources(scalars, code)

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
    # рисунок, в котором узнан один график, не считаем плохим другим
    taken = {id(found["axes"]) for found in plots.values()
             if found and found["data"] >= 0.7 and found["kind"]}
    for plot in spec["plots"]:
        found = plots[plot["id"]]
        if found and found["data"] < 0.8 and not found["kind"] and id(found["axes"]) in taken:
            plots[plot["id"]] = check_plot(
                plot, [item for item in figures if id(item[1]) not in taken]) or {}
            if plots[plot["id"]]:
                seen.add(id(plots[plot["id"]]["axes"]))

    work = {"scope": scope, "printed": printed, "code": code,
            "pool": answer_pool(sources, read_prints(printed)),
            "groups": small_groups(scope)}
    checked = {}
    for item in spec["answers"]:
        typed = answers.get(item["id"], "")
        # вписанное важнее найденного: ученик сам показал свой ответ
        checked[item["id"]] = check_answer(item, typed, scope) if typed.strip() \
            else search_answer(item, work)
    share_numbers(spec["answers"], checked, answers, work)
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
            if result["status"] == "open":
                # за вывод, который не выбрали, балл не снимаем: считаются
                # только расчёты, на которых он держится
                share = len(done) / len(own) if own else 0.0
                weight = weight if own else 0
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
                        json.loads(printed), code)
    return json.dumps(result, ensure_ascii=False)
