"""Build answer checks for the site: praks/checks/Q*.py -> public/praks/checks/<id>.json.

Usage: python tools/build_checks.py [Q25S1_D2 ...]   (no args = every file in checks/)

A check file describes what to compare a student's work with. Values are
expressions: the builder runs the solution from src/ and evaluates them there,
so the numbers never have to be copied by hand. Functions of a check file:

  answer(id, ru, en, unit, value, tol=, rel=, accept=, mistakes=, formula=, weight=)
      one final number. The default tolerance is 5 %; tol is absolute (use it for
      coordinates, magnitudes and values with a known error), the larger one wins.
      accept   - other right values: [value, (value, tol), ...]
      mistakes - typical wrong values: [(value, ru, en), ...]
      formula  - (expression, {other id: its right value}): if the answer fits
                 the student's own inputs, the formula is right and the error is
                 earlier. Plain math names only (pi, sqrt, sin, log10 ...).
  numbers(id, ru, en, unit, values, tol=, rel=, any_order=, accept=)
      several numbers in one field, also ranges.
  choice(id, ru, en, options=[(key, ru, en), ...], right=key or [keys])
  names(id, ru, en, names=[[alias, ...], ...], enough=)
      a list of objects, any order; enough = how many are needed.
  step(id, ru, en, for_=[answer ids], value= | values=[...] | array= | plot= | code=)
      an intermediate result: a number, a column of numbers (any length with
      any_length=True), a drawn plot or a regex over the code. value and array
      are looked up in all variables and printed numbers under any name.
      Default tolerance 2 %. Several kinds in one step mean "any of them".
  plot(id, ru, en, kinds, x=(expr, name, [labels]), y=(...), hist=expr,
       required=, log=(False, False), tol=, any_order=True, free=(None, None))
      kinds: "points", "line", "hist", "image"; list every acceptable one.
      name is shown to the student as "ru|en"; labels are accepted words in the
      axis label (lower case is enough, Greek letters and LaTeX are understood,
      a word matches by its beginning). For a histogram give hist (raw data) and
      x/y as (None, name, labels). With no data (expr None) the plot is
      recognised only by its axis labels.
      required=True only if the statement asks for this plot.
      any_order=False if swapped axes are a mistake.
      free: "shift" for an axis with a free zero (dates, offsets), "scale" for
      free units. Only for data every student has: medians are aligned.

Every text argument may be "ru|en"; unit too.
"""
import contextlib
import io
import json
import math
import os
import re
import sys
import warnings
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

os.environ["MPLBACKEND"] = "AGG"
# several solutions run at once: without this OpenBLAS runs out of memory
os.environ["OPENBLAS_NUM_THREADS"] = "1"
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT.parent / "public" / "praks" / "checks"
sys.path.insert(0, str(ROOT.parent / "src" / "features" / "notebook"))
sys.dont_write_bytecode = True
import check  # noqa: E402  the same file runs in the browser


def run_solution(task_id):
    """Variables and figures of the reference solution."""
    import matplotlib.pyplot as plt
    source = (ROOT / "src" / f"{task_id}.py").read_text(encoding="utf-8")
    source = re.sub(r"^(\s*)[%!].*$", r"\1pass", source, flags=re.M)
    figures, scope = [], {"__name__": "__main__", "display": lambda *items: None}

    def show(*args, **kwargs):
        for number in plt.get_fignums():
            figures.extend(("solution", axes) for axes in check.describe_figure(plt.figure(number)))
        plt.close("all")

    plt.show = show
    folder = os.getcwd()
    os.chdir(ROOT / task_id.split("_")[0])
    printed = io.StringIO()
    try:
        with contextlib.redirect_stdout(printed), warnings.catch_warnings():
            warnings.simplefilter("ignore")
            exec(compile(source, f"{task_id}.py", "exec"), scope)
            show()
    finally:
        os.chdir(folder)
    return scope, figures, printed.getvalue(), source


def pair(text, en=None):
    if en:
        # |x| in a name is not a separator
        return {"ru": text, "en": en}
    ru, _, other = text.partition("|")
    return {"ru": ru, "en": other or ru}


