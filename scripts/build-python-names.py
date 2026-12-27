"""Имена Python для подсказок в ноутбуке, пока сам Python не загружен.

Запуск из корня проекта (нужны numpy, pandas, matplotlib, scipy, astropy):
    python scripts/build-python-names.py

Сначала идут имена, которые встречаются в решениях праков: чем чаще,
тем выше. Результат — src/features/notebook/pythonNames.json.
"""
import ast
import builtins
import collections
import glob
import importlib
import inspect
import json
import keyword
import os
import warnings

os.environ["MPLBACKEND"] = "AGG"
warnings.simplefilter("ignore")

OUTPUT = "src/features/notebook/pythonNames.json"

MODULES = """
numpy numpy.linalg numpy.random numpy.ma numpy.fft
pandas
matplotlib matplotlib.pyplot matplotlib.colors matplotlib.patches
matplotlib.dates matplotlib.ticker
scipy scipy.optimize scipy.stats scipy.integrate scipy.interpolate
scipy.signal scipy.ndimage scipy.spatial scipy.special scipy.constants
scipy.linalg
astropy astropy.units astropy.constants astropy.coordinates astropy.time
astropy.table astropy.io astropy.io.fits astropy.io.ascii astropy.stats
astropy.timeseries astropy.cosmology astropy.wcs astropy.visualization
astropy.modeling astropy.modeling.models astropy.modeling.fitting
PIL PIL.Image
math cmath random datetime json os os.path glob re time itertools
collections functools warnings
""".split()

# у готового объекта видны и те поля, которых нет у самого класса
OBJECTS = """
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import astropy.units as u
from astropy.coordinates import Angle, EarthLocation, SkyCoord
from astropy.io import fits
from astropy.table import Column, Table
from astropy.time import Time
from astropy.timeseries import LombScargle
objects = {
    "ndarray": np.arange(3.0),
    "DataFrame": pd.DataFrame(),
    "Series": pd.Series([1.0]),
    "Figure": plt.figure(),
    "Axes": plt.axes(),
    "Quantity": 1.5 * u.m,
    "Time": Time(2451545.0, format="jd"),
    "Table": Table(),
    "Column": Column([1.0]),
    "SkyCoord": SkyCoord(10 * u.deg, 20 * u.deg),
    "EarthLocation": EarthLocation(lat=0 * u.deg, lon=0 * u.deg),
    "Angle": Angle(1 * u.deg),
    "HDUList": fits.HDUList([fits.PrimaryHDU()]),
    "Header": fits.Header(),
    "LombScargle": LombScargle([1, 2, 3], [1, 2, 4]),
    "str": "", "list": [], "dict": {}, "set": set(),
}
"""

# matplotlib принимает их через **kwargs, в подписи функции их нет
LINE_OPTIONS = ["label", "color", "lw", "ls", "marker", "ms", "alpha", "zorder"]
MORE_OPTIONS = {
    **dict.fromkeys(["plot", "axhline", "axvline", "step"], LINE_OPTIONS),
    "errorbar": ["xerr", "yerr", "fmt", "capsize", *LINE_OPTIONS],
    "scatter": ["s", "c", "cmap", "label", "color", "marker", "alpha", "zorder"],
    "hist": ["bins", "range", "density", "histtype", "label", "color", "alpha"],
    "text": ["ha", "va", "fontsize", "color", "rotation"],
    "savefig": ["dpi", "bbox_inches"],
}

UNIT_PREFIXES = ("k", "M", "G", "T", "c", "m", "u", "n")


def read_solutions():
    notebooks = []
    for path in sorted(glob.glob("praks/**/*.ipynb", recursive=True)):
        with open(path, encoding="utf-8") as file:
            cells = json.load(file)["cells"]
        notebooks.append(["".join(cell["source"]) for cell in cells
                          if cell["cell_type"] == "code"])
    return notebooks


def parse(cell):
    lines = [line for line in cell.split("\n")
             if not line.lstrip().startswith(("%", "!"))]
    try:
        return ast.parse("\n".join(lines))
    except SyntaxError:
        return ast.parse("")


