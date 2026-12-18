"""Download task statements and data files of the practical rounds from astroedu.ru.

Usage: python get_data.py            (all series)
       python get_data.py Q24S1 ...  (selected series)
Files go to praks/data/<series>/ (flat, no subfolders).
"""
import io
import sys
import urllib.request
import zipfile
from pathlib import Path

BASE = "https://astroedu.ru/assets/problems/hq"
SERIES = [
    "Q23S1", "Q23S2", "Q23S3",
    "Q24S1", "Q24S2", "Q24S3",
    "Q25S1", "Q25S2", "Q25S3",
    "Q26S1", "Q26S2", "Q26S3",
    "Q27S1",
]
DATA = Path(__file__).parent / "data"

# extra files a task points to (Q25S1 D3: Gaia passbands from ESA)
EXTRA = {
    "Q25S1": "https://www.cosmos.esa.int/documents/29201/4226701/"
             "GaiaEDR3_passbands_zeropoints.zip/b03ab6ac-8b02-9850-7586-7dd7cdbc84c9",
}


def fetch(url):
    # plain GET, astroedu serves static files
    with urllib.request.urlopen(url) as r:
        return r.read()


def unzip_flat(blob, out):
    # data archive, flattened; macOS junk skipped
    z = zipfile.ZipFile(io.BytesIO(blob))
    for item in z.infolist():
        name = Path(item.filename).name
        if item.is_dir() or item.filename.startswith("__MACOSX") or name.startswith("._"):
            continue
        (out / name).write_bytes(z.read(item))


def get_series(s):
    year = "20" + s[1:3]
    out = DATA / s
    out.mkdir(parents=True, exist_ok=True)

    # task statement
    (out / f"{s}D.pdf").write_bytes(fetch(f"{BASE}/{year}/{s}D.pdf"))

    # data archive, flattened; macOS junk skipped
    unzip_flat(fetch(f"{BASE}/{year}/{s}D-files.zip"), out)
    if s in EXTRA:
        unzip_flat(fetch(EXTRA[s]), out)
    print(s, "->", sorted(p.name for p in out.iterdir()))


if __name__ == "__main__":
    for s in sys.argv[1:] or SERIES:
        get_series(s)
