"""Build one PDF per task: the task's pages from the statement + the solution notebook.

The notebook is exported the same way as Jupyter's "Save and Export as PDF"
(nbconvert -> LaTeX -> xelatex), only with fonts that have Cyrillic letters.

Usage: python tools/make_pdf.py            (all notebooks)
       python tools/make_pdf.py Q24S1/D1   (selected tasks)
Output: praks/pdf/QxxSy_Dn.pdf.
Needs: xelatex (MiKTeX or TeX Live), pandoc (pip install pypandoc_binary), pypdf.
"""
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

import nbformat
sys.stdout.reconfigure(encoding="utf-8")
from nbconvert import LatexExporter
from pypdf import PdfReader, PdfWriter

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "pdf"

# Fonts with Cyrillic, set right after the template loads fontspec and unicode-math.
# Windows has them installed; on a Mac they come inside Microsoft Word.
FONTS_WINDOWS = r"""
        \setmainfont{Cambria}
        \setsansfont{Calibri}
        \setmonofont{Consolas}[Scale=0.9]
        \setmathfont{Cambria Math}
"""
WORD_FONTS = Path("/Applications/Microsoft Word.app/Contents/Resources/DFonts")
FONTS_MAC = r"""
        \setmainfont{Cambria.ttc}[Path=@/, FontIndex=0,
            BoldFont=Cambriab.ttf, BoldFeatures={FontIndex=0},
            ItalicFont=Cambriai.ttf, ItalicFeatures={FontIndex=0},
            BoldItalicFont=Cambriaz.ttf, BoldItalicFeatures={FontIndex=0}]
        \setsansfont{Calibri.ttf}[Path=@/, BoldFont=Calibrib.ttf, ItalicFont=Calibrii.ttf]
        \setmonofont{Consola.ttf}[Path=@/, Scale=0.9, BoldFont=Consolab.ttf,
            ItalicFont=Consolai.ttf, BoldItalicFont=Consolaz.ttf]
        \setmathfont{Cambria.ttc}[Path=@/, FontIndex=1]
""".replace("@", str(WORD_FONTS))
FONTS = FONTS_MAC if WORD_FONTS.exists() else FONTS_WINDOWS

# symbols missing in Cambria: typeset them as math outside formulas
TEXT_SYMBOLS = {"∝": r"$\propto$", "⊕": r"$\oplus$", "≲": r"$\lesssim$", "≳": r"$\gtrsim$",
                "★": r"$\star$", "∎": r"$\blacksquare$", "☉": r"$\odot$"}
MATH_RE = re.compile(r"(\$\$.*?\$\$|\$[^$\n]+?\$)", re.S)
CYR_RE = re.compile(r"[А-Яа-яЁё]+(?:[ .][А-Яа-яЁё]+)*")


def fix_markdown(text):
    # Cyrillic inside formulas -> \text{...}; odd symbols outside formulas -> math
    parts = MATH_RE.split(text)
    for i, part in enumerate(parts):
        if i % 2:
            parts[i] = CYR_RE.sub(lambda m: r"\text{" + m.group(0) + "}", part)
            parts[i] = re.sub(r"\\text\{\\text\{([^}]*)\}\}", r"\\text{\1}", parts[i])
            parts[i] = parts[i].replace("★", r"\star ")
        else:
            for k, v in TEXT_SYMBOLS.items():
                part = part.replace(k, v)
            parts[i] = part
    return "".join(parts)


# a task starts on a line like "D1 Name", "D1. Name" or "D11 Name" (not "D1.1")
TASK_RE = re.compile(r"^\s*D(\d+)\.?\s+\S", re.M)


def pandoc_on_path():
    # nbconvert calls `pandoc`; take it from pypandoc_binary if it is not installed globally
    if shutil.which("pandoc"):
        return
    try:
        import pypandoc
        os.environ["PATH"] = str(Path(pypandoc.get_pandoc_path()).parent) + os.pathsep + os.environ["PATH"]
    except (ImportError, OSError):
        sys.exit("pandoc not found: python -m pip install pypandoc_binary")