def dotted(node):
    if isinstance(node, ast.Attribute):
        owner = dotted(node.value)
        return owner and f"{owner}.{node.attr}"
    return node.id if isinstance(node, ast.Name) else None


class Usage:
    """Как часто встречаются имена модулей, поля объектов и параметры."""

    def __init__(self, notebooks):
        self.modules = collections.Counter()
        self.fields = collections.Counter()
        self.options = collections.defaultdict(collections.Counter)
        for cells in notebooks:
            self.aliases = {}
            for cell in cells:
                for node in ast.walk(parse(cell)):
                    self.add(node)

    def add(self, node):
        if isinstance(node, ast.Import):
            for item in node.names:
                self.aliases[item.asname or item.name] = item.name
        elif isinstance(node, ast.ImportFrom):
            for item in node.names:
                full = f"{node.module}.{item.name}"
                self.aliases[item.asname or item.name] = full
                self.modules[full] += 1
        elif isinstance(node, ast.Attribute):
            head, *rest = (dotted(node.value) or "").split(".")
            if head in self.aliases:
                owner = ".".join([self.aliases[head], *rest])
                self.modules[f"{owner}.{node.attr}"] += 1
            else:
                self.fields[node.attr] += 1
        elif isinstance(node, ast.Call):
            name = getattr(node.func, "attr", getattr(node.func, "id", None))
            for item in node.keywords:
                if name and item.arg:
                    self.options[name][item.arg] += 1


def is_noise(path, name, value):
    if inspect.ismodule(value):
        # чужие модули, которые библиотека импортировала для себя
        return value.__name__ != f"{path}.{name}"
    if path == "astropy.units" and type(value).__name__ == "PrefixUnit":
        base = value.represents.bases[0].name
        return value.name != name or name[:-len(base)] not in UNIT_PREFIXES
    return False


def names_of(value, count):
    names = [name for name in dir(value) if not name.startswith("_")]
    return sorted(names, key=lambda name: (-count(name), name.lower()))


def own_options(value):
    try:
        parameters = inspect.signature(value).parameters.values()
    except (TypeError, ValueError):
        return []
    return [item.name for item in parameters
            if item.default is not item.empty and item.name[0] != "_"]


def build(notebooks):
    usage = Usage(notebooks)
    modules, classes, parameters = {}, {}, {}

    def add_parameters(owner, names, count):
        # подробности — только для того, чем правда пользуются
        for name in names:
            if count(name) or name in usage.options:
                used = [key for key, _ in usage.options[name].most_common()]
                found = [*parameters.get(name, []), *used,
                         *MORE_OPTIONS.get(name, []),
                         *own_options(getattr(owner, name, None))]
                if found:
                    parameters[name] = list(dict.fromkeys(found))

    for path in MODULES:
        module = importlib.import_module(path)

        def count(name, path=path):
            return usage.modules[f"{path}.{name}"]

        modules[path] = [
            name for name in names_of(module, count)
            if count(name)
            or not is_noise(path, name, getattr(module, name, None))]
        add_parameters(module, modules[path], count)

    scope = {}
    exec(OBJECTS, scope)
    for name, value in scope["objects"].items():
        classes[name] = names_of(value, usage.fields.__getitem__)
        add_parameters(value, classes[name], usage.fields.__getitem__)

    hidden = ("copyright", "credits", "license", "exit", "quit")
    return {
        "keywords": keyword.kwlist,
        "builtins": [name for name in dir(builtins)
                     if name[0].islower() and name not in hidden]
        + ["display", "ValueError", "KeyError", "Exception"],
        "modules": modules,
        "classes": classes,
        "parameters": parameters,
        # по этому списку сортируются поля объектов из живого Python
        "fields": [name for name, _ in usage.fields.most_common(200)],
    }


if __name__ == "__main__":
    with open(OUTPUT, "w", encoding="utf-8") as file:
        json.dump(build(read_solutions()), file, separators=(",", ":"))
        file.write("\n")
