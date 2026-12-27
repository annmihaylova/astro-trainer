# Обвязка вокруг кода из ячеек: показывает последнее выражение,
# графики и таблицы так же, как Jupyter.
import ast
import base64
import builtins
import inspect
import io
import json
import os
import sys
import traceback
import types
import warnings
import zipfile

from pyodide.code import eval_code_async
import notebook_page

FOLDER = "/home/pyodide/task"
CELL = "cell.py"
os.makedirs(FOLDER, exist_ok=True)
os.chdir(FOLDER)
os.environ["MPLBACKEND"] = "AGG"


# Проверка (check.py) и всё, что нарисовано: ячейка -> описания осей.
checker = types.ModuleType("check")
figures = {}
current_cell = ""


def load_checker(source):
    exec(compile(source, "check.py", "exec"), checker.__dict__)


def remember(fig):
    try:
        figures.setdefault(current_cell, []).extend(checker.describe_figure(fig))
    except Exception:
        # необычный рисунок не должен мешать работе ячейки
        pass


def check(spec, answers, cells, printed, code):
    drawn = [(cell, axes) for cell in cells.split("\n")
             for axes in figures.get(cell, [])]
    with warnings.catch_warnings():
        warnings.simplefilter("ignore")
        return checker.check_json(spec, answers, scope, drawn, printed, code)


def show_figures(*args, **kwargs):
    plt = sys.modules.get("matplotlib.pyplot")
    if plt is None:
        return
    sys.stdout.flush()
    for number in plt.get_fignums():
        fig = plt.figure(number)
        if not fig.axes and not fig.images:
            continue
        png = io.BytesIO()
        # вдвое чётче, чем на экране
        with warnings.catch_warnings():
            warnings.simplefilter("ignore")
            fig.savefig(png, format="png", dpi=2 * fig.dpi, bbox_inches="tight")
        remember(fig)
        blob = png.getvalue()
        width = int.from_bytes(blob[16:20], "big") // 2
        notebook_page.emit("image", base64.b64encode(blob).decode(), width)
    plt.close("all")


def display(*values):
    for value in values:
        sys.stdout.flush()
        name = type(value).__module__.split(".")[0]
        if type(value).__name__ == "Figure" and name == "matplotlib":
            show_figures()
        elif name in ("pandas", "astropy") and hasattr(value, "_repr_html_"):
            notebook_page.emit("html", value._repr_html_() or repr(value), 0)
        else:
            notebook_page.emit("text", repr(value), 0)


scope = {"__name__": "__main__", "display": display}


def error_text(error):
    # строки самой обвязки в сообщении об ошибке не нужны
    frames = error.__traceback__
    while frames and frames.tb_frame.f_code.co_filename != CELL:
        frames = frames.tb_next
    return "".join(traceback.format_exception(type(error), error, frames))


async def run_cell(code, cell):
    global current_cell
    current_cell = cell
    figures.pop(cell, None)
    try:
        if "matplotlib" in code or "matplotlib.pyplot" in sys.modules:
            import matplotlib.pyplot as plt
            plt.show = show_figures
        value = await eval_code_async(code, scope, filename=CELL)
        if value is not None:
            display(value)
        show_figures()
        return False
    except BaseException as error:
        show_figures()
        notebook_page.emit("error", error_text(error), 0)
        return True
    finally:
        sys.stdout.flush()
        sys.stderr.flush()


def unpack(buffer, files):
    # в архиве данные всей серии, нужны только файлы своей задачи
    wanted = files.split("\n")
    with zipfile.ZipFile(io.BytesIO(buffer.to_py())) as archive:
        for item in archive.infolist():
            name = os.path.basename(item.filename)
            junk = item.filename.startswith("__MACOSX")
            if name in wanted and not junk:
                with open(os.path.join(FOLDER, name), "wb") as file:
                    file.write(archive.read(item))


def add_file(name, buffer):
    with open(os.path.join(FOLDER, os.path.basename(name)), "wb") as file:
        file.write(buffer.to_py())


def list_files():
    return "\n".join(sorted(os.listdir(FOLDER)))


def look_up(node):
    # только имена, поля и ключи: подсказка ничего не вычисляет
    if isinstance(node, ast.Name):
        if node.id in scope:
            return scope[node.id]
        return getattr(builtins, node.id)
    if isinstance(node, ast.Attribute):
        return getattr(look_up(node.value), node.attr)
    if isinstance(node, ast.Subscript) and isinstance(node.slice, ast.Constant):
        return look_up(node.value)[node.slice.value]
    if isinstance(node, ast.Constant):
        return node.value
    raise LookupError


def keys_of(value):
    for name in ("columns", "colnames"):
        if hasattr(value, name):
            return list(getattr(value, name))
    if getattr(value, "dtype", None) is not None and value.dtype.names:
        return list(value.dtype.names)
    return list(value.keys()) if isinstance(value, dict) else []


def suggest(kind, path):
    own, names = [], []
    with warnings.catch_warnings():
        warnings.simplefilter("ignore")
        value = look_up(ast.parse(path, mode="eval").body)
        if kind == "keys":
            own = [key for key in keys_of(value) if isinstance(key, str)]
        elif kind == "parameters":
            names = [
                item.name for item in inspect.signature(value).parameters.values()
                if item.kind in (item.POSITIONAL_OR_KEYWORD, item.KEYWORD_ONLY)
            ]
        else:
            names = [name for name in dir(value) if not name.startswith("_")]
            if hasattr(value, "columns") and hasattr(value, "iloc"):
                own = [key for key in value.columns
                       if isinstance(key, str) and key in names]
    return json.dumps({"own": own, "names": names})
