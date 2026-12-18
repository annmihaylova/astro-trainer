"""Export solved notebooks for the site: public/praks/<id>/ + public/praks/index.json.

Usage: python tools/build_site.py [Q25S1/D2 ...]   (no args = every notebook)
"""
import base64
import html
import json
import re
import shutil
import sys
import tempfile
from pathlib import Path

import mistune
from pygments import highlight
from pygments.formatters import HtmlFormatter
from pygments.lexers import PythonLexer

sys.path.insert(0, str(Path(__file__).parent))
from make_pdf import pandoc_on_path, render_solution  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT.parent / "public" / "praks"
BASE = "https://astroedu.ru/assets/problems/hq"
DATA_LINE = re.compile(r'^DATA = ".*"$', re.M)
# extra sources named in the statement
EXTRA_LINKS = {
    "Q25S1_D3": [{"title": "Полосы Gaia DR3 (ESA)", "url": "https://www.cosmos.esa.int/web/gaia/dr3-passbands"}],
}

md = mistune.create_markdown(plugins=["table"])
math_re = re.compile(r"\$\$(.+?)\$\$|\$([^$\n]+?)\$", re.S)


def md_html(text):
    # keep formulas away from markdown, KaTeX renders them on the page
    formulas = []

    def stash(m):
        formulas.append(m)
        return f"MATHTOKEN{len(formulas) - 1}X"

    out = md(math_re.sub(stash, text))
    for i, m in enumerate(formulas):
        tex = html.escape(m.group(1) or m.group(2))
        if m.group(1) is not None:
            tag = f'<span class="nb-math nb-math--display" data-tex="{tex}"></span>'
        else:
            tag = f'<span class="nb-math" data-tex="{tex}"></span>'
        out = out.replace(f"MATHTOKEN{i}X", tag)
    return out.strip()


def code_html(src):
    return highlight(src, PythonLexer(), HtmlFormatter(nowrap=True)).rstrip()


def split_intro(text):
    # first cell: "# Q25S1 · D2. Title", links paragraph, then the gist
    head, _, body = text.strip().partition("\n")
    title = re.sub(r"^#\s*\S+\s*·\s*D\d+\.\s*", "", head).strip()
    paragraphs = re.split(r"\n\s*\n", body.strip())
    rest = [p for p in paragraphs if not p.startswith("[Условие")]
    return title, "\n\n".join(rest).strip()


def outputs(cell, folder, fig_no):
    res = []
    for o in cell.get("outputs", []):
        kind = o["output_type"]
        if kind == "stream":
            text = "".join(o["text"])
            if res and res[-1]["kind"] == "text":
                res[-1]["text"] += text  # glue consecutive prints
            else:
                res.append({"kind": "text", "text": text})
        elif kind in ("execute_result", "display_data"):
            data = o["data"]
            if "image/png" in data:
                fig_no += 1
                name = f"fig{fig_no}.png"
                (folder / name).write_bytes(base64.b64decode(data["image/png"]))
                width = o.get("metadata", {}).get("image/png", {}).get("width")
                res.append({"kind": "image", "src": name, "width": width})
            elif "text/html" in data:
                res.append({"kind": "html", "html": "".join(data["text/html"])})
            elif "text/plain" in data:
                res.append({"kind": "text", "text": "".join(data["text/plain"])})
    return res, fig_no


def export(task_id):
    series, task = task_id.split("/")
    slug = f"{series}_{task}"
    nb_path = ROOT / series / f"{task}.ipynb"
    nb = json.loads(nb_path.read_text(encoding="utf-8"))
    folder = SITE / slug
    if folder.exists():
        shutil.rmtree(folder)
    folder.mkdir(parents=True)

    cells = nb["cells"]
    title, gist = split_intro("".join(cells[0]["source"]))
    items, fig_no = [], 0
    for c in cells[1:]:
        src = "".join(c["source"])
        if c["cell_type"] == "markdown":
            items.append({"kind": "markdown", "html": md_html(src)})
        elif c["cell_type"] == "code":
            outs, fig_no = outputs(c, folder, fig_no)
            items.append({"kind": "code", "html": code_html(src), "outputs": outs})
    (folder / "solution.json").write_text(
        json.dumps({"cells": items}, ensure_ascii=False), encoding="utf-8")

    has_data = any(c["cell_type"] == "code" and DATA_LINE.search("".join(c["source"])) for c in nb["cells"])

    # downloads: data files are expected next to the notebook
    for c in nb["cells"]:
        if c["cell_type"] == "code":
            c["source"] = DATA_LINE.sub('DATA = ""  # folder with the task files', "".join(c["source"]))
    (folder / f"{slug}.ipynb").write_text(
        json.dumps(nb, ensure_ascii=False, indent=1), encoding="utf-8")
    py = (ROOT / "src" / f"{slug}.py").read_text(encoding="utf-8")
    (folder / f"{slug}.py").write_text(
        DATA_LINE.sub('DATA = ""  # folder with the task files', py), encoding="utf-8")
    with tempfile.TemporaryDirectory() as tmp:
        pdf = Path(tmp) / "sol.pdf"
        render_solution(nb_path, pdf)  # solution only, without the statement pages
        shutil.copy(pdf, folder / f"{slug}.pdf")

    year = "20" + series[1:3]
    return {
        "id": slug,
        "series": series,
        "task": task,
        "title": title,
        "gist": md_html(gist),
        "statementUrl": f"{BASE}/{year}/{series}D.pdf",
        "dataUrl": f"{BASE}/{year}/{series}D-files.zip" if has_data else None,
        "extraLinks": EXTRA_LINKS.get(slug, []),
        "files": [f"{slug}.ipynb", f"{slug}.py", f"{slug}.pdf"],
    }


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    pandoc_on_path()
    ids = sys.argv[1:] or sorted(
        f"{p.parent.name}/{p.stem}" for p in ROOT.glob("Q*/D*.ipynb"))
    index_path = SITE / "index.json"
    index = {}
    if index_path.exists():
        index = {t["id"]: t for t in json.loads(index_path.read_text(encoding="utf-8"))}
    for t in ids:
        entry = export(t)
        index[entry["id"]] = entry
        print(entry["id"], "ok")
    tasks = sorted(index.values(), key=lambda t: (t["series"], int(t["task"][1:])))
    index_path.write_text(json.dumps(tasks, ensure_ascii=False, indent=1), encoding="utf-8")
