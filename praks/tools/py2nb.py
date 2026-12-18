"""Build a Jupyter notebook from a percent-format .py file and run it.

Usage: python tools/py2nb.py SRC.py OUT.ipynb [--no-run]

Cells start with "# %%" (code) or "# %% [markdown]" (markdown; every line
of a markdown cell starts with "# " or is a bare "#"). The notebook is executed
in the folder of OUT, so data paths are relative to it.
"""
import sys
from pathlib import Path

import nbformat
from nbclient import NotebookClient


def parse(text):
    cells, kind, buf = [], None, []

    def flush():
        if kind is None:
            return
        src = "\n".join(buf).strip("\n")
        if kind == "markdown":
            src = "\n".join(l[2:] if l.startswith("# ") else l.lstrip("#") for l in src.split("\n"))
            cells.append(nbformat.v4.new_markdown_cell(src))
        elif src:
            cells.append(nbformat.v4.new_code_cell(src))

    for line in text.split("\n"):
        if line.startswith("# %%"):
            flush()
            kind, buf = ("markdown" if "[markdown]" in line else "code"), []
        else:
            buf.append(line)
    flush()
    return cells


def main():
    src, out = Path(sys.argv[1]), Path(sys.argv[2])
    nb = nbformat.v4.new_notebook()
    nb.cells = parse(src.read_text(encoding="utf-8"))
    nb.metadata["kernelspec"] = {"name": "python3", "display_name": "Python 3", "language": "python"}
    nb.metadata["language_info"] = {"name": "python"}
    out.parent.mkdir(parents=True, exist_ok=True)
    if "--no-run" not in sys.argv:
        # run in the notebook folder, stop on the first error
        NotebookClient(nb, timeout=900, kernel_name="python3",
                       resources={"metadata": {"path": str(out.parent)}}).execute()
    nbformat.write(nb, out)
    print("ok", out)


if __name__ == "__main__":
    main()
