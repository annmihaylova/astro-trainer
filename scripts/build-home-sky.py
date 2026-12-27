"""Координаты звёзд колоды для карты прогресса на главной.

Запуск: python scripts/build-home-sky.py
Берёт список звёзд из src/data/stars.ts и каталог public/skycharts/stars.json,
пишет src/data/homeSky.json: {id: [ra, dec, звёздная величина]}.
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
catalog = json.loads((ROOT / "public/skycharts/stars.json").read_text(encoding="utf-8"))
source = (ROOT / "src/data/stars.ts").read_text(encoding="utf-8")
deck = re.findall(r'id: "(star-\d+)",\s+name: "([^"]*)",\s+designation: "([^"]*)"', source)

GREEK = dict(zip("αβγδεζηθικλμνξοπρστυφχψω", (
    "Alp Bet Gam Del Eps Zet Eta The Iot Kap Lam Mu Nu Xi Omi Pi Rho Sig Tau Ups Phi Chi Psi Ome"
).split()))
# в каталоге обозначения вида «9Alp CMa» и «Alp1Cen»
CATALOG_NAME = re.compile(r"^\d*\s*([A-Z][a-z]{1,2})\s*\d*\s*([A-Z][A-Za-z]{2})$")

# несколько компонент с одной буквой: берём самую яркую
by_name = {}
for star in sorted(catalog, key=lambda s: s["magnitude"]):
    for label in [star["name"], *star["aliases"]]:
        match = CATALOG_NAME.match(label or "")
        if match:
            by_name.setdefault(match.groups(), star)

# Проципа — 46 LMi: буквы у неё нет, есть латинская «o»
by_name["Omi", "LMi"] = next(star for star in catalog if star["hr"] == 4247)

result, missing = {}, []
for star_id, name, designation in deck:
    # «α And - δ Peg»: достаточно первого обозначения
    letter, constellation = re.match(r"(\w)\S*\s+(\w{3})", designation).groups()
    star = by_name.get((GREEK.get(letter), constellation))
    if star is None:
        missing.append((name, designation))
        continue
    result[star_id] = [round(star["raDeg"], 2), round(star["decDeg"], 2), round(star["magnitude"], 1)]

(ROOT / "src/data/homeSky.json").write_text(
    json.dumps(result, separators=(",", ":")), encoding="utf-8")
print(len(result), "of", len(deck), "stars; not found:", missing)