class Spec:
    def __init__(self, scope):
        self.scope = {**scope, "np": np}
        self.answers, self.steps, self.plots = [], [], []

    def value(self, item):
        return eval(item, self.scope) if isinstance(item, str) else item

    def number(self, item):
        result = check.to_float(self.value(item))
        if result is None:
            raise ValueError(f"not a number: {item}")
        return result

    def option(self, item, tol, rel):
        if isinstance(item, tuple):
            item, tol = item
        value = self.number(item)
        tol = self.number(tol) if tol is not None else 0
        return {"value": value, "tol": max(tol, (rel if rel is not None else 0 if tol else check.REL) * abs(value))}

    def answer(self, id, ru, en, unit, value, tol=None, rel=None, accept=(), mistakes=(),
               formula=None, weight=1, astropy=None):
        item = {"id": id, "kind": "number", "name": pair(ru, en), "unit": pair(unit),
                "accept": [self.option(v, tol, rel) for v in (value, *accept)], "weight": weight}
        if mistakes:
            item["mistakes"] = [{**self.option(v, None, 0.02), "text": {"ru": r, "en": e}} for v, r, e in mistakes]
        if formula:
            item["formula"] = {"expr": formula[0], "needs": [
                {"id": key, "value": self.number(v)} for key, v in formula[1].items()]}
        if astropy:
            item["astropyUnit"] = astropy
        self.answers.append(item)

    def numbers(self, id, ru, en, unit, values, tol=None, rel=None, any_order=False, accept=(), weight=1):
        options = []
        for option in (values, *accept):
            option = self.value(option) if isinstance(option, str) else [self.number(v) for v in option]
            parts = [self.option(float(v), tol, rel) for v in option]
            options.append({"values": [p["value"] for p in parts], "tols": [p["tol"] for p in parts]})
        self.answers.append({"id": id, "kind": "numbers", "name": pair(ru, en), "unit": pair(unit),
                             "accept": options, "anyOrder": any_order, "weight": weight})

    def choice(self, id, ru, en, options, right, weight=1):
        right = [right] if isinstance(right, str) else list(right)
        assert set(right) <= {key for key, *_ in options}
        self.answers.append({"id": id, "kind": "choice", "name": pair(ru, en), "right": right, "weight": weight,
                             "options": [{"id": key, "ru": r, "en": e} for key, r, e in options]})

    def names(self, id, ru, en, names, enough=None, weight=1):
        item = {"id": id, "kind": "names", "name": pair(ru, en), "names": [list(n) for n in names], "weight": weight}
        if enough:
            item["enough"] = enough
        self.answers.append(item)

    def step(self, id, ru, en, for_, value=None, values=(), array=None, any_length=False, plot=None, code=None,
             tol=None, rel=None):
        item = {"id": id, "name": pair(ru, en), "for": list(for_)}
        found = [self.number(v) for v in ([value] if value is not None else list(values))]
        for number in found:
            if number == 0 or number in (1, 2, 3, 10, 100):
                print(f"  ! step {id}: {number} is found in almost any notebook")
        if found:
            item["values"] = found
            if tol is not None:
                item["tol"] = self.number(tol)
            if rel is not None or tol is not None:
                item["rel"] = rel or 0
        if array is not None:
            item["array"] = check.array_signature(self.value(array))
            if any_length:
                item["anyLength"] = True
        if plot:
            item["plot"] = plot
        if code:
            re.compile(code)
            item["code"] = code
        self.steps.append(item)

    def plot(self, id, ru, en, kinds, x, y, hist=None, required=False, log=(False, False), tol=None, any_order=True,
             free=(None, None)):
        item = {"id": id, "name": pair(ru, en), "kinds": [kinds] if isinstance(kinds, str) else list(kinds),
                "required": required, "x": list(x[2]), "y": list(y[2]),
                "xName": pair(x[1]), "yName": pair(y[1]), "anyOrder": any_order}
        assert set(item["kinds"]) <= {"points", "line", "hist", "image"}, kinds
        if hist is not None:
            data = check.to_array(self.value(hist))
            item["hist"] = [round_to(v) for v in np.quantile(data[np.isfinite(data)], np.linspace(0, 1, 101))]
        elif x[0] is not None:
            points = np.column_stack([check.to_array(self.value(x[0])), check.to_array(self.value(y[0]))])
            points = points[np.isfinite(points).all(axis=1)]
            log = [bool(v) for v in log]
            for axis in (0, 1):
                if log[axis]:
                    points = points[points[:, axis] > 0]
                    points[:, axis] = np.log10(points[:, axis])
            if any(free):
                item["free"] = [how and [how, float(np.median(points[:, axis]))]
                                for axis, how in enumerate(free)]
            if len(points) > 60:
                points = points[np.sort(np.random.default_rng(0).choice(len(points), 60, replace=False))]
            item["points"] = [[round_to(a), round_to(b)] for a, b in points]
            item["log"] = log
            if tol:
                item["tol"] = tol
        self.plots.append(item)


def round_to(value):
    return float(f"{value:.7g}")


def right_text(item, short=False):
    """What a student with the right answer would type."""
    if item["kind"] == "number":
        return f"{item['accept'][0]['value']:.3g}" if short else repr(item["accept"][0]["value"])
    if item["kind"] == "numbers":
        return "; ".join(repr(v) for v in item["accept"][0]["values"])
    if item["kind"] == "choice":
        return item["right"][0]
    return ", ".join(names[0] for names in item["names"][:item.get("enough")])


