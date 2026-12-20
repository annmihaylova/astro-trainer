"""Build the English notebook of a task that can't be re-run (its data comes from a server).

Usage: python tools/reuse_outputs.py Q23S3/D3

Takes the cells from src/en/QxxSy_Dn.py and the outputs of the executed Russian
notebook QxxSy/Dn.ipynb. Printed text is translated by swapping each Russian string
literal of the source for the English one at the same place; figures stay as they are.
"""
import ast
import io
import sys
import tokenize
from pathlib import Path

import nbformat

sys.path.insert(0, str(Path(__file__).parent))
from py2nb import parse  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent


def literals(src):
    # plain string literals in source order; magics are masked so tokenize accepts them
    lines = ["pass" if line.lstrip().startswith("%") else line for line in src.split("\n")]
    out = []
    for tok in tokenize.generate_tokens(io.StringIO("\n".join(lines) + "\n").readline):
        if tok.type == tokenize.STRING:
            try:
                out.append(ast.literal_eval(tok.string))
            except (ValueError, SyntaxError):
                out.append(None)
    return out


def main():
    series, task = sys.argv[1].split("/")
    ru_nb = nbformat.read(ROOT / series / f"{task}.ipynb", as_version=4)
    en_cells = parse((ROOT / "src" / "en" / f"{series}_{task}.py").read_text(encoding="utf-8"))
    if [c.cell_type for c in ru_nb.cells] != [c.cell_type for c in en_cells]:
        sys.exit("cells of the Russian notebook and the English source differ")

    for ru, en in zip(ru_nb.cells, en_cells):
        if ru.cell_type != "code":
            continue
        pairs = [(a, b) for a, b in zip(literals(ru.source), literals(en.source))
                 if isinstance(a, str) and isinstance(b, str) and a != b and a.strip()]
        pairs.sort(key=lambda p: -len(p[0]))  # longer pieces first
        for out in ru.get("outputs", []):
            if out.output_type == "stream":
                for a, b in pairs:
                    out.text = out.text.replace(a, b)
            elif "text/plain" in out.get("data", {}):
                text = out.data["text/plain"]
                for a, b in pairs:
                    text = text.replace(a, b)
                out.data["text/plain"] = text
        en.outputs = ru.get("outputs", [])
        en.execution_count = ru.get("execution_count")

    nb = nbformat.v4.new_notebook()
    nb.cells = en_cells
    nb.metadata = ru_nb.metadata
    out_path = ROOT / series / f"{task}.en.ipynb"
    nbformat.write(nb, out_path)
    print("ok", out_path)


if __name__ == "__main__":
    main()
