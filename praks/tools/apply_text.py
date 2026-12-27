"""Rebuild notebooks after a text-only edit of src/, without running them.

Usage: python tools/apply_text.py [--lang en] [Q24S1/D1 ...]   (no args = every task)

Outputs (figures, tables, prints) are taken from the existing notebook, so the task data
is not needed. The code must be the same: only comments and blank lines may differ,
otherwise the script stops and the notebook has to be executed with py2nb.py.
"""
import ast
import sys
from pathlib import Path

import nbformat

sys.path.insert(0, str(Path(__file__).parent))
from py2nb import parse  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent


def code_tree(src):
    # %magics are masked to keep the source valid Python; comments are not in the tree
    lines = [f"_magic({line.strip()!r})" if line.lstrip().startswith("%") else line
             for line in src.split("\n")]
    return ast.dump(ast.parse("\n".join(lines)))


def apply(task_id, lang="ru"):
    series, task = task_id.split("/")
    folder, suffix = (ROOT / "src" / "en", ".en") if lang == "en" else (ROOT / "src", "")
    nb_path = ROOT / series / f"{task}{suffix}.ipynb"
    old = nbformat.read(nb_path, as_version=4)
    cells = parse((folder / f"{series}_{task}.py").read_text(encoding="utf-8"))

    old_code = [c for c in old.cells if c.cell_type == "code"]
    new_code = [c for c in cells if c.cell_type == "code"]
    if len(old_code) != len(new_code):
        sys.exit(f"{task_id}: {len(old_code)} code cells in the notebook, {len(new_code)} in src")
    for i, (a, b) in enumerate(zip(old_code, new_code), 1):
        if code_tree(a.source) != code_tree(b.source):
            sys.exit(f"{task_id}: code cell {i} differs, run py2nb.py instead")
        b.outputs, b.execution_count, b.metadata = a.outputs, a.execution_count, a.metadata

    # cell ids are kept stable, so a rebuild without changes gives no diff
    for i, c in enumerate(cells):
        c["id"] = f"{series}-{task}-{i}".lower()
    nb = nbformat.v4.new_notebook(cells=cells, metadata=old.metadata)
    nbformat.validate(nb)
    nbformat.write(nb, nb_path)
    print("ok", nb_path.relative_to(ROOT))


if __name__ == "__main__":
    args = sys.argv[1:]
    lang = "ru"
    if "--lang" in args:
        i = args.index("--lang")
        lang = args[i + 1]
        del args[i:i + 2]
    for t in args or sorted(p.stem.replace("_", "/") for p in (ROOT / "src").glob("Q*.py")):
        apply(t, lang)
