"""Звёзды и линии созвездий для карты неба в тренажёрах.

Запуск: python scripts/build-sky-map.py путь/к/stars.8.json
stars.8.json — каталог Hipparcos из d3-celestial, та же версия, что качает
build_skychart_reference.py (с ключом --cache-dir файл остаётся на диске).
Линии берутся из public/skycharts/stellarium-modern.json, чтобы рисунок
созвездий совпадал со скайчартами.

Пишет public/skycharts/sky-map.json. Числа целые, чтобы файл был меньше:
stars — подряд α·100, δ·100, блеск·100, B−V·100;
lines — ломаные, подряд α·100, δ·100;
names — латинское название созвездия и середина его фигуры, α·100, δ·100.
"""
import json
import math
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LIMITING_MAGNITUDE = 6.6
# у горстки звёзд нет показателя цвета
DEFAULT_COLOR = 0.4


def color(value):
    try:
        return max(-0.4, min(2.0, float(value)))
    except (TypeError, ValueError):
        return DEFAULT_COLOR


catalog = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))["features"]
reference = json.loads(
    (ROOT / "public/skycharts/stellarium-modern.json").read_text(encoding="utf-8"))
places = {hip: (ra, dec) for hip, ra, dec, _ in reference["stars"]}


def middle(constellation):
    # среднее направление на звёзды фигуры
    total = [0, 0, 0]
    for hip in {hip for line in constellation["lines"] for hip in line}:
        ra, dec = (math.radians(value) for value in places[hip])
        total[0] += math.cos(dec) * math.cos(ra)
        total[1] += math.cos(dec) * math.sin(ra)
        total[2] += math.sin(dec)
    ra = math.degrees(math.atan2(total[1], total[0])) % 360
    dec = math.degrees(math.atan2(total[2], math.hypot(total[0], total[1])))
    return [constellation["name"], round(ra * 100), round(dec * 100)]


stars = []
# яркие рисуются последними, поверх слабых
for star in sorted(catalog, key=lambda s: -s["properties"]["mag"]):
    magnitude = star["properties"]["mag"]
    if magnitude <= LIMITING_MAGNITUDE:
        ra, dec = star["geometry"]["coordinates"]
        stars += [round(ra % 360 * 100), round(dec * 100),
                  round(magnitude * 100), round(color(star["properties"]["bv"]) * 100)]

lines = [
    [round(value * 100) for hip in line for value in places[hip]]
    for constellation in reference["constellations"]
    for line in constellation["lines"]
]
names = [middle(constellation) for constellation in reference["constellations"]]

target = ROOT / "public/skycharts/sky-map.json"
target.write_text(json.dumps({"stars": stars, "lines": lines, "names": names}, separators=(",", ":")),
                  encoding="utf-8")
print(len(stars) // 4, "stars,", len(lines), "lines,", target.stat().st_size // 1024, "KB")
