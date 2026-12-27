# Обвязка вокруг кода из ячеек: показывает последнее выражение,
# графики и таблицы так же, как Jupyter.
import base64
import io
import os
import sys
import traceback
import warnings
import zipfile

from pyodide.code import eval_code_async
import notebook_page

FOLDER = "/home/pyodide/task"
CELL = "cell.py"
os.makedirs(FOLDER, exist_ok=True)
os.chdir(FOLDER)
os.environ["MPLBACKEND"] = "AGG"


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


async def run_cell(code):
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
