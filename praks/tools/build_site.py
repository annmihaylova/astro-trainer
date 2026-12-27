"""Export solved notebooks for the site: public/praks/<id>/ + public/praks/index.json.

Usage: python tools/build_site.py [Q25S1/D2 ...]   (no args = every notebook)
       python tools/build_site.py cheatsheet       (only the Python cheat sheet)
Add --lang en to export the English notebooks (QxxSy/Dn.en.ipynb, cheatsheet.en.ipynb,
sources in src/en) to public/praks/en/.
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
SITE_RU = ROOT.parent / "public" / "praks"
BASE = "https://astroedu.ru/assets/problems/hq"
DATA_LINE = re.compile(r'^DATA = ".*"$', re.M)
# extra sources named in the statement
EXTRA_LINKS = {
    "ru": {
        "Q25S1_D3": [{"title": "Полосы Gaia DR3 (ESA)", "url": "https://www.cosmos.esa.int/web/gaia/dr3-passbands"}],
    },
    "en": {
        "Q25S1_D3": [{"title": "Gaia DR3 passbands (ESA)", "url": "https://www.cosmos.esa.int/web/gaia/dr3-passbands"}],
    },
}
# page of the official PDF where the task starts
STATEMENT_PAGE = {
    "Q23S1_D11": 1, "Q23S1_D12": 3, "Q23S1_D13": 4, "Q23S1_D14": 5,
    "Q23S2_D1": 1, "Q23S2_D2": 2, "Q23S2_D3": 3, "Q23S2_D4": 4,
    "Q23S3_D1": 1, "Q23S3_D2": 1, "Q23S3_D3": 1,
    "Q24S1_D1": 1, "Q24S1_D2": 1, "Q24S1_D3": 2,
    "Q24S2_D1": 1, "Q24S2_D2": 3, "Q24S2_D3": 4,
    "Q24S3_D1": 1, "Q24S3_D2": 2, "Q24S3_D3": 3,
    "Q25S1_D1": 1, "Q25S1_D2": 2, "Q25S1_D3": 2,
    "Q25S2_D1": 1, "Q25S2_D2": 2, "Q25S2_D3": 3,
    "Q25S3_D1": 1, "Q25S3_D2": 2, "Q25S3_D3": 4,
    "Q26S1_D1": 1, "Q26S1_D2": 3, "Q26S1_D3": 4,
    "Q26S2_D1": 1, "Q26S2_D2": 2, "Q26S2_D3": 3,
    "Q26S3_D1": 1, "Q26S3_D2": 2, "Q26S3_D3": 2,
    "Q27S1_D1": 1, "Q27S1_D2": 3, "Q27S1_D3": 5,
}
# per-language file names, links line and cheat-sheet markers
LANG = {
    "ru": {"suffix": "", "site": SITE_RU, "src": ROOT / "src", "statement": "[Условие",
           "seen": "Встречалось:", "continued": "Продолжение", "warning": "Частая ошибка."},
    "en": {"suffix": ".en", "site": SITE_RU / "en", "src": ROOT / "src" / "en", "statement": "[Statement",
           "seen": "Seen in:", "continued": "Continued", "warning": "Common mistake."},
}
lang = "en" if "--lang" in sys.argv and sys.argv[sys.argv.index("--lang") + 1] == "en" else "ru"
L = LANG[lang]
SITE = L["site"]

md = mistune.create_markdown(plugins=["table"])
# inline code goes first: a $ inside it is not a formula
math_re = re.compile(r"(?P<code>`[^`\n]+`)|\$\$(.+?)\$\$|\$([^$\n]+?)\$", re.S)
task_re = re.compile(r"\b(Q\d\dS\d) (D\d+)\b")


def md_html(text):
    # keep formulas away from markdown, KaTeX renders them on the page
    formulas = []

    def stash(m):
        if m["code"]:
            return m[0]
        formulas.append(m)
        return f"MATHTOKEN{len(formulas) - 1}X"

    out = md(math_re.sub(stash, text))
    for i, m in enumerate(formulas):
        tex = html.escape(m.group(2) or m.group(3))
        if m.group(2) is not None:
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
    rest = [p for p in paragraphs if not p.startswith(L["statement"])]
    return title, "\n\n".join(rest).strip()


# archives over 5 MB: the notebook warns about the download
ARCHIVE_MB = {"Q23S2": 23, "Q24S2": 56, "Q25S2": 11}


def data_files(intro):
    # "данные: `a.dat`, `b_1.fits` … `b_5.fits`": only the files of this task,
    # the official archive holds the whole series
    text = re.split(r"(?:данные|data):", intro, maxsplit=1)[-1].split("\n\n")[0]
    files = []
    for name, dots in re.findall(r"`([^`]+)`(\s*…)?", text):
        if files and files[-1] is None:
            files.pop()
            start, end = (re.search(r"\d+(?=\.\w+$)", n) for n in (files[-1], name))
            files += [name[:end.start()] + str(k) + name[end.end():]
                      for k in range(int(start[0]) + 1, int(end[0]))]
        files.append(name)
        if dots:
            files.append(None)
    return files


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
    nb_path = ROOT / series / f"{task}{L['suffix']}.ipynb"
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
    py = (L["src"] / f"{slug}.py").read_text(encoding="utf-8")
    (folder / f"{slug}.py").write_text(
        DATA_LINE.sub('DATA = ""  # folder with the task files', py), encoding="utf-8")
    with tempfile.TemporaryDirectory() as tmp:
        pdf = Path(tmp) / "sol.pdf"
        render_solution(nb_path, pdf)  # solution only, without the statement pages
        shutil.copy(pdf, folder / f"{slug}.pdf")

    year = "20" + series[1:3]
    entry = {
        "id": slug,
        "series": series,
        "task": task,
        "title": title,
        "gist": md_html(gist),
        "statementUrl": f"{BASE}/{year}/{series}D.pdf#page={STATEMENT_PAGE.get(slug, 1)}",
        "dataUrl": f"{BASE}/{year}/{series}D-files.zip" if has_data else None,
        "dataFiles": data_files("".join(cells[0]["source"])) if has_data else [],
        "dataMegabytes": ARCHIVE_MB.get(series, 0) if has_data else 0,
        "extraLinks": EXTRA_LINKS[lang].get(slug, []),
        "files": [f"{slug}.ipynb", f"{slug}.py", f"{slug}.pdf"],
    }
    if lang != "ru":
        # official titles are Russian: the site shows them under the translation
        ru_index = json.loads((SITE_RU / "index.json").read_text(encoding="utf-8"))
        entry["originalTitle"] = next(t["title"] for t in ru_index if t["id"] == slug)
    return entry



def cheat_html(text):
    out = md_html(text)
    # names of tasks become links to their pages
    out = task_re.sub(r'<a href="/practice/\1_\2">\1 \2</a>', out)
    out = out.replace(f"<p><strong>{L['seen']}", f'<p class="cheat-seen"><strong>{L["seen"]}')
    out = out.replace(f"<p><em>{L['continued']}", f'<p class="cheat-seen"><em>{L["continued"]}')
    return out.replace(f"<p><strong>{L['warning']}", f'<p class="cheat-warning"><strong>{L["warning"]}')


def export_cheatsheet():
    """cheatsheet.ipynb -> sections (##) with cards (###)."""
    nb_path = ROOT / f"cheatsheet{L['suffix']}.ipynb"
    nb = json.loads(nb_path.read_text(encoding="utf-8"))
    folder = SITE / "cheatsheet"
    if folder.exists():
        shutil.rmtree(folder)
    folder.mkdir(parents=True)

    sections, fig_no = [], 0
    for c in nb["cells"]:
        src = "".join(c["source"])
        if c["cell_type"] == "code":
            outs, fig_no = outputs(c, folder, fig_no)
            sections[-1]["cards"][-1]["cells"].append(
                {"kind": "code", "html": code_html(src), "outputs": outs})
            continue
        # one markdown cell may close a card and open the next one
        for part in re.split(r"^(?=#{1,3} )", src, flags=re.M):
            head, _, body = part.partition("\n")
            if head.startswith("# "):
                continue  # the page has its own title and lead
            if head.startswith("## "):
                sections.append({"id": f"s{len(sections) + 1}", "title": head[3:], "cards": []})
            elif head.startswith("### "):
                cards = sections[-1]["cards"]
                cards.append({"id": f"{sections[-1]['id']}-{len(cards) + 1}", "title": head[4:], "cells": []})
            else:
                body = part
            if body.strip():
                sections[-1]["cards"][-1]["cells"].append({"kind": "markdown", "html": cheat_html(body)})
    (folder / "cheatsheet.json").write_text(
        json.dumps({"sections": sections}, ensure_ascii=False), encoding="utf-8")

    shutil.copy(nb_path, folder / "cheatsheet.ipynb")  # same download name in both languages
    with tempfile.TemporaryDirectory() as tmp:
        pdf = Path(tmp) / "cheatsheet.pdf"
        render_solution(nb_path, pdf)
        shutil.copy(pdf, folder / "cheatsheet.pdf")
    print("cheatsheet ok:", len(sections), "sections,", sum(len(s["cards"]) for s in sections), "cards")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    pandoc_on_path()
    args = [a for a in sys.argv[1:] if a not in ("--lang", lang)]
    if args == ["cheatsheet"]:
        export_cheatsheet()
        sys.exit()
    # every task with a notebook in this language (Dn.ipynb or Dn.en.ipynb)
    ids = args or sorted(
        f"{p.parent.name}/{p.name.split('.')[0]}" for p in ROOT.glob(f"Q*/D*{L['suffix']}.ipynb")
        if p.name.count(".") == L["suffix"].count(".") + 1)
    SITE.mkdir(parents=True, exist_ok=True)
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