def task_pages(statement, task):
    # page indices where the task is printed: from its header up to the next task's header
    reader = PdfReader(statement)
    starts, at_top = {}, {}
    for i, page in enumerate(reader.pages):
        text = page.extract_text() or ""
        for m in TASK_RE.finditer(text):
            n = int(m.group(1))
            if n not in starts:
                # text before the header, minus the running page title line
                before = text[:m.start()].strip().split("\n")[1:]
                starts[n], at_top[n] = i, len("".join(before).strip()) < 40
    if task not in starts:
        return reader, list(range(len(reader.pages)))
    later = sorted((p, t) for t, p in starts.items() if t > task)
    if later:
        p, t = later[0]
        # next task on a fresh page: stop before it, else share that page
        end = p - 1 if at_top[t] else p
    else:
        end = len(reader.pages) - 1
    return reader, list(range(starts[task], max(end, starts[task]) + 1))


def render_solution(nb_path, pdf_path):
    # notebook -> tex (as Jupyter does) -> pdf with xelatex
    nb = nbformat.read(nb_path, as_version=4)
    for c in nb.cells:
        if c.cell_type == "markdown":
            c.source = fix_markdown(c.source)
    tex, res = LatexExporter().from_notebook_node(nb)
    tex = tex.replace(r"\usepackage{unicode-math}", r"\usepackage{unicode-math}" + FONTS, 1)
    tex = tex.replace(r"\maketitle", "", 1)  # the notebook starts with its own heading
    # line-wrap marker in code: Consolas has no visible-space glyph
    tex = tex.replace(r"\begin{document}", r"\renewcommand*\Wrappedvisiblespace{\ }" + "\n" + r"\begin{document}", 1)
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        (tmp / "notebook.tex").write_text(tex, encoding="utf-8")
        for name, data in res.get("outputs", {}).items():
            (tmp / name).write_bytes(data)
        for _ in range(2):  # second run fixes references
            r = subprocess.run(["xelatex", "-interaction=nonstopmode", "notebook.tex"],
                               cwd=tmp, capture_output=True)
        if not (tmp / "notebook.pdf").exists():
            log = (tmp / "notebook.log").read_text(encoding="utf-8", errors="replace")
            sys.exit(f"xelatex failed for {nb_path}:\n" + log[-3000:])
        missing = set(re.findall(r"Missing character: There is no (\S+)",
                                 (tmp / "notebook.log").read_text(encoding="utf-8", errors="replace")))
        if missing:
            print(f"  {nb_path.parent.name}/{nb_path.stem}: no glyph for {' '.join(sorted(missing))}")
        shutil.copy(tmp / "notebook.pdf", pdf_path)


def build(task_id):
    series, task = task_id.split("/")
    nb_path = ROOT / series / f"{task}.ipynb"
    statement = ROOT / "data" / series / f"{series}D.pdf"
    OUT.mkdir(exist_ok=True)
    out = OUT / f"{series}_{task}.pdf"

    with tempfile.TemporaryDirectory() as tmp:
        sol = Path(tmp) / "sol.pdf"
        render_solution(nb_path, sol)
        reader, pages = task_pages(statement, int(task[1:]))
        writer = PdfWriter()
        for i in pages:
            writer.add_page(reader.pages[i])
        for p in PdfReader(sol).pages:
            writer.add_page(p)
        try:
            with open(out, "wb") as f:
                writer.write(f)
        except PermissionError:
            # the old file is open in a viewer: save next to it
            out = out.with_name(out.stem + "_new.pdf")
            with open(out, "wb") as f:
                writer.write(f)
    print(f"{out.name}: statement pages {[p + 1 for p in pages]}")


if __name__ == "__main__":
    pandoc_on_path()
    ids = sys.argv[1:] or sorted(
        f"{p.parent.name}/{p.stem}" for p in ROOT.glob("Q*/D*.ipynb")
        if p.name.count(".") == 1)  # skip the English D*.en.ipynb
    for t in ids:
        build(t)
