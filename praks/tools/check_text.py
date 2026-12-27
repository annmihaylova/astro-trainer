"""Compare edited solutions in src/ and src/en/ with a git revision.

Usage: python tools/check_text.py BASE_REV [Q24S1_D1 ...]

Errors: code changed, heading or links line changed, no answer table, Russian and English
versions have different structure. Warnings: numbers or display formulas that were not in
the old text, code or outputs; numbers lost from the answer table; filler phrases.
"""
import re
import subprocess
import sys
from pathlib import Path

import nbformat

sys.path.insert(0, str(Path(__file__).parent))
from apply_text import code_tree  # noqa: E402
from py2nb import parse  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
NUM = re.compile(r"\d+(?:[.,]\d+)?")
DISPLAY = re.compile(r"\$\$(.+?)\$\$", re.S)
ANSWER = {"ru": "## Ответ", "en": "## Answer"}
FILLER = {
    "ru": ["Прочитаем", "Построим график", "Посчитаем", "Заметим", "Таким образом", "Стоит отметить",
           "Другими словами", "Иначе говоря", "То есть", "как раз", "Значит,"],
    "en": ["We read", "We plot", "We compute", "Note that", "Thus", "In other words", "that is,",
           "Hence", "Therefore", "It is worth", "We need to"],
}


def md(cells):
    return [c.source for c in cells if c.cell_type == "markdown"]


def words(cells):
    return sum(len(re.sub(r"\$[^$]*\$", " x ", s).split()) for s in md(cells))


def norm(tex):
    return re.sub(r"\\text\{[^}]*\}|\s|\\[,;! ]|\\quad|\\qquad", "", tex).rstrip(".,")


def outputs_text(name, suffix):
    series, task = name.split("_")
    nb = nbformat.read(ROOT / series / f"{task}{suffix}.ipynb", as_version=4)
    out = []
    for c in nb.cells:
        for o in c.get("outputs", []):
            out.append(o.get("text", "") or str(o.get("data", {}).get("text/plain", "")))
    return "\n".join(out)


def check(name, rev):
    errors, warnings, shape, stat = [], [], {}, []
    for lang, folder, suffix in (("ru", "src", ""), ("en", "src/en", ".en")):
        old_src = subprocess.run(["git", "show", f"{rev}:praks/{folder}/{name}.py"], cwd=ROOT,
                                 capture_output=True, text=True, check=True).stdout
        old, new = parse(old_src), parse((ROOT / folder / f"{name}.py").read_text(encoding="utf-8"))
        a = [code_tree(c.source) for c in old if c.cell_type == "code"]
        b = [code_tree(c.source) for c in new if c.cell_type == "code"]
        if a != b:
            errors.append(f"{lang}: code changed ({len(a)} -> {len(b)} cells)")
        if new[0].source.split("\n\n")[:2] != old[0].source.split("\n\n")[:2]:
            errors.append(f"{lang}: title or links line changed")
        if any(not s.strip() for s in md(new)):
            errors.append(f"{lang}: empty markdown cell")
        last = new[-1].source
        if ANSWER[lang] not in last:
            errors.append(f"{lang}: last cell has no '{ANSWER[lang]}'")
        old_text, new_text = "\n".join(md(old)), "\n".join(md(new))
        known = old_src + outputs_text(name, suffix)
        extra = set(NUM.findall(new_text)) - set(NUM.findall(known))
        if extra:
            warnings.append(f"{lang}: new numbers {sorted(extra)}")
        table = lambda s: set(NUM.findall(s.split(ANSWER[lang])[-1]))  # noqa: E731
        lost = table(old[-1].source) - table(last)
        if lost:
            warnings.append(f"{lang}: numbers lost from the answer {sorted(lost)}")
        old_tex = {norm(t) for t in DISPLAY.findall(old_text)}
        for t in DISPLAY.findall(new_text):
            if norm(t) not in old_tex:
                warnings.append(f"{lang}: new display formula {t.strip()[:90]}")
        for f in FILLER[lang]:
            if f in new_text:
                warnings.append(f"{lang}: filler '{f}' x{new_text.count(f)}")
        shape[lang] = [(c.cell_type, re.findall(r"^#+", c.source, re.M) if c.cell_type == "markdown" else 0,
                        len(DISPLAY.findall(c.source)), len(re.findall(r"^\|", c.source, re.M)))
                       for c in new if c.cell_type in ("markdown", "code")]
        stat.append(f"{lang} {words(old)}->{words(new)}")
    shape = {k: [(t, h, d if t == "markdown" else 0, r if t == "markdown" else 0) for t, h, d, r in v]
             for k, v in shape.items()}
    if shape["ru"] != shape["en"]:
        errors.append("ru and en differ in structure (cells, headings, formulas or table rows)")
    print(("FAIL" if errors else "ok  "), name, ", ".join(stat))
    for e in errors:
        print("   error:", e)
    for w in warnings:
        print("   warn: ", w)
    return not errors


if __name__ == "__main__":
    rev, names = sys.argv[1], sys.argv[2:]
    names = names or sorted(p.stem for p in (ROOT / "src").glob("Q*.py"))
    sys.exit(0 if all([check(n, rev) for n in names]) else 1)