def test(task_id, data, scope, figures, printed, source):
    """The solution itself must get 100, an empty notebook 0."""
    problems = []
    right = {item["id"]: right_text(item) for item in data["answers"]}
    full = check.check_work(data, right, scope, figures, printed, source)
    if full["score"] < 100:
        problems.append(f"the solution gets {full['score']}")
    problems += [f"answer {r['id']}: {r}" for r in full["answers"] if r["status"] != "ok"]
    for found, plot in zip(full["plots"], data["plots"]):
        if not found.get("data", 0) >= 0.8 or not found["kind"] or (found["x"], found["y"]) != ("ok", "ok") or found["swapped"]:
            problems.append(f"plot {plot['id']}: {found}")
    # nothing typed: the checker has to find the answers in the code itself
    blank = check.check_work(data, {}, scope, figures, printed, source)
    for item, found in zip(data["answers"], blank["answers"]):
        if found["status"] == "missing":
            # the solution reads it off a plot or the text, so does the student
            item["manual"] = True
        elif found["status"] not in ("ok", "open"):
            problems.append(f"answer {item['id']}: found something else in the solution, {found}")
    blank = check.check_work(data, {}, scope, figures, printed, source)
    if blank["score"] < 100:
        problems.append(f"the solution without typed answers gets {blank['score']}")
    # with every answer wrong, all the steps still have to be there
    wrong = check.check_work(data, {item["id"]: "?" for item in data["answers"]},
                             scope, figures, printed, source)
    lost = {step for r in wrong["answers"] for step in r["left"]}
    if lost:
        problems.append(f"steps not found in the solution: {sorted(lost)}")
    problems += [f"answer {item['id']} has no steps" for item in data["answers"]
                 if not any(item["id"] in step["for"] for step in data["steps"])]
    ids = {item["id"] for item in data["answers"]}
    problems += [f"step {s['id']}: unknown answer {a}" for s in data["steps"] for a in s["for"] if a not in ids]
    empty = check.check_work(data, {}, {}, [], "", "")
    if empty["score"]:
        problems.append(f"an empty notebook gets {empty['score']}")
    for item in data["answers"]:
        if item["kind"] == "number":
            short = check.check_answer(item, right_text(item, short=True), {})
            if short["status"] != "ok":
                problems.append(f"answer {item['id']}: three digits are not enough ({right_text(item, True)}), widen tol")
            value = item["accept"][0]["value"]
            if check.check_answer(item, repr(value * 1.3), {})["status"] == "ok":
                print(f"  ! {task_id} answer {item['id']}: 30 % off still counts")
    return problems


def build(task_id):
    sys.stdout.reconfigure(encoding="utf-8")
    out = io.StringIO()
    with contextlib.redirect_stdout(out):
        scope, figures, printed, source = run_solution(task_id)
        spec = Spec(scope)
        names = ("answer", "numbers", "choice", "names", "step", "plot")
        text = (ROOT / "checks" / f"{task_id}.py").read_text(encoding="utf-8")
        exec(compile(text, f"checks/{task_id}.py", "exec"), {name: getattr(spec, name) for name in names})
        data = {"answers": spec.answers, "steps": spec.steps, "plots": spec.plots}
        data = json.loads(json.dumps(data, ensure_ascii=False, allow_nan=False))
        clean = {k: v for k, v in scope.items() if k not in ("display",)}
        problems = test(task_id, data, clean, figures, printed, source)
    SITE.mkdir(parents=True, exist_ok=True)
    (SITE / f"{task_id}.json").write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8", newline="\n")
    manual = [item["id"] for item in data["answers"] if item.get("manual")]
    lines = [f"{task_id}: {len(spec.answers)} answers, {len(spec.steps)} steps, {len(spec.plots)} plots, "
             f"typed by hand: {', '.join(manual) or 'none'}" + ("" if problems else ", ok")]
    lines += ["  " + line for line in out.getvalue().splitlines() if line.strip().startswith("!")]
    return "\n".join(lines + [f"  PROBLEM {line}" for line in problems]), bool(problems)


def safe_build(task_id):
    try:
        return build(task_id)
    except Exception as error:
        import traceback
        return f"{task_id}: FAILED {type(error).__name__}: {error}\n{traceback.format_exc(limit=-3)}", True


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    ids = sys.argv[1:] or sorted(path.stem for path in (ROOT / "checks").glob("Q*.py"))
    # one solution per process: they do not share matplotlib or variables
    with ProcessPoolExecutor(max_workers=min(len(ids), int(os.environ.get("JOBS", 6))), max_tasks_per_child=1) as pool:
        results = list(pool.map(safe_build, ids))
    print("\n".join(text for text, _ in results))
    sys.exit(any(bad for _, bad in results))
